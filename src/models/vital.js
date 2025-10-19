import mongoose from "mongoose";

const vitalSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  date: { type: Date, required: true },
  bpSys: Number,   // systolic
  bpDia: Number,   // diastolic
  sugar: Number,   // mg/dL (fasting/random as note below)
  weight: Number,  // kg
  notes: String
}, { timestamps: true });

export default mongoose.model("Vital", vitalSchema);
