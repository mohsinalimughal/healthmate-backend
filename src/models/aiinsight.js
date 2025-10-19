import mongoose from "mongoose";

const aiInsightSchema = new mongoose.Schema({
  report: { type: mongoose.Schema.Types.ObjectId, ref: "Report", index: true },
  owner:  { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  summaryEn: String,
  summaryUr: String,       // Roman Urdu
  flags: [String],         // e.g., ["WBC high", "Hb low"]
  doctorQuestions: [String],
  nutritionTips: [String],
  disclaimer: { type: String, default: "Always consult your doctor." }
}, { timestamps: true });

export default mongoose.model("AiInsight", aiInsightSchema);
