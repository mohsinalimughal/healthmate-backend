import { Router } from "express";
import { auth } from "../middleware/auth.js";
import Report from "../models/report.js";
import AiInsight from "../models/aiinsight.js";
import { analyzeReportMock } from "../services/ai.service.js";

const r = Router();

// Generate or fetch insight for a report
r.post("/:reportId/generate", auth, async (req, res) => {
  const rep = await Report.findOne({ _id: req.params.reportId, owner: req.user.id });
  if (!rep) return res.status(404).json({ message: "Report not found" });

  const existing = await AiInsight.findOne({ report: rep._id, owner: req.user.id });
  if (existing) return res.json(existing);

  const result = await analyzeReportMock({ fileUrl: rep.fileUrl });
  const saved = await AiInsight.create({ report: rep._id, owner: req.user.id, ...result });
  res.status(201).json(saved);
});

r.get("/:reportId", auth, async (req, res) => {
  const i = await AiInsight.findOne({ report: req.params.reportId, owner: req.user.id });
  if (!i) return res.status(404).json({ message: "No insight yet" });
  res.json(i);
});

export default r;
