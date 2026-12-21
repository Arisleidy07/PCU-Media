// Conexión con Firebase Admin compartida por todas las funciones de la API
const admin = require("firebase-admin");
const { initializeFirestore } = require("firebase-admin/firestore");
const crypto = require("crypto");

// Cada archivo tiene una URL única (ruta + token), así que el navegador puede
// guardarlo sin volver a preguntar. "private": no queda en cachés compartidas.
const ORIGINAL_CACHE = "private, max-age=31536000, immutable";

// URL de descarga permanente de Firebase Storage (con token)
function firebaseUrl(bucketName, filePath, token) {
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(filePath)}?alt=media&token=${token}`;
}

// Obtiene (o crea) la URL de descarga con token de un archivo existente
async function getDownloadUrl(fileRef) {
  const [metadata] = await fileRef.getMetadata();
  const token =
    metadata.metadata && metadata.metadata.firebaseStorageDownloadTokens;
  if (token) {
    return firebaseUrl(fileRef.bucket.name, fileRef.name, String(token).split(",")[0]);
  }
  const newToken = crypto.randomUUID();
  await fileRef.setMetadata({
    metadata: { firebaseStorageDownloadTokens: newToken },
  });
  return firebaseUrl(fileRef.bucket.name, fileRef.name, newToken);
}

// ---------- Firebase Admin (inicialización perezosa) ----------
let bucket, db;
let corsConfigured = false;

async function configureBucketCors() {
  if (corsConfigured || !bucket) return;
  corsConfigured = true;
  try {
    // Solo se escribe si falta: antes se reescribía en cada arranque en frío
    const [meta] = await bucket.getMetadata();
    if (Array.isArray(meta.cors) && meta.cors.length && !process.env.STORAGE_CORS_ORIGINS) return;
    const origins = process.env.STORAGE_CORS_ORIGINS
      ? process.env.STORAGE_CORS_ORIGINS.split(",").map((s) => s.trim())
      : ["*"];
    await bucket.setCorsConfiguration([
      {
        origin: origins,
        method: ["GET", "HEAD", "POST", "PUT", "DELETE"],
        responseHeader: [
          "Content-Type",
          "Content-Disposition",
          "Content-Length",
          "Content-Range",
          "Accept-Ranges",
          "Cache-Control",
          "Expires",
          "Last-Modified",
          "ETag",
          "Range",
          "x-goog-resumable",
          "x-goog-upload-status",
          "x-goog-upload-command",
          "x-goog-upload-protocol",
          "x-goog-upload-offset",
          "x-goog-upload-url",
          "x-goog-upload-content-type",
          "x-goog-upload-content-length",
          "x-firebase-storage-version",
          "x-firebase-gmpid",
        ],
        maxAgeSeconds: 3600,
      },
    ]);
  } catch (error) {
    corsConfigured = false;
    console.error("Could not configure Storage CORS:", error.message);
  }
}

function initFirebase() {
  if (admin.apps.length) {
    bucket = admin.storage().bucket();
    db = admin.firestore();
    configureBucketCors();
    return;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKeyRaw = process.env.FIREBASE_PRIVATE_KEY;
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET;

  if (!projectId || !clientEmail || !privateKeyRaw || !storageBucket) {
    throw new Error(
      "Faltan variables de entorno de Firebase Admin (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, FIREBASE_STORAGE_BUCKET).",
    );
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey: privateKeyRaw.replace(/\\n/g, "\n"),
    }),
    storageBucket,
  });

  bucket = admin.storage().bucket();
  // REST evita cargar gRPC: el arranque en frío es bastante más corto
  db = initializeFirestore(admin.app(), { preferRest: true });
  configureBucketCors();
}

function getFirebase() {
  if (!bucket || !db) initFirebase();
  return { bucket, db, admin };
}

module.exports = { getFirebase, firebaseUrl, getDownloadUrl, ORIGINAL_CACHE };
