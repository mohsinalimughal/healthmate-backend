import { Router } from "express";
import { auth } from "../middleware/auth.js";
import Report from "../models/report.js";
import { upload, usingCloudinary, cloudinary } from "../services/upload.service.js";

const r = Router();

r.get("/", auth, async (req, res) => {
  const items = await Report.find({ owner: req.user.id }).sort({ createdAt: -1 });
  res.json(items);
});

r.post("/", auth, upload.single("file"), async (req, res, next) => {
  try {
    const { title, type, takenAt } = req.body;

    let fileUrl = "", filePublicId = "";
    if (usingCloudinary) {
      fileUrl = req.file?.path;
      filePublicId = req.file?.filename;
    } else {
      fileUrl = `/uploads/${req.file?.filename}`;
    }

    const doc = await Report.create({
      owner: req.user.id,
      title,
      type,
      takenAt: takenAt || new Date(),
      fileUrl,
      filePublicId
    });
    res.status(201).json(doc);
  } catch (e) {
    next(e); // goes to JSON error handler
  }
});


r.delete("/:id", auth, async (req, res) => {
  const rep = await Report.findOne({ _id: req.params.id, owner: req.user.id });
  if (!rep) return res.status(404).json({ message: "Not found" });
  if (rep.filePublicId) await cloudinary.uploader.destroy(rep.filePublicId, { resource_type: "raw" });
  await rep.deleteOne();
  res.json({ ok: true });
});

export default r;
