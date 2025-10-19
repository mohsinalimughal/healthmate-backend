import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });

userSchema.methods.setPassword = async function(pw) {
  this.passwordHash = await bcrypt.hash(pw, 10);
};
userSchema.methods.validatePassword = async function(pw) {
  return bcrypt.compare(pw, this.passwordHash);
};

export default mongoose.model("User", userSchema);
