const mongoose = require("mongoose");

const rowSchema = new mongoose.Schema({
  id:        String,
  datum:     String,
  von:       String,
  bis:       String,
  rg_ec_pp:  String,
  fp:        String,
  ea:        String,
  taxameter: String,
  notiz:     String,
}, { _id: false });

const workLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  year:   { type: Number, required: true },
  month:  { type: Number, required: true },
  rows:   [rowSchema],
  updatedAt: { type: Date, default: Date.now },
});

workLogSchema.index({ userId: 1, year: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("WorkLog", workLogSchema);
