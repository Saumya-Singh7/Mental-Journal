const mongoose = require("mongoose");



const entrySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now },
  mood: { type: String, default: "Neutral" },
  factors: { type: [String], default: [] },
  actionPlan: { type: String, default: "", trim: true },
  followUp: {
    completed: { type: Boolean, default: false },
    reflection: { type: String, default: "", trim: true },
  },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

module.exports = mongoose.model("Entry", entrySchema);
