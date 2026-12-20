const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

router.get("/", authenticateToken, async (req, res) => {
  try {
    const availabilities = await prisma.availability.findMany({
      where: { userId: req.user.id },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });
    res.json(availabilities);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener disponibilidad" });
  }
});

router.post("/", authenticateToken, async (req, res) => {
  try {
    const { dayOfWeek, startTime, endTime, isActive } = req.body;
    const availability = await prisma.availability.create({
      data: {
        userId: req.user.id,
        dayOfWeek,
        startTime,
        endTime,
        isActive: isActive !== undefined ? isActive : true,
      },
    });
    res.status(201).json(availability);
  } catch (err) {
    res.status(500).json({ error: "Error al crear disponibilidad" });
  }
});

router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { dayOfWeek, startTime, endTime, isActive } = req.body;
    const availability = await prisma.availability.update({
      where: { id },
      data: { dayOfWeek, startTime, endTime, isActive },
    });
    res.json(availability);
  } catch (err) {
    res.status(500).json({ error: "Error al actualizar disponibilidad" });
  }
});

router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.availability.delete({ where: { id } });
    res.json({ message: "Disponibilidad eliminada" });
  } catch (err) {
    res.status(500).json({ error: "Error al eliminar disponibilidad" });
  }
});

module.exports = router;
