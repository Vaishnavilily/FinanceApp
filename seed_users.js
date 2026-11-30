import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import User from './models/User.js';
import Customer from './models/Customer.js';
import Bill from './models/Bill.js';
import Invoice from './models/Invoice.js';
import Estimate from './models/Estimate.js';
import Vendor from './models/Vendor.js';
import Ledger from './models/Ledger.js';
import Account from './models/Account.js';
import BankLink from './models/BankLink.js';
import Transaction from './models/Transaction.js';
import Budget from './models/Budget.js';
import Goal from './models/Goal.js';

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('Set MONGODB_URI first, e.g. MONGODB_URI="mongodb+srv://..." node seed_users.js');
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  const passwordHash = await bcrypt.hash('Demo@1234', 10);

  // 1. Create Users
  await User.deleteMany({ email: { $in: ['individual@finflow.com', 'sme@finflow.com'] } });

  const indUser = await User.create({
    name: 'Individual User',
    email: 'individual@finflow.com',
    password: passwordHash,
    role: 'individual'
  });
  console.log(`Created IND user: ${indUser._id}`);

  const smeUser = await User.create({
    name: 'SME User',
    email: 'sme@finflow.com',
    password: passwordHash,
    role: 'sme'
  });
  console.log(`Created SME user: ${smeUser._id}`);

  // -- SEED INDIVIDUAL DATA --
  const indUserId = indUser._id;
  await Transaction.deleteMany({ userId: indUserId });
  await Budget.deleteMany({ userId: indUserId });
  await Goal.deleteMany({ userId: indUserId });

  await Transaction.insertMany([
    { userId: indUserId, description: "Salary Deposit", amount: 5000, type: "income", category: "Salary", date: new Date() },
    { userId: indUserId, description: "Grocery Store", amount: 150, type: "expense", category: "Food & Groceries", date: new Date() },
    { userId: indUserId, description: "Electric Bill", amount: 80, type: "expense", category: "Utilities", date: new Date() },
    { userId: indUserId, description: "Netflix", amount: 15, type: "expense", category: "Entertainment", date: new Date() },
    { userId: indUserId, description: "Gas Station", amount: 45, type: "expense", category: "Transportation", date: new Date() }
  ]);

  await Budget.insertMany([
    { userId: indUserId, category: "Food & Groceries", limitAmount: 400 },
    { userId: indUserId, category: "Utilities", limitAmount: 150 },
    { userId: indUserId, category: "Entertainment", limitAmount: 100 }
  ]);

  await Goal.insertMany([
    { userId: indUserId, name: "Emergency Fund", targetAmount: 10000, currentAmount: 4500, deadline: new Date(new Date().setFullYear(new Date().getFullYear() + 1)) },
    { userId: indUserId, name: "Vacation", targetAmount: 2000, currentAmount: 500, deadline: new Date(new Date().setMonth(new Date().getMonth() + 6)) }
  ]);
  console.log('Seeded IND user data');

  // -- SEED SME DATA --
  const userId = smeUser._id;
  await Customer.deleteMany({ userId });
  await Bill.deleteMany({ userId });
  await Invoice.deleteMany({ userId });
  await Estimate.deleteMany({ userId });
  await Vendor.deleteMany({ userId });
  await Ledger.deleteMany({ userId });
  await Account.deleteMany({ userId });
  await BankLink.deleteMany({ userId });

  const d = new Date();
  await Customer.insertMany([
      { userId, name: "Alice Johnson", company: "Acme Corp", email: "alice@acmecorp.com" },
      { userId, name: "Bob Smith", company: "TechNova", email: "bob@technova.com" }
  ]);

  await Bill.insertMany([
      { userId, vendorName: "AWS Cloud Services", amount: 1250.50, status: 'unpaid', dueDate: new Date(d.getFullYear(), d.getMonth() + 1, 15) },
      { userId, vendorName: "WeWork Office Rent", amount: 4500.00, status: 'paid', dueDate: new Date(d.getFullYear(), d.getMonth(), 1) }
  ]);

  await Invoice.insertMany([
      { userId, clientName: "Acme Corp", amount: 15000.00, status: 'pending', dueDate: new Date(d.getFullYear(), d.getMonth() + 1, 10) },
      { userId, clientName: "TechNova", amount: 8500.00, status: 'paid', dueDate: new Date(d.getFullYear(), d.getMonth(), 12) }
  ]);

  await Estimate.insertMany([
      { userId, clientName: "Wayne Enterprises", amount: 55000.00, status: 'pending', expirationDate: new Date(d.getFullYear(), d.getMonth() + 1, 15) }
  ]);

  await Vendor.insertMany([
      { userId, name: "Vercel", contactEmail: "billing@vercel.com", companyType: "Cloud Hosting" },
      { userId, name: "Dell Technologies", contactEmail: "sales@dell.com", companyType: "Hardware" }
  ]);

  await Ledger.insertMany([
      { userId, date: new Date(d.getFullYear(), d.getMonth(), 2), description: "Client Payment Received", account: "1000 Cash", debit: 5000.00, credit: 0 },
      { userId, date: new Date(d.getFullYear(), d.getMonth(), 2), description: "Client Payment Received", account: "1200 Accounts Receivable", debit: 0, credit: 5000.00 }
  ]);

  await Account.insertMany([
      { userId, code: "1000", name: "Cash in Checking", type: "Asset", balance: 45000.00 },
      { userId, code: "2000", name: "Accounts Payable", type: "Liability", balance: 12500.00 }
  ]);

  await BankLink.insertMany([
      { userId, institutionName: "Chase Business", accountName: "Operating Checking", lastFour: "8492", balance: 45000.00 }
  ]);
  console.log('Seeded SME user data');

  mongoose.disconnect();
}

run().catch(console.dir);
