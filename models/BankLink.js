import mongoose from 'mongoose';

const BankLinkSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  institutionName: { type: String, required: true },
  accountName: { type: String, required: true },
  lastFour: { type: String, required: true },
  balance: { type: Number, required: true }
}, { timestamps: true });

export default mongoose.models.BankLink || mongoose.model('BankLink', BankLinkSchema);
