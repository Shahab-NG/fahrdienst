const router = require("express").Router();
const WorkLog = require("../models/WorkLog");
const { auth } = require("../middleware/auth");

// GET /api/worklog/:year/:month
router.get("/:year/:month", auth, async (req, res) => {
  const { year, month } = req.params;
  try {
    const log = await WorkLog.findOne({ userId: req.user._id, year: +year, month: +month });
    res.json({ rows: log?.rows || [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/worklog/:year/:month
router.post("/:year/:month", auth, async (req, res) => {
  const { year, month } = req.params;
  const { rows } = req.body;
  try {
    const log = await WorkLog.findOneAndUpdate(
      { userId: req.user._id, year: +year, month: +month },
      { rows, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json({ ok: true, log });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
