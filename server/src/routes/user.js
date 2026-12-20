const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();

router.get("/me", authenticateToken, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true, name: true, timezone: true, avatar: true, createdAt: true },
  });
  res.json({ user });
});

router.put("/me", authenticateToken, async (req, res) => {
  try {
    const { name, timezone } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { ...(name !== undefined ? { name } : {}), ...(timezone !== undefined ? { timezone } : {}) },
      select: { id: true, email: true, name: true, timezone: true },
    });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
