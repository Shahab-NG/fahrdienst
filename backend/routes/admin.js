const router = require("express").Router();
const User = require("../models/User");
const WorkLog = require("../models/WorkLog");
const { auth, adminOnly } = require("../middleware/auth");

const parseEuro = (v) => {
  if (!v && v !== 0) return 0;
  const n = parseFloat(String(v).replace(",", "."));
  return isNaN(n) ? 0 : n;
};

const calcMins = (von, bis) => {
  if (!von || !bis) return 0;
  const [vh, vm] = von.split(":").map(Number);
  const [bh, bm] = bis.split(":").map(Number);
  let mins = (bh * 60 + bm) - (vh * 60 + vm);
  if (mins < 0) mins += 24 * 60;
  return mins;
};

const summarize = (rows = []) => {
  const totalMins = rows.reduce((s, r) => s + calcMins(r.von, r.bis), 0);
  const fp  = rows.reduce((s, r) => s + parseEuro(r.fp), 0);
  const ea  = rows.reduce((s, r) => s + parseEuro(r.ea), 0);
  const tax = rows.reduce((s, r) => s + parseEuro(r.taxameter), 0);
  const rg  = rows.reduce((s, r) => s + parseEuro(r.rg_ec_pp), 0);
  const workingDays = rows.filter(r => r.von || r.fp || r.ea || r.taxameter || r.rg_ec_pp).length;
  return { totalMins, fp, ea, tax, rg, bar: fp + ea + tax, workingDays };
};

// GET /api/admin/drivers?year=&month=
router.get("/drivers", auth, adminOnly, async (req, res) => {
  const now = new Date();
  const year  = +(req.query.year  || now.getFullYear());
  const month = +(req.query.month ?? now.getMonth());
  try {
    const users = await User.find({ role: "driver" }).select("-password").sort({ name: 1 });
    const logs  = await WorkLog.find({ year, month, userId: { $in: users.map(u => u._id) } });

    const logMap = {};
    logs.forEach(l => { logMap[String(l.userId)] = l.rows; });

    const drivers = users.map(u => ({
      ...u.toJSON(),
      summary: summarize(logMap[String(u._id)] || []),
    }));

    res.json({ drivers, year, month });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/driver/:id/:year/:month
router.get("/driver/:id/:year/:month", auth, adminOnly, async (req, res) => {
  const { id, year, month } = req.params;
  try {
    const user = await User.findById(id).select("-password");
    if (!user) return res.status(404).json({ message: "Fahrer nicht gefunden" });
    const log = await WorkLog.findOne({ userId: id, year: +year, month: +month });
    res.json({ user, rows: log?.rows || [], summary: summarize(log?.rows) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/all-logs/:year/:month — all drivers summary table
router.get("/all-logs/:year/:month", auth, adminOnly, async (req, res) => {
  const { year, month } = req.params;
  try {
    const users = await User.find({ role: "driver" }).select("-password");
    const logs  = await WorkLog.find({ year: +year, month: +month });
    const logMap = {};
    logs.forEach(l => { logMap[String(l.userId)] = l; });

    const result = users.map(u => ({
      user: u.toJSON(),
      rows: logMap[String(u._id)]?.rows || [],
      summary: summarize(logMap[String(u._id)]?.rows),
      updatedAt: logMap[String(u._id)]?.updatedAt || null,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/user/:id — update driver info
router.put("/user/:id", auth, adminOnly, async (req, res) => {
  const { name, active, password } = req.body;
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "Nicht gefunden" });
    if (name   !== undefined) user.name   = name;
    if (active !== undefined) user.active = active;
    if (password) user.password = password;
    await user.save();
    res.json({ user: user.toJSON() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/user/:id
router.delete("/user/:id", auth, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await WorkLog.deleteMany({ userId: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
