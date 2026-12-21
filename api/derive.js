// Genera las versiones ligeras de un archivo. Función separada de la API principal
// para que sharp y ffmpeg no ralenticen el arranque del resto de peticiones.
//   POST /api/derive { id }                  -> miniatura y vista previa
//   POST /api/derive { id, stage: "stream" } -> video optimizado para ver en línea
// Es idempotente: si ya está hecho, responde sin repetir el trabajo.
const http = require("http");
const os = require("os");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawn } = require("child_process");
const sharp = require("sharp");
const ffmpegPath = process.env.FFMPEG_PATH || require("ffmpeg-static");
const { getFirebase, firebaseUrl, ORIGINAL_CACHE } = require("../lib/firebase");
const {
  DERIVED_VERSION,
  derivedPath,
  publicDerived,
  needsThumb,
  needsStream,
  deleteDerivatives,
} = require("../lib/derived");

const DERIVED_CACHE = "public, max-age=31536000, immutable";
const THUMB_SIZE = 480; // tarjetas de la galería (nítidas en pantallas retina)
const PREVIEW_SIZE = 2048; // visor a pantalla completa
const STREAM_SIDE = 1920; // lado mayor del video para ver en línea
const STREAM_MAX_BPS = 6.5e6; // por encima, un teléfono se corta con facilidad
const LEASE_MS = 6 * 60 * 1000; // evita que dos personas procesen lo mismo a la vez

sharp.cache(false);
sharp.concurrency(1);

// Una misma instancia atiende varias peticiones a la vez y decodificar 4K consume
// mucha memoria: cada tipo de trabajo espera su turno en lugar de agotarla.
const turns = { thumb: Promise.resolve(), stream: Promise.resolve() };
const TIME_LIMIT = { thumb: 90000, stream: 285000 };
function inTurn(stage, job) {
  const run = turns[stage].then(() => {
    let timer;
    const limit = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("tiempo agotado")), TIME_LIMIT[stage]);
    });
    return Promise.race([job(), limit]).finally(() => clearTimeout(timer));
  });
  turns[stage] = run.catch(() => {});
  return run;
}

// Lee en bloques cortos y se detiene en cuanto ffmpeg salta a otro punto. Con una
// lectura continua, cada salto dejaba una conexión con Storage retenida.
async function sendInBlocks(file, start, end, res) {
  let size = 512 * 1024;
  for (let pos = start; pos <= end && !res.destroyed; ) {
    const last = Math.min(pos + size - 1, end);
    const [block] = await file.download({ start: pos, end: last, validation: false });
    if (res.destroyed) return;
    if (!res.write(block)) {
      await new Promise((next) => {
        const go = () => {
          res.off("drain", go);
          res.off("close", go);
          next();
        };
        res.on("drain", go);
        res.on("close", go);
      });
    }
    pos = last + 1;
    size = Math.min(size * 2, 8 * 1024 * 1024);
  }
  res.end();
}

// ffmpeg lee el video por rangos a través de un servidor local: así solo se
// descargan los fragmentos necesarios y no el archivo completo.
async function withRangeServer(file, size, fn) {
  const server = http.createServer((req, res) => {
    const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || "");
    const start = m ? Number(m[1]) : 0;
    const end = m && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start >= size) {
      res.writeHead(416, { "Content-Range": `bytes */${size}` });
      return res.end();
    }
    res.writeHead(m ? 206 : 200, {
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      ...(m ? { "Content-Range": `bytes ${start}-${end}/${size}` } : {}),
    });
    if (req.method === "HEAD") return res.end();
    sendInBlocks(file, start, end, res).catch((e) => {
      if (!res.destroyed) console.error("Lectura de Storage:", e.message);
      res.destroy();
    });
  });
  await new Promise((ok, ko) => server.once("error", ko).listen(0, "127.0.0.1", ok));
  try {
    return await fn(`http://127.0.0.1:${server.address().port}/video`);
  } finally {
    server.close();
    server.closeAllConnections();
  }
}

function ffmpeg(args, { timeout = 60000, allowFail = false } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, ["-hide_banner", "-nostdin", ...args]);
    const out = [];
    let err = "";
    const timer = setTimeout(() => p.kill("SIGKILL"), timeout);
    p.stdout.on("data", (d) => out.push(d));
    p.stderr.on("data", (d) => (err = (err + d).slice(-12000)));
    p.on("error", reject);
    p.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0 || allowFail) resolve({ stdout: Buffer.concat(out), stderr: err });
      else reject(new Error(`ffmpeg (${code}): ${err.trim().split("\n").slice(-3).join(" | ")}`));
    });
  });
}

