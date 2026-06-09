const router = require("express").Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { auth, adminOnly } = require("../middleware/auth");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: "Fehlende Daten" });
  try {
    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user || !user.active) return res.status(401).json({ message: "Ungültige Anmeldedaten" });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: "Ungültige Anmeldedaten" });
    res.json({ token: signToken(user._id), user: user.toJSON() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/register — only admin, or open if no users exist yet
router.post("/register", async (req, res) => {
  try {
    const count = await User.countDocuments();
    if (count > 0) {
      // Require admin token
      const header = req.headers.authorization;
      if (!header?.startsWith("Bearer ")) return res.status(401).json({ message: "Nur Admin kann Benutzer erstellen" });
      const jwt2 = require("jsonwebtoken");
      const payload = jwt2.verify(header.slice(7), process.env.JWT_SECRET);
      const admin = await User.findById(payload.id);
      if (admin?.role !== "admin") return res.status(403).json({ message: "Nur Admin kann Benutzer erstellen" });
    }

    const { username, password, name, role } = req.body;
    if (!username || !password || !name) return res.status(400).json({ message: "Fehlende Felder" });

    const user = await User.create({ username, password, name, role: role || "driver" });
    res.status(201).json({ user: user.toJSON(), token: signToken(user._id) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Benutzername bereits vergeben" });
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get("/me", auth, (req, res) => res.json({ user: req.user }));

// PUT /api/auth/password — change own password
router.put("/password", auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  try {
    const user = await User.findById(req.user._id);
    const ok = await user.comparePassword(currentPassword);
    if (!ok) return res.status(400).json({ message: "Falsches aktuelles Passwort" });
    user.password = newPassword;
    await user.save();
    res.json({ message: "Passwort geändert" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
