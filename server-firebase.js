// Servidor para ejecutar PCU Media en una computadora (npm start).
// Usa exactamente la misma API que producción, sin duplicar su código.
const path = require("path");
const express = require("express");
const api = require("./api/index");
const derive = require("./api/derive");

const app = express();
const PORT = process.env.PORT || 3000;

app.all("/api/derive", derive);
app.use("/api", api);
app.use(express.static(path.join(__dirname), { dotfiles: "ignore" }));

app.listen(PORT, () => {
  console.log(`PCU Media disponible en http://localhost:${PORT}`);
});

module.exports = app;
