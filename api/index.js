// PCU Media API — Firebase Storage + Firestore (Vercel serverless / Express)
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const admin = require("firebase-admin");
const crypto = require("crypto");
const { getFirebase, firebaseUrl, getDownloadUrl, ORIGINAL_CACHE } = require("../lib/firebase");
const { deleteDerivatives, publicDerived } = require("../lib/derived");

// ---------- Helpers ----------

// Nombre válido para archivo o carpeta (sin separadores ni nombres reservados)
function validName(name) {
  const s = String(name || "").trim();
  if (!s || s.length > 180) return false;
  if (s === "." || s === "..") return false;
  if (/[\/\\\u0000-\u001f]/.test(s)) return false;
  return true;
}

// Ruta relativa válida (carpetas o archivos), sin "..", sin "/" inicial
function validPath(p, { allowEmpty = false } = {}) {
  const s = String(p == null ? "" : p);
  if (!s) return allowEmpty;
  if (s.startsWith("/") || s.endsWith("/") || s.length > 1024) return false;
  return s.split("/").every((seg) => validName(seg));
}

// Cabecera Content-Disposition segura (ASCII + UTF-8)
function contentDisposition(name, type = "attachment") {
  const clean = String(name || "archivo").replace(/[\r\n"]/g, "");
  const ascii = clean.replace(/[^\x20-\x7e]/g, "_") || "archivo";
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(clean)}`;
}

function typeFromMime(mt) {
  const m = String(mt || "");
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("image/")) return "image";
  return "document";
}

// Ejecuta operaciones en lotes (Firestore permite máx. 500 por batch)
async function commitInChunks(docs, apply) {
  for (let i = 0; i < docs.length; i += 450) {
    const batch = db.batch();
    docs.slice(i, i + 450).forEach((d) => apply(batch, d));
    await batch.commit();
  }
}

// Procesa una lista con varias tareas a la vez (sin saturar Storage)
async function mapLimit(items, limit, fn) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

// Clave del documento de orden personalizado.
// Firestore no admite "/" ni IDs tipo __x__ en documentos, por eso se codifica.
function orderKey(folder) {
  return folder ? encodeURIComponent(folder) : "_root";
}

// Lee el orden guardado (formato nuevo o, si existe, el formato anterior)
async function readOrder(folder) {
  try {
    const doc = await db.collection("order").doc(orderKey(folder)).get();
    if (doc.exists) return { ref: doc.ref, order: doc.data().order || [] };
    if (folder && !folder.includes("/") && !/^__.*__$/.test(folder)) {
      const legacy = await db.collection("order").doc(folder).get();
      if (legacy.exists) return { ref: legacy.ref, order: legacy.data().order || [] };
    }
  } catch (e) {
    console.error("Order read error:", e.message);
  }
  return { ref: null, order: [] };
}

// Busca documento de archivo por id o path
async function findFileDoc({ id, path }) {
  if (id) {
    const doc = await db.collection("files").doc(String(id)).get();
    return doc.exists ? doc : null;
  }
  if (path) {
    const snap = await db
      .collection("files")
      .where("path", "==", String(path))
      .limit(1)
      .get();
    return snap.empty ? null : snap.docs[0];
  }
  return null;
}

// Extrae la ruta del objeto desde una URL de Firebase Storage de nuestro bucket
function pathFromStorageUrl(url) {
  try {
    const u = new URL(String(url));
    if (u.protocol !== "https:") return null;
    if (u.hostname === "firebasestorage.googleapis.com") {
      const m = u.pathname.match(/^\/v0\/b\/([^/]+)\/o\/(.+)$/);
      if (!m || m[1] !== bucket.name) return null;
      return decodeURIComponent(m[2]);
    }
    if (u.hostname === "storage.googleapis.com") {
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts[0] !== bucket.name) return null;
      return decodeURIComponent(parts.slice(1).join("/"));
    }
  } catch (_) {}
  return null;
}

const app = express();
app.disable("x-powered-by");

// ---------- Firebase Admin (inicialización perezosa, compartida en lib/firebase.js) ----------
let bucket, db;

app.use((req, res, next) => {
  if (!bucket || !db) {
    try {
      ({ bucket, db } = getFirebase());
    } catch (error) {
      console.error("Firebase init error:", error.message);
      return res
        .status(500)
        .json({ error: "El servidor no pudo conectarse al almacenamiento." });
    }
  }
  next();
});

// Quitar prefijo /api cuando llega mediante rewrite en Vercel
app.use((req, _res, next) => {
  if (req.url.startsWith("/api/")) req.url = req.url.slice(4);
  else if (req.url === "/api") req.url = "/";
  next();
});

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// Las respuestas de la API nunca deben quedar en caché del navegador/SW
app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
});

// ---------- Rutas ----------

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    message: "PCU Media API funcionando",
    timestamp: new Date().toISOString(),
  });
});

// Resumen de la biblioteca (conteos agregados, sin leer todos los documentos)
app.get("/stats", async (req, res) => {
  try {
    const files = db.collection("files");
    const [all, videos, images, folders] = await Promise.all([
      files.count().get(),
      files.where("type", "==", "video").count().get(),
      files.where("type", "==", "image").count().get(),
      db.collection("folders").count().get(),
    ]);
    res.json({
      files: all.data().count,
      videos: videos.data().count,
      images: images.data().count,
      folders: folders.data().count,
    });
  } catch (error) {
    console.error("Error getting stats:", error);
    res.status(500).json({ error: "No se pudo obtener el resumen" });
  }
});

// Subida vía servidor (respaldo cuando el cliente no puede subir directo)
app.post(
  "/upload",
  (req, res, next) => {
    upload.array("files")(req, res, (err) => {
      if (err) {
        return res
          .status(400)
          .json({ error: "Error procesando archivos: " + err.message });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      const folderPath = String(req.query.dest || req.body.dest || "");
      if (!validPath(folderPath, { allowEmpty: true })) {
        return res.status(400).json({ error: "Carpeta de destino no válida" });
      }
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No se recibieron archivos" });
      }

      const uploadedFiles = [];
      for (const file of req.files) {
        const original = validName(file.originalname)
          ? file.originalname
          : "archivo";
        const fileName = `${Date.now()}_${original}`;
        const filePath = folderPath ? `${folderPath}/${fileName}` : fileName;
        const token = crypto.randomUUID();
        await bucket.file(filePath).save(file.buffer, {
          resumable: false,
          metadata: {
            contentType: file.mimetype,
            cacheControl: ORIGINAL_CACHE,
            metadata: { firebaseStorageDownloadTokens: token },
          },
        });
        const publicUrl = firebaseUrl(bucket.name, filePath, token);
        const fileDoc = {
          name: original,
          fileName,
          path: filePath,
          url: publicUrl,
          size: file.size,
          mimetype: file.mimetype,
          folder: folderPath,
          description: "",
          uploadDate: admin.firestore.FieldValue.serverTimestamp(),
          type: typeFromMime(file.mimetype),
        };
        const ref = await db.collection("files").add(fileDoc);
        uploadedFiles.push({
          id: ref.id,
          name: original,
          path: filePath,
          url: publicUrl,
          size: file.size,
          mimetype: file.mimetype,
          type: fileDoc.type,
        });
      }
      res.json({ success: true, files: uploadedFiles });
    } catch (error) {
      console.error("Error uploading files:", error);
      res.status(500).json({ error: "No se pudieron subir los archivos" });
    }
  },
);

// Registrar un archivo subido directamente desde el cliente a Storage
app.post("/register-file", async (req, res) => {
  try {
    const { name, path, url, size, mimetype, folder, description } =
      req.body || {};
    if (!name || !path || !url) {
      return res
        .status(400)
        .json({ error: "Faltan campos requeridos (name, path, url)" });
    }
    const folderPath = String(folder || "");
    if (
      !validName(name) ||
      !validPath(path) ||
      !validPath(folderPath, { allowEmpty: true }) ||
      path.split("/").slice(0, -1).join("/") !== folderPath
    ) {
      return res.status(400).json({ error: "Ruta o nombre no válido" });
    }
    let host = "";
    try {
      const u = new URL(String(url));
      host = u.protocol === "https:" ? u.hostname : "";
    } catch (_) {}
    if (
      host !== "firebasestorage.googleapis.com" &&
      host !== "storage.googleapis.com"
    ) {
      return res.status(400).json({ error: "URL de archivo no válida" });
    }
    const mt = String(mimetype || "application/octet-stream");
    const fileDoc = {
      name,
      fileName: path.split("/").pop(),
      path,
      url,
      size: Number(size) || 0,
      mimetype: mt,
      folder: folderPath,
      description: String(description || "").slice(0, 2000),
      uploadDate: admin.firestore.FieldValue.serverTimestamp(),
      type: typeFromMime(mt),
    };
    const ref = await db.collection("files").add(fileDoc);
    res.json({ success: true, id: ref.id });
  } catch (error) {
    console.error("Error registering file:", error);
    res.status(500).json({ error: "No se pudo registrar el archivo" });
  }
});

// Datos de un archivo tal como los recibe el cliente
function serializeFile(doc) {
  const data = doc.data();
  let modified = null;
  if (data.uploadDate && data.uploadDate.toDate) {
    modified = data.uploadDate.toDate().toISOString();
  } else if (data.uploadDate) {
    modified = data.uploadDate;
  }
  return {
    id: doc.id,
    name: data.name,
    path: data.path,
    url: data.url,
    size: data.size || 0,
    mimetype: data.mimetype || "application/octet-stream",
    modified,
    type: data.type || typeFromMime(data.mimetype),
    description: data.description || "",
    ...publicDerived(data),
  };
}

// Más recientes primero y, encima, el orden personalizado si existe
function sortFiles(files, order) {
  files.sort((a, b) => {
    if (!a.modified) return 1;
    if (!b.modified) return -1;
    return new Date(b.modified) - new Date(a.modified);
  });
  if (!order || !order.length) return false;
  const idx = new Map();
  order.forEach((k, i) => idx.set(String(k), i));
  const rank = (f) =>
    idx.has(f.path) ? idx.get(f.path) : idx.has(f.name) ? idx.get(f.name) : Infinity;
  files.sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    return ra === rb ? 0 : ra - rb;
  });
  return true;
}

// Listar archivos de una carpeta (aplica el orden personalizado guardado)
app.get("/files", async (req, res) => {
  try {
    const folderPath = String(req.query.path || "");
    const [snapshot, saved] = await Promise.all([
      db.collection("files").where("folder", "==", folderPath).get(),
      readOrder(folderPath),
    ]);
    const files = snapshot.docs.map(serializeFile);
    const orderApplied = sortFiles(files, saved.order);
    res.json({ path: folderPath, files, orderApplied });
  } catch (error) {
    console.error("Error getting files:", error);
    res.status(500).json({ error: "No se pudieron cargar los archivos" });
  }
});

// Biblioteca completa en una sola petición: carpetas y archivos ya ordenados.
// Permite navegar entre carpetas sin volver a esperar al servidor.
app.get("/library", async (req, res) => {
  try {
    const [folderSnap, fileSnap, orderSnap] = await Promise.all([
      db.collection("folders").get(),
      db.collection("files").get(),
      db.collection("order").get(),
    ]);
    const orders = new Map();
    orderSnap.forEach((d) => orders.set(d.id, d.data().order || []));
    const orderFor = (folder) =>
      orders.get(orderKey(folder)) || (folder ? orders.get(folder) : null) || [];

    const byFolder = new Map();
    fileSnap.forEach((doc) => {
      const folder = doc.data().folder || "";
      if (!byFolder.has(folder)) byFolder.set(folder, []);
      byFolder.get(folder).push(serializeFile(doc));
    });
    const files = {};
    for (const [folder, list] of byFolder) {
      sortFiles(list, orderFor(folder));
      files[folder] = list;
    }
    res.json({ folders: buildFolderTree(folderSnap), files });
  } catch (error) {
    console.error("Error getting library:", error);
    res.status(500).json({ error: "No se pudo cargar la biblioteca" });
  }
});

// Eliminar archivo
app.delete("/file", async (req, res) => {
  try {
    const doc = await findFileDoc({ id: req.query.id, path: req.query.path });
    if (!doc) return res.status(404).json({ error: "Archivo no encontrado" });
    const data = doc.data();
    await bucket
      .file(data.path)
      .delete()
      .catch((e) => {
        if (e && e.code !== 404) throw e;
      });
    await doc.ref.delete();
    await deleteDerivatives(bucket, doc.id);
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting file:", error);
    res.status(500).json({ error: "No se pudo eliminar el archivo" });
  }
});

// Renombrar archivo
app.post("/file/rename", async (req, res) => {
  try {
    const { fileId, path, newName, overwrite } = req.body || {};
    if ((!fileId && !path) || !newName) {
      return res.status(400).json({ error: "Faltan parámetros" });
    }
    if (!validName(newName)) {
      return res.status(400).json({ error: "Nombre no válido" });
    }
    const doc = await findFileDoc({ id: fileId, path });
    if (!doc) return res.status(404).json({ error: "Archivo no encontrado" });

    const data = doc.data();
    const oldPath = data.path;
    const folder = data.folder || "";
    const newPath = folder ? `${folder}/${newName}` : newName;

    if (newPath !== oldPath) {
      const [exists] = await bucket.file(newPath).exists();
      if (exists) {
        if (!overwrite) {
          return res
            .status(409)
            .json({ error: "Ya existe un archivo con ese nombre" });
        }
        const other = await findFileDoc({ path: newPath });
        await bucket.file(newPath).delete().catch(() => {});
        if (other) {
          await other.ref.delete();
          await deleteDerivatives(bucket, other.id);
        }
      }
      await bucket.file(oldPath).move(bucket.file(newPath));
    }

    const newUrl = await getDownloadUrl(bucket.file(newPath));
    await doc.ref.update({
      name: newName,
      fileName: newName,
      path: newPath,
      url: newUrl,
    });

    res.json({ success: true, name: newName, path: newPath, url: newUrl });
  } catch (error) {
    console.error("Error renaming file:", error);
    res.status(500).json({ error: "No se pudo renombrar el archivo" });
  }
});

// Guardar descripción de un archivo
app.post("/file/description", async (req, res) => {
  try {
    const { fileId, path, description } = req.body || {};
    const doc = await findFileDoc({ id: fileId, path });
    if (!doc) return res.status(404).json({ error: "Archivo no encontrado" });
    const text = String(description || "").slice(0, 2000);
    await doc.ref.update({ description: text });
    res.json({ success: true, description: text });
  } catch (error) {
    console.error("Error saving description:", error);
    res.status(500).json({ error: "No se pudo guardar la descripción" });
  }
});

// Mover archivo a otra carpeta
app.post("/file/move", async (req, res) => {
  try {
    const { path: filePath, dest, overwrite } = req.body || {};
    const destPath = String(dest || "");
    if (!filePath) {
      return res.status(400).json({ error: "Se requiere path del archivo" });
    }
    if (!validPath(destPath, { allowEmpty: true })) {
      return res.status(400).json({ error: "Carpeta de destino no válida" });
    }
    const doc = await findFileDoc({ path: filePath });
    if (!doc) return res.status(404).json({ error: "Archivo no encontrado" });

    // Conserva el nombre de almacenamiento original (evita colisiones)
    const storageName = String(filePath).split("/").pop();
    const newPath = destPath ? `${destPath}/${storageName}` : storageName;
    if (newPath === filePath) {
      return res.json({ success: true, path: newPath, url: doc.data().url });
    }

    const [exists] = await bucket.file(newPath).exists();
    if (exists) {
      if (!overwrite) {
        return res
          .status(409)
          .json({ error: "Ya existe un archivo igual en esa carpeta" });
      }
      const other = await findFileDoc({ path: newPath });
      await bucket.file(newPath).delete().catch(() => {});
      if (other) {
          await other.ref.delete();
          await deleteDerivatives(bucket, other.id);
        }
    }

    await bucket.file(filePath).move(bucket.file(newPath));
    const newUrl = await getDownloadUrl(bucket.file(newPath));
    await doc.ref.update({ path: newPath, folder: destPath, url: newUrl });

    res.json({ success: true, path: newPath, url: newUrl });
  } catch (error) {
    console.error("Error moving file:", error);
    res.status(500).json({ error: "No se pudo mover el archivo" });
  }
});

// Documentos de archivos dentro de una carpeta y TODAS sus subcarpetas
async function filesUnder(folderPath) {
  const [direct, nested] = await Promise.all([
    db.collection("files").where("folder", "==", folderPath).get(),
    db
      .collection("files")
      .where("folder", ">=", folderPath + "/")
      .where("folder", "<", folderPath + "/")
      .get(),
  ]);
  return [...direct.docs, ...nested.docs];
}

function replacePrefix(value, oldPrefix, newPrefix) {
  const v = String(value || "");
  if (v === oldPrefix) return newPrefix;
  if (v.startsWith(oldPrefix + "/")) return newPrefix + v.slice(oldPrefix.length);
  return v;
}

// Renombrar carpeta (incluye subcarpetas y sus archivos)
app.post("/folder/rename", async (req, res) => {
  try {
    const { path: folderPath, newName } = req.body || {};
    if (!folderPath || !newName) {
      return res.status(400).json({ error: "Faltan parámetros" });
    }
    if (!validPath(folderPath) || !validName(newName)) {
      return res.status(400).json({ error: "Nombre no válido" });
    }
    const parts = folderPath.split("/");
    parts[parts.length - 1] = String(newName).trim();
    const newPath = parts.join("/");
    if (newPath === folderPath) {
      return res.json({ success: true, name: newName, path: newPath });
    }

    const clash = await db
      .collection("folders")
      .where("path", "==", newPath)
      .limit(1)
      .get();
    if (!clash.empty) {
      return res.status(409).json({ error: "Ya existe una carpeta con ese nombre" });
    }

    // 1) Mover objetos en Storage
    const [storageFiles] = await bucket.getFiles({ prefix: folderPath + "/" });
    const urlByNewPath = new Map();
    await mapLimit(storageFiles, 8, async (file) => {
      const target = replacePrefix(file.name, folderPath, newPath);
      await file.move(bucket.file(target));
      if (!target.endsWith("/.folder")) {
        urlByNewPath.set(target, await getDownloadUrl(bucket.file(target)));
      }
    });

    // 2) Actualizar documentos de archivos (carpeta y subcarpetas)
    const fileDocs = await filesUnder(folderPath);
    await commitInChunks(fileDocs, (batch, doc) => {
      const data = doc.data();
      const p = replacePrefix(data.path, folderPath, newPath);
      batch.update(doc.ref, {
        path: p,
        folder: replacePrefix(data.folder, folderPath, newPath),
        url: urlByNewPath.get(p) || data.url,
      });
    });

    // 3) Actualizar documentos de carpetas
    const allFolders = await db.collection("folders").get();
    const folderDocs = allFolders.docs.filter((d) => {
      const p = d.data().path || "";
      return p === folderPath || p.startsWith(folderPath + "/");
    });
    await commitInChunks(folderDocs, (batch, doc) => {
      const data = doc.data();
      const update = { path: replacePrefix(data.path, folderPath, newPath) };
      if (data.path === folderPath) update.name = String(newName).trim();
      else update.parent = replacePrefix(data.parent, folderPath, newPath);
      batch.update(doc.ref, update);
    });

    // 4) Mover orden personalizado si existía
    const saved = await readOrder(folderPath);
    if (saved.ref) {
      const order = saved.order.map((k) => replacePrefix(k, folderPath, newPath));
      await db.collection("order").doc(orderKey(newPath)).set({ order });
      await saved.ref.delete().catch(() => {});
    }

    res.json({ success: true, name: newName, path: newPath });
  } catch (error) {
    console.error("Error renaming folder:", error);
    res.status(500).json({ error: "No se pudo renombrar la carpeta" });
  }
});

// Eliminar carpeta y todo su contenido
app.delete("/folder", async (req, res) => {
  try {
    const folderPath = String(req.query.path || "");
    if (!validPath(folderPath)) {
      return res.status(400).json({ error: "Se requiere path de la carpeta" });
    }

    const [storageFiles] = await bucket.getFiles({ prefix: folderPath + "/" });
    await Promise.all(storageFiles.map((f) => f.delete().catch(() => {})));

    const fileDocs = await filesUnder(folderPath);
    await commitInChunks(fileDocs, (batch, doc) => batch.delete(doc.ref));
    await mapLimit(fileDocs, 8, (doc) => deleteDerivatives(bucket, doc.id));

    const allFolders = await db.collection("folders").get();
    const folderDocs = allFolders.docs.filter((d) => {
      const p = d.data().path || "";
      return p === folderPath || p.startsWith(folderPath + "/");
    });
    await commitInChunks(folderDocs, (batch, doc) => batch.delete(doc.ref));

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting folder:", error);
    res.status(500).json({ error: "No se pudo eliminar la carpeta" });
  }
});

// Guardar orden personalizado de archivos de una carpeta
app.post("/order", async (req, res) => {
  try {
    const { folder, order } = req.body || {};
    if (!Array.isArray(order) || order.length > 5000) {
      return res.status(400).json({ error: "Orden no válido" });
    }
    await db
      .collection("order")
      .doc(orderKey(String(folder || "")))
      .set({ order: order.map(String) });
    res.json({ success: true });
  } catch (error) {
    console.error("Error saving order:", error);
    res.status(500).json({ error: "No se pudo guardar el orden" });
  }
});

// Crear carpeta
app.post("/folders", async (req, res) => {
  try {
    const parent = String((req.body && req.body.parent) || "");
    const name = String((req.body && req.body.name) || "").trim();
    if (!validName(name) || !validPath(parent, { allowEmpty: true })) {
      return res.status(400).json({
        error: "Nombre no válido. No uses / ni \\ y evita nombres vacíos.",
      });
    }
    const folderPath = parent ? `${parent}/${name}` : name;

    const existing = await db
      .collection("folders")
      .where("path", "==", folderPath)
      .limit(1)
      .get();
    if (!existing.empty) {
      return res.status(409).json({ error: "La carpeta ya existe" });
    }

    await bucket.file(`${folderPath}/.folder`).save("folder", {
      resumable: false,
      metadata: { contentType: "text/plain" },
    });

    await db.collection("folders").add({
      name,
      path: folderPath,
      parent,
      createdDate: admin.firestore.FieldValue.serverTimestamp(),
    });

    res.json({ success: true, name, path: folderPath });
  } catch (error) {
    console.error("Error creating folder:", error);
    res.status(500).json({ error: "No se pudo crear la carpeta" });
  }
});

// Árbol de carpetas
function buildFolderTree(snapshot) {
  const flat = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    if (!data.path) return;
    flat.push({
      name: data.name,
      path: data.path,
      parent: data.parent || "",
      children: [],
    });
  });
  flat.sort((a, b) => a.path.split("/").length - b.path.split("/").length);

  const map = {};
  const roots = [];
  for (const f of flat) map[f.path] = f;
  for (const f of flat) {
    if (f.parent && map[f.parent]) map[f.parent].children.push(f);
    else roots.push(f);
  }
  return roots;
}

app.get("/folders", async (req, res) => {
  try {
    const snapshot = await db.collection("folders").get();
    res.json({ root: "", name: "PCU Media", children: buildFolderTree(snapshot) });
  } catch (error) {
    console.error("Error getting folders:", error);
    res.status(500).json({ error: "No se pudieron cargar las carpetas" });
  }
});

// URL firmada para descarga directa (Content-Disposition: attachment).
// El navegador descarga el archivo original sin abrir pestañas ni pasar por el servidor.
app.get("/download-url", async (req, res) => {
  try {
    const doc = await findFileDoc({ id: req.query.id, path: req.query.path });
    if (!doc) return res.status(404).json({ error: "Archivo no encontrado" });
    const data = doc.data();
    const name = data.name || String(data.path).split("/").pop();
    const disposition =
      req.query.inline === "1"
        ? contentDisposition(name, "inline")
        : contentDisposition(name, "attachment");
    try {
      const [url] = await bucket.file(data.path).getSignedUrl({
        version: "v4",
        action: "read",
        expires: Date.now() + 60 * 60 * 1000,
        responseDisposition: disposition,
        responseType: data.mimetype || undefined,
      });
      return res.json({ url, name, signed: true });
    } catch (signError) {
      console.error("Signed URL error:", signError.message);
      return res.json({ url: data.url, name, signed: false });
    }
  } catch (error) {
    console.error("Error creating download URL:", error);
    res.status(500).json({ error: "No se pudo preparar la descarga" });
  }
});

// Descarga en streaming desde el bucket propio (mismo origen, respaldo).
// Solo acepta archivos de nuestro bucket: no es un proxy abierto.
app.get("/download-proxy", async (req, res) => {
  try {
    let objectPath = req.query.path ? String(req.query.path) : null;
    if (!objectPath && req.query.url) objectPath = pathFromStorageUrl(req.query.url);
    if (!objectPath || !validPath(objectPath)) {
      return res.status(400).json({ error: "Archivo no válido" });
    }
    const doc = await findFileDoc({ path: objectPath });
    if (!doc) return res.status(404).json({ error: "Archivo no encontrado" });
    const data = doc.data();
    const fileRef = bucket.file(objectPath);
    const [meta] = await fileRef.getMetadata();

    res.setHeader("Content-Type", data.mimetype || meta.contentType || "application/octet-stream");
    if (meta.size) res.setHeader("Content-Length", String(meta.size));
    res.setHeader(
      "Content-Disposition",
      contentDisposition(req.query.filename || data.name || objectPath.split("/").pop()),
    );
    res.setHeader("Cache-Control", "private, max-age=3600");

    fileRef
      .createReadStream()
      .on("error", (err) => {
        console.error("Stream error:", err.message);
        if (!res.headersSent) res.status(500).end();
        else res.destroy(err);
      })
      .pipe(res);
  } catch (error) {
    console.error("Error en download-proxy:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "No se pudo descargar el archivo" });
    }
  }
});

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.use((err, req, res, next) => {
  if (!err) return next();
  const status = err instanceof multer.MulterError ? 400 : 500;
  console.error("Unhandled API error:", err);
  res.status(status).json({ error: err.message || "Error interno" });
});

module.exports = app;