async function probe(input) {
  const { stderr } = await ffmpeg(["-i", input], { allowFail: true, timeout: 25000 });
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(stderr);
  const v = /Stream #.*?Video: (\w+).*?, (\d{2,5})x(\d{2,5})/.exec(stderr);
  if (!v) throw new Error(`Video no legible: ${stderr.trim().split("\n").slice(-4).join(" | ") || "ffmpeg terminó sin respuesta"}`);
  return {
    duration: d ? Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]) : 0,
    codec: v[1],
    pixels: Math.max(Number(v[2]), Number(v[3])),
    tenBit: /Video: .*?yuv\w*10/.test(stderr),
  };
}

// ¿El índice (moov) está al principio? Si no, la reproducción tarda en arrancar.
async function hasFastStart(file, size) {
  let pos = 0;
  for (let i = 0; i < 12 && pos + 8 <= size; i++) {
    const [h] = await file.download({ start: pos, end: Math.min(pos + 15, size - 1), validation: false });
    let len = h.readUInt32BE(0);
    const type = h.toString("latin1", 4, 8);
    if (type === "moov") return true;
    if (type === "mdat") return false;
    if (len === 1 && h.length >= 16) len = Number(h.readBigUInt64BE(8));
    if (len < 8) break;
    pos += len;
  }
  return true; // otro contenedor (p. ej. WebM): no aplica
}

async function saveDerived(bucket, id, name, contentType, body) {
  const token = crypto.randomUUID();
  const dest = derivedPath(id, name);
  const metadata = {
    contentType,
    cacheControl: DERIVED_CACHE,
    metadata: { firebaseStorageDownloadTokens: token },
  };
  if (Buffer.isBuffer(body)) await bucket.file(dest).save(body, { resumable: false, metadata });
  else await bucket.upload(body, { destination: dest, resumable: false, metadata });
  return firebaseUrl(bucket.name, dest, token);
}

const fit = (side) => ({ width: side, height: side, fit: "inside", withoutEnlargement: true });

async function buildImages(bucket, id, input, { preview, previewSide = PREVIEW_SIZE }) {
  // Se decodifica una sola vez (primer fotograma en GIF animados)
  const base = sharp(input, { limitInputPixels: 300e6, failOn: "none" }).rotate();
  const [thumb, big] = await Promise.all([
    base.clone().resize(fit(THUMB_SIZE)).webp({ quality: 76 }).toBuffer(),
    preview ? base.clone().resize(fit(previewSide)).webp({ quality: 86 }).toBuffer() : null,
  ]);
  const [thumbUrl, previewUrl] = await Promise.all([
    saveDerived(bucket, id, "thumb.webp", "image/webp", thumb),
    big ? saveDerived(bucket, id, "preview.webp", "image/webp", big) : null,
  ]);
  return { thumbUrl, previewUrl };
}

async function makeThumb(bucket, id, data) {
  const file = bucket.file(data.path);
  const [meta] = await file.getMetadata();
  const size = Number(meta.size);
  // Solo cambia la cabecera de caché; el contenido no se toca
  if (meta.cacheControl !== ORIGINAL_CACHE) await file.setMetadata({ cacheControl: ORIGINAL_CACHE });

  if (data.mimetype.startsWith("image/")) {
    const [buf] = await file.download();
    const m = await sharp(buf, { limitInputPixels: 300e6 }).metadata();
    const turned = m.orientation >= 5;
    const width = turned ? m.height : m.width;
    const height = turned ? m.width : m.height;
    // Los animados se ven en el visor con el original; el resto, con vista previa
    const animated = (m.pages || 1) > 1 || m.format === "svg";
    const preview = !animated && (size > 700e3 || Math.max(width, height) > PREVIEW_SIZE);
    return { width, height, ...(await buildImages(bucket, id, buf, { preview })) };
  }

  return withRangeServer(file, size, async (input) => {
    const info = await probe(input);
    // Primer fotograma útil: evita portadas negras por fundidos de entrada
    let frame = null;
    for (const at of [Math.min(1, info.duration * 0.2), info.duration * 0.3, info.duration * 0.55]) {
      const r = await ffmpeg(
        ["-threads", "1", "-ss", at.toFixed(2), "-i", input, "-frames:v", "1", "-an", "-f", "image2pipe", "-c:v", "png", "-"],
        { allowFail: true, timeout: 25000 },
      );
      if (!r.stdout.length) continue;
      frame = r.stdout;
      const { channels } = await sharp(frame).resize(64).stats();
      if (channels.slice(0, 3).some((c) => c.mean > 24)) break;
    }
    if (!frame) throw new Error("No se pudo extraer un fotograma");
    const m = await sharp(frame).metadata();
    const images = await buildImages(bucket, id, frame, { preview: true, previewSide: 1280 });
    return { width: m.width, height: m.height, duration: Math.round(info.duration * 10) / 10, ...images };
  });
}

