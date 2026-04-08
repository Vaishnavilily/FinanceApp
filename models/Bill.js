import mongoose from 'mongoose';

const BillSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  vendorName: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['unpaid', 'paid'],
    default: 'unpaid',
  },
  dueDate: {
    type: Date,
    required: true,
  },
}, { timestamps: true });

export default mongoose.models.Bill || mongoose.model('Bill', BillSchema);
