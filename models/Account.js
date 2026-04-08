import mongoose from 'mongoose';

const AccountSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  code: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'], required: true },
  balance: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.models.Account || mongoose.model('Account', AccountSchema);
