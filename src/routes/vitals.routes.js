import { Router } from "express";
import { auth } from "../middleware/auth.js";
import Vital from "../models/vital.js";

const r = Router();

r.get("/", auth, async (req, res) => {
  const items = await Vital.find({ owner: req.user.id }).sort({ date: -1 });
  res.json(items);
});

r.post("/", auth, async (req, res) => {
  const { date, bpSys, bpDia, sugar, weight, notes } = req.body;
  const v = await Vital.create({ owner: req.user.id, date, bpSys, bpDia, sugar, weight, notes });
  res.status(201).json(v);
});

export default r;
