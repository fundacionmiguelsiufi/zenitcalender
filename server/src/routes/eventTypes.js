const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();

router.get("/", async (req, res) => {
  const { userId } = req.query;
  const where = userId ? { userId, isActive: true } : { isActive: true };

  const eventTypes = await prisma.eventType.findMany({
    where,
    include: { user: { select: { id: true, name: true, timezone: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json({ eventTypes });
});

router.get("/:id", async (req, res) => {
  const eventType = await prisma.eventType.findUnique({
    where: { id: req.params.id },
    include: { user: { select: { id: true, name: true, timezone: true } } },
  });
  if (!eventType) return res.status(404).json({ error: "Tipo de evento no encontrado" });
  res.json({ eventType });
});

router.post("/", authenticateToken, async (req, res) => {
  try {
    const { title, description, duration, color } = req.body;

    if (!title || !duration) {
      return res.status(400).json({ error: "Título y duración son requeridos" });
    }

    const eventType = await prisma.eventType.create({
      data: {
        userId: req.user.id,
        title,
        description: description || "",
        duration: parseInt(duration),
        color: color || "#3b82f6",
      },
    });

    res.status(201).json({ eventType });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { title, description, duration, color, isActive } = req.body;
    const eventType = await prisma.eventType.findUnique({ where: { id: req.params.id } });
    if (!eventType) return res.status(404).json({ error: "Tipo de evento no encontrado" });
    if (eventType.userId !== req.user.id) return res.status(403).json({ error: "No autorizado" });

    const updated = await prisma.eventType.update({
      where: { id: req.params.id },
      data: { ...(title !== undefined ? { title } : {}), ...(description !== undefined ? { description } : {}), ...(duration !== undefined ? { duration: parseInt(duration) } : {}), ...(color !== undefined ? { color } : {}), ...(isActive !== undefined ? { isActive } : {}) },
    });

    res.json({ eventType: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const eventType = await prisma.eventType.findUnique({ where: { id: req.params.id } });
    if (!eventType) return res.status(404).json({ error: "Tipo de evento no encontrado" });
    if (eventType.userId !== req.user.id) return res.status(403).json({ error: "No autorizado" });

    await prisma.eventType.delete({ where: { id: req.params.id } });
    res.json({ message: "Tipo de evento eliminado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
