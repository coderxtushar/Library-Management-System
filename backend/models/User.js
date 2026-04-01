import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  membershipId: { type: mongoose.Schema.Types.ObjectId, ref: 'Membership', default: null },
  membershipNumber: { type: String, unique: true, sparse: true }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
