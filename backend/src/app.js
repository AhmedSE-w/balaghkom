const express = require("express");
const {hashPassword, checkPassword} = require("./password");
const app = express();
app.use(express.json());
const users = [];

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

module.exports = app;
