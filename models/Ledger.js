import mongoose from 'mongoose';

const LedgerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  description: { type: String, required: true },
  account: { type: String, required: true },
  debit: { type: Number, default: 0 },
  credit: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.models.Ledger || mongoose.model('Ledger', LedgerSchema);
