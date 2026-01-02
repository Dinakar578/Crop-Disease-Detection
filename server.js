const express = require("express");
const multer = require("multer");
const path = require("path");
const app = express();

app.use(express.static("public"));

// Setup storage for uploaded images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Serve main page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Upload endpoint
app.post("/upload", upload.single("leafImage"), (req, res) => {
  if (!req.file) return res.status(400).send("No file uploaded.");
  res.json({ imagePath: `/uploads/${req.file.filename}` });
});

// Run server
app.listen(3000, () => console.log("✅ Server running at http://localhost:3000"));
