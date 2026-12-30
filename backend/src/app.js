const express = require("express");
const multer = require("multer");
const {hashPassword, checkPassword} = require("./password");
const app = express();
app.use(express.json());
const users = [];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {fileSize: 5 * 1024 * 1024},
});

app.post("/signup", async (req, res) => {
  const { name, phone, password, email } = req.body;
  if (!phone) {
    return res.status(400).json({ error: "phone is required" });
  }
  if (!name || !password) {
    return res.status(400).json({ error: "name and password are required" });
  }
  const existing = users.find((user) => user.phone === phone);
  if (existing) {
    return res.status(409).json({ error: "phone is already used" });
  }
  const passwordHash = await hashPassword(password);
  users.push({name, phone, email, passwordHash});
  console.log("new user:", {name, phone, passwordHash});
  res.status(201).json({message: "account created"});
});

app.post("/login", async (req, res) => {
  const {phone, password} = req.body;
  if (!phone || !password) {
    return res.status(400).json({error: "phone and password are required"});
  }
  const user = users.find((user) => user.phone === phone);
  const correct = user && (await checkPassword(password, user.passwordHash));
  if (!correct) {
    return res.status(401).json({error: "wrong phone or password"});
  }
  res.json({message: "logged in"});
});
const saveReport = (report) => {
  // todo: save to the database
  console.log("new report:", report);
}
app.post("/reports", upload.single("photo"), (req, res) => {
  const {text, lat, lng} = req.body || {};
  if (!req.file || !req.file.mimetype.startsWith("image/")) {
    return res.status(400).json({error: "photo is required"});
  }
  if (!text || !text.trim()) {
    return res.status(400).json({error: "text is required"});
  }
  const validLat = lat && Math.abs(Number(lat)) <= 90;
  const validLng = lng && Math.abs(Number(lng)) <= 180;
  if (!validLat || !validLng) {
    return res.status(400).json({error: "location is not valid"});
  }
  saveReport({text, lat, lng, photo: req.file.originalname});
  res.status(201).json({message: "report received"});
})
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({error: err.message});
  }
  next(err);
});

module.exports = app;
