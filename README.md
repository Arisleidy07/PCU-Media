# PCU Media · PlayCenter Universal

Biblioteca multimedia de PlayCenter Universal: sube, organiza, comparte y descarga videos, imágenes y documentos. Funciona en computadoras, tablets y teléfonos, y se instala como aplicación (PWA).

## Funciones

- Biblioteca con carpetas y subcarpetas, portadas automáticas y resumen de contenido.
- Galería con filtros (videos, imágenes, documentos), búsqueda y orden personalizado (arrastrar y soltar en escritorio).
- Visor a pantalla completa: reproductor de video, zoom de imagen, PDF, navegación con flechas o deslizando.
- **Compartir**: abre el menú nativo del dispositivo con el archivo original (WhatsApp y demás apps). Si el navegador no permite compartir archivos, comparte o copia el enlace.
- **Descargar**: descarga directa del archivo original (mismo nombre, formato y calidad) mediante URL firmada, sin abrir pestañas.
  - iPhone/iPad: abre el menú nativo para elegir «Guardar video/imagen» y guardarlo en Fotos.
  - Android: se guarda en Descargas y aparece en la galería.
- Subida con progreso por archivo, desde archivos, galería o cámara; nombre y descripción por archivo.
- Descripciones guardadas en el servidor (visibles en todos los dispositivos).
- PWA instalable (Android, iOS y escritorio) con icono oficial, pantalla de inicio y aviso de actualización.

## Tecnologías

- **Frontend**: HTML, CSS y JavaScript sin dependencias (`index.html`, `styles.css`, `app.js`).
- **PWA**: `manifest.webmanifest`, `sw.js`, `icons/`.
- **Backend**: Express en Vercel (`api/index.js`) con Firebase Admin.
- **Almacenamiento**: Firebase Storage (archivos) y Firestore (metadatos, carpetas y orden).

## Variables de entorno (Vercel)

```
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY
FIREBASE_STORAGE_BUCKET
STORAGE_CORS_ORIGINS   # opcional, por defecto "*"
```

## API

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/health` | Estado del servicio |
| GET | `/api/stats` | Conteo de carpetas, archivos, videos e imágenes |
| GET | `/api/folders` | Árbol de carpetas |
| POST | `/api/folders` | Crear carpeta `{ parent, name }` |
| POST | `/api/folder/rename` | Renombrar carpeta (incluye subcarpetas y archivos) |
| DELETE | `/api/folder?path=` | Eliminar carpeta y su contenido |
| GET | `/api/files?path=` | Archivos de una carpeta (con orden personalizado) |
| POST | `/api/register-file` | Registrar archivo subido desde el navegador |
| POST | `/api/upload?dest=` | Subida vía servidor (respaldo) |
| POST | `/api/file/rename` | Renombrar archivo (409 si ya existe) |
| POST | `/api/file/move` | Mover archivo (409 si ya existe) |
| POST | `/api/file/description` | Guardar descripción |
| DELETE | `/api/file?path=` | Eliminar archivo |
| POST | `/api/order` | Guardar orden personalizado |
| GET | `/api/download-url?path=` | URL firmada de descarga directa |
| GET | `/api/download-proxy?path=` | Descarga en streaming (solo archivos del bucket propio) |

## Publicar cambios

El despliegue es automático en Vercel al hacer push a `main`. Si cambias `app.js`, `styles.css` o `firebase.js`, sube también la versión en `index.html` (`?v=`) y en `sw.js` (`VERSION`) para que las apps instaladas muestren «Nueva versión disponible».
