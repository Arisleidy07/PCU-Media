// firebase.js — Inicializa Firebase Storage para subidas directas desde el navegador
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.17.2/firebase-app.js";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from "https://www.gstatic.com/firebasejs/9.17.2/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyD3P5dfS_CRv9YpSqm33Sq5VF9-_GTdv6Q",
  authDomain: "pcu-media.firebaseapp.com",
  projectId: "pcu-media",
  storageBucket: "pcu-media.firebasestorage.app",
  messagingSenderId: "915463451942",
  appId: "1:915463451942:web:408223b651acd0738f3de7",
  measurementId: "G-V9DVBNCJPL",
};

try {
  const app = initializeApp(firebaseConfig);
  const storage = getStorage(app);

  window.pcuFirebase = {
    ready: true,
    // Sube un archivo con progreso. Devuelve { promise, cancel }.
    upload(path, file, onProgress) {
      const task = uploadBytesResumable(ref(storage, path), file, {
        contentType: file.type || "application/octet-stream",
        cacheControl: "private, max-age=31536000, immutable",
      });
      const promise = new Promise((resolve, reject) => {
        task.on(
          "state_changed",
          (snap) => {
            if (onProgress && snap.totalBytes) {
              onProgress(snap.bytesTransferred / snap.totalBytes);
            }
          },
          reject,
          async () => {
            try {
              resolve(await getDownloadURL(task.snapshot.ref));
            } catch (e) {
              reject(e);
            }
          },
        );
      });
      return { promise, cancel: () => task.cancel() };
    },
  };
} catch (e) {
  console.error("Error inicializando Firebase:", e);
  window.pcuFirebase = { ready: false };
}

window.dispatchEvent(new CustomEvent("firebase-ready"));

// Analytics (no crítico): app.js carga este archivo cuando la galería ya está lista
if (window.pcuFirebase.ready && location.hostname !== "localhost") {
  import("https://www.gstatic.com/firebasejs/9.17.2/firebase-analytics.js")
    .then(({ getAnalytics }) => getAnalytics())
    .catch(() => {});
}
