import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  title: String,
  type: { type: String, enum: ["lab","prescription","scan","other"], default: "lab" },
  fileUrl: String,        // Cloudinary/S3 URL (or local in dev)
  filePublicId: String,   // if using Cloudinary
  takenAt: Date
}, { timestamps: true });

export default mongoose.model("Report", reportSchema);
