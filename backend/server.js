require("dotenv").config();
const express  = require("express");
const cors     = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors({ origin: ["http://localhost:5173", "http://localhost:4173"] }));
app.use(express.json());

app.use("/api/auth",    require("./routes/auth"));
app.use("/api/worklog", require("./routes/worklog"));
app.use("/api/admin",   require("./routes/admin"));

app.get("/api/health", (_, res) => res.json({ ok: true }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB verbunden");
    app.listen(process.env.PORT, () =>
      console.log(`🚖 Server läuft auf http://localhost:${process.env.PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌ MongoDB Fehler:", err.message);
    process.exit(1);
  });
