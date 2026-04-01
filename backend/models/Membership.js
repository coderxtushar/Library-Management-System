import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g. student, premium
  maxBooksAllowed: { type: Number, required: true },
  durationDays: { type: Number, required: true } // Duration of membership validity
}, { timestamps: true });

export default mongoose.model('Membership', membershipSchema);
