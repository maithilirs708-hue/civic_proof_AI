const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordSalt: { type: String, required: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["Citizen", "Officer"], required: true },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: false, versionKey: false }
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
