


const express = require("express");
const Entry = require("../models/Entry");

const { protect } = require("../middleware/authMiddleware");
const router = express.Router();



// Create entry
router.post("/", protect, async (req, res) => {
  try {
    const { title, content, mood, date, factors, actionPlan } = req.body || {};
    if (!title?.trim() || !content?.trim()) return res.status(400).json({ error: "Title and content are required" });
    const entry = new Entry({ title: title.trim(), content: content.trim(), mood, date, factors: Array.isArray(factors) ? factors : [], actionPlan: typeof actionPlan === "string" ? actionPlan.trim() : "", user: req.userId });
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update and delete only entries owned by the signed-in user.
router.put("/:id", protect, async (req, res) => {
  try {
    const { title, content, mood, date, factors, actionPlan, followUp } = req.body || {};
    const changes = {};
    if (title !== undefined) changes.title = title.trim();
    if (content !== undefined) changes.content = content.trim();
    if (mood !== undefined) changes.mood = mood;
    if (date !== undefined) changes.date = date;
    if (Array.isArray(factors)) changes.factors = factors;
    if (typeof actionPlan === "string") changes.actionPlan = actionPlan.trim();
    if (followUp && typeof followUp === "object") {
      if (typeof followUp.completed === "boolean") changes["followUp.completed"] = followUp.completed;
      if (typeof followUp.reflection === "string") changes["followUp.reflection"] = followUp.reflection.trim();
    }
    const entry = await Entry.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      changes,
      { new: true, runValidators: true }
    );
    if (!entry) return res.status(404).json({ error: "Entry not found" });
    res.json(entry);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    const entry = await Entry.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!entry) return res.status(404).json({ error: "Entry not found" });
    res.status(204).end();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/", protect, async (req, res) => {
  try {
    const result = await Entry.deleteMany({ user: req.userId });
    res.json({ deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all entries
router.get("/", protect, async (req, res) => {
  try {
    const entries = await Entry.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get dashboard stats
router.get("/stats", protect, async (req, res) => {
  try {
    const totalEntries = await Entry.countDocuments({ user: req.userId });

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const thisWeek = await Entry.countDocuments({
      createdAt: { $gte: startOfWeek },
      user: req.userId    
    });

   const latestEntry = await Entry.findOne({
    user: req.userId
}).sort({ createdAt: -1 });
    const mood = latestEntry ? latestEntry.mood : "—";

    res.json({ totalEntries, thisWeek, mood });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

