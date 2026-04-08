import mongoose from 'mongoose';

const EstimateSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  clientName: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  expirationDate: { type: Date, required: true }
}, { timestamps: true });

export default mongoose.models.Estimate || mongoose.model('Estimate', EstimateSchema);