async function makeStream(bucket, id, data) {
  const file = bucket.file(data.path);
  const [meta] = await file.getMetadata();
  const size = Number(meta.size);
  const fast = await hasFastStart(file, size);
  return withRangeServer(file, size, async (input) => {
    const info = await probe(input);
    const bps = info.duration ? (size * 8) / info.duration : 0;
    const playable = info.codec === "h264" && !info.tenBit;
    const heavy = bps > STREAM_MAX_BPS || info.pixels > STREAM_SIDE;
    if (playable && !heavy && fast) return { stream: "original" };

    const out = path.join(os.tmpdir(), `${id}-${crypto.randomUUID()}.mp4`);
    try {
      const args =
        playable && !heavy
          ? ["-i", input, "-map", "0:v:0", "-map", "0:a:0?", "-c", "copy"] // sin recodificar
          : [
              "-i", input, "-map", "0:v:0", "-map", "0:a:0?",
              "-vf", `scale='min(${STREAM_SIDE},iw)':'min(${STREAM_SIDE},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2`,
              "-c:v", "libx264", "-preset", "veryfast", "-crf", "22",
              "-maxrate", "5500k", "-bufsize", "9000k", "-pix_fmt", "yuv420p",
              "-c:a", "aac", "-b:a", "160k", "-ac", "2",
            ];
      await ffmpeg([...args, "-movflags", "+faststart", "-y", out], { timeout: 280000 });
      return { stream: "optimizado", playUrl: await saveDerived(bucket, id, "play.mp4", "video/mp4", out) };
    } finally {
      fs.rmSync(out, { force: true });
    }
  });
}

async function readBody(req) {
  if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString() || "{}");
}

module.exports = async (req, res) => {
  const send = (status, body) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
  };
  if (req.method !== "POST") return send(405, { error: "Método no permitido" });

  let ref;
  let stage = "thumb";
  try {
    const body = await readBody(req);
    if (body.stage === "stream") stage = "stream";
    const id = String(body.id || "");
    if (!/^[\w-]{1,128}$/.test(id)) return send(400, { error: "Archivo no válido" });

    const { bucket, db, admin } = getFirebase();
    ref = db.collection("files").doc(id);

    // Reserva atómica: cuenta el intento y evita trabajo duplicado
    const claim = await db.runTransaction(async (tx) => {
      const doc = await tx.get(ref);
      if (!doc.exists) return { status: 404 };
      const data = doc.data();
      const pending = stage === "stream" ? needsStream(data) : needsThumb(data);
      if (!pending) return { status: 200, data };
      const d = data.derived || {};
      if (Date.now() - (d[`${stage}At`] || 0) < LEASE_MS) return { status: 202, data };
      tx.update(ref, {
        [`derived.${stage}At`]: Date.now(),
        [`derived.${stage}Tries`]: (d[`${stage}Tries`] || 0) + 1,
      });
      return { status: 0, data };
    });
    if (claim.status === 404) return send(404, { error: "Archivo no encontrado" });
    if (claim.status) return send(claim.status, { file: publicDerived(claim.data) });

    const result = await inTurn(stage, async () =>
      stage === "stream"
        ? makeStream(bucket, id, claim.data)
        : { version: DERIVED_VERSION, ...(await makeThumb(bucket, id, claim.data)) },
    );

    const update = { [`derived.${stage}At`]: admin.firestore.FieldValue.delete() };
    for (const [k, v] of Object.entries(result)) if (v != null) update[`derived.${k}`] = v;
    try {
      await ref.update(update);
    } catch (e) {
      await deleteDerivatives(bucket, id); // se eliminó mientras se procesaba
      throw e;
    }
    return send(200, { file: publicDerived((await ref.get()).data() || {}) });
  } catch (error) {
    console.error(`Derive ${stage} error:`, error.message);
    if (ref) await ref.update({ [`derived.${stage}At`]: 0 }).catch(() => {});
    return send(500, { error: "No se pudo preparar la vista previa" });
  }
};
