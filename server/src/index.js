require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const eventTypeRoutes = require("./routes/eventTypes");
const availabilityRoutes = require("./routes/availability");
const bookingRoutes = require("./routes/bookings");

const app = express();
const prisma = new PrismaClient();

app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok", service: "zenitcalender-server" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/event-types", eventTypeRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/bookings", bookingRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`ZENITCALENDER server escuchando en http://localhost:${PORT}`);
});

module.exports = { app, prisma };
