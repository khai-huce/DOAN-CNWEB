import mongoose from "mongoose";

const subscribeSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true }
}, { timestamps: true });

const subscribeModel = mongoose.models.subscribe || mongoose.model('subscribe', subscribeSchema)
export default subscribeModel;