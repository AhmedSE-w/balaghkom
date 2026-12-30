const crypto = require("crypto");
const express = require("express");
const cookieParser = require("cookie-parser");
const multer = require("multer");
const ExifReader = require("exifreader");
const {hashPassword, checkPassword} = require("./password");
const {distanceInMeters} = require("./distance");
const app = express();
app.use(express.json());
app.use(cookieParser());
const users = [];
const sessions = new Map();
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
  const sessionId = crypto.randomUUID();
  sessions.set(sessionId, user);
  res.cookie("sessionId", sessionId, {httpOnly: true, sameSite: "lax"});
  res.json({message: "logged in"});
});
const requireLogin = (req, res, next) => {
  const user = sessions.get(req.cookies.sessionId);
  if (!user) {
    return res.status(401).json({error: "please log in first"});
  }
  req.user = user;
  next();
};
app.post("/logout", (req, res) => {
  sessions.delete(req.cookies.sessionId);
  res.clearCookie("sessionId");
  res.json({message: "logged out"});
});
app.get("/me", requireLogin, (req, res) => {
  res.json({name: req.user.name});
});
const saveReport = (report) => {
  // todo: save to the database
  console.log("new report:", report);
}
app.post("/reports", upload.single("photo"), requireLogin, (req, res) => {
  const {text, lat, lng} = req.body || {};
  const isHeic = req.file && req.file.originalname.toLowerCase().endsWith(".heic");
  if (!req.file || (!req.file.mimetype.startsWith("image/") && !isHeic)) {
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
  let tags;
  try {
    tags = ExifReader.load(req.file.buffer, {expanded: true});
  } catch {
    return res.status(400).json({error: "the photo is not valid"});
  }
  const photoPlace = tags.gps;
  if (!photoPlace || !photoPlace.Latitude || !photoPlace.Longitude) {
    return res.status(400).json({error: "the photo has no location"});
  }
  const distance = distanceInMeters(photoPlace.Latitude, photoPlace.Longitude, Number(lat), Number(lng));
  if (distance > 500) {
    return res.status(400).json({error: "the photo was taken too far from report"});
  }
  saveReport({text, lat, lng, photo: req.file.originalname, sentBy: req.user.phone});
  res.status(201).json({message: "report received"});
})
app.get("/health", (req, res) => {
  res.json({status: "ok"});
});
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({error: err.message});
  }
  next(err);
});

module.exports = app;
