// backend/model/model.user.js
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from 'dotenv';
dotenv.config();

const userSchema = new mongoose.Schema({
  // ADDED: name field, which was missing but used in services/controllers.
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    minLength: [6, 'Email must be at least 6 characters long'],
    maxLength: [52, 'Email can be at most 52 characters long'],
  },
  password: {
    type: String,
    select: false,
  },
});
userSchema.index({ email: 1 });

userSchema.statics.hashPassword = async function (password) {
  return await bcrypt.hash(password, 10);
};

userSchema.methods.isValidPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// UPDATED: generateJWT to include user's id and name in the payload.
userSchema.methods.generateJWT = function () {
  const payload = {
    _id: this._id,
    email: this.email,
    name: this.name
  };
  return jwt.sign(payload, "default_Secret_key", { expiresIn: '24h' });
};

const User = mongoose.model('User', userSchema);

export default User;