const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();

router.get("/", authenticateToken, async (req, res) => {
  const { owner, attendee } = req.query;
  const where = {};

  if (owner) where.ownerId = req.user.id;
  if (attendee) where.attendeeId = req.user.id;
  if (!owner && !attendee) where.ownerId = req.user.id;

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      eventType: true,
      owner: { select: { id: true, name: true, email: true, timezone: true } },
      attendee: { select: { id: true, name: true, email: true } },
    },
    orderBy: { startTime: "asc" },
  });

  res.json({ bookings });
});

router.post("/", authenticateToken, async (req, res) => {
  try {
    const { eventTypeId, attendeeName, attendeeEmail, startTime, endTime, timezone, notes } = req.body;

    if (!eventTypeId || !attendeeName || !attendeeEmail || !startTime || !endTime) {
      return res.status(400).json({ error: "Todos los campos son requeridos" });
    }

    const eventType = await prisma.eventType.findUnique({ where: { id: eventTypeId } });
    if (!eventType || !eventType.isActive) {
      return res.status(404).json({ error: "Tipo de evento no disponible" });
    }

    const booking = await prisma.booking.create({
      data: {
        eventTypeId,
        ownerId: eventType.userId,
        attendeeName,
        attendeeEmail,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        timezone: timezone || "UTC",
        notes: notes || "",
      },
      include: { eventType: true, owner: true },
    });

    res.status(201).json({ booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", authenticateToken, async (req, res) => {
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: { eventType: true, owner: true, attendee: true },
  });
  if (!booking) return res.status(404).json({ error: "Reserva no encontrada" });
  res.json({ booking });
});

router.patch("/:id", authenticateToken, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!booking) return res.status(404).json({ error: "Reserva no encontrada" });
    if (booking.ownerId !== req.user.id && booking.attendeeId !== req.user.id) {
      return res.status(403).json({ error: "No autorizado" });
    }

    const updated = await prisma.booking.update({
      where: { id: req.params.id },
      data: { ...(status !== undefined ? { status } : {}), ...(notes !== undefined ? { notes } : {}) },
      include: { eventType: true, owner: true },
    });

    res.json({ booking: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!booking) return res.status(404).json({ error: "Reserva no encontrada" });
    if (booking.ownerId !== req.user.id) return res.status(403).json({ error: "No autorizado" });

    await prisma.booking.delete({ where: { id: req.params.id } });
    res.json({ message: "Reserva cancelada" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
