// Versiones ligeras de cada archivo (miniatura, vista previa y video para ver en línea).
// Se guardan aparte, identificadas por el ID del documento, de modo que renombrar o
// mover el original no las afecta. El original NUNCA se modifica.
const DERIVED_ROOT = "_pcu-derivados";
const DERIVED_VERSION = 1;
const MAX_TRIES = 3;

const derivedPath = (id, name) => `${DERIVED_ROOT}/${id}/${name}`;

// Campos que se envían al navegador
function publicDerived(data) {
  const d = data.derived;
  if (!d) return {};
  const out = {};
  for (const k of ["thumbUrl", "previewUrl", "playUrl", "duration", "width", "height"]) {
    if (d[k]) out[k] = d[k];
  }
  // El cliente sabe así si todavía falta algo por preparar
  if (needsThumb(data) === false && needsStream(data) === false) out.derivedReady = true;
  return out;
}

const isMedia = (data) => /^(image|video)\//.test(String(data.mimetype || ""));

function needsThumb(data) {
  if (!isMedia(data)) return false;
  const d = data.derived || {};
  if (d.version === DERIVED_VERSION && d.thumbUrl) return false;
  return (d.thumbTries || 0) < MAX_TRIES;
}

function needsStream(data) {
  if (!String(data.mimetype || "").startsWith("video/")) return false;
  const d = data.derived || {};
  if (d.playUrl || d.stream === "original") return false;
  return (d.streamTries || 0) < MAX_TRIES;
}

async function deleteDerivatives(bucket, id) {
  if (!id) return;
  try {
    const [files] = await bucket.getFiles({ prefix: `${DERIVED_ROOT}/${id}/` });
    await Promise.all(files.map((f) => f.delete().catch(() => {})));
  } catch (e) {
    console.error("Derived cleanup error:", e.message);
  }
}

module.exports = {
  DERIVED_VERSION,
  derivedPath,
  publicDerived,
  needsThumb,
  needsStream,
  deleteDerivatives,
};
