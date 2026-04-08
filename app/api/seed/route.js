import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import Customer from "@/models/Customer";
import Bill from "@/models/Bill";
import Invoice from "@/models/Invoice";
import Estimate from "@/models/Estimate";
import Vendor from "@/models/Vendor";
import Ledger from "@/models/Ledger";
import Account from "@/models/Account";
import BankLink from "@/models/BankLink";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key";

async function getUserIdFromToken() {
  const token = cookies().get("token")?.value;
  if (!token) return null;
  try { return jwt.verify(token, JWT_SECRET).userId; } catch { return null; }
}

export async function GET() {
  const userId = await getUserIdFromToken();
  if (!userId) return NextResponse.json({ error: "Unauthorized. Please log in first." }, { status: 401 });

  try {
    await connectToDatabase();
    
    // Clear existing data for this user to prevent duplicates if they click seed multiple times
    await Customer.deleteMany({ userId });
    await Bill.deleteMany({ userId });
    await Invoice.deleteMany({ userId });
    await Estimate.deleteMany({ userId });
    await Vendor.deleteMany({ userId });
    await Ledger.deleteMany({ userId });
    await Account.deleteMany({ userId });
    await BankLink.deleteMany({ userId });

    // 1. Seed Customers
    const customersToCreate = [
       { userId, name: "Alice Johnson", company: "Acme Corp", email: "alice@acmecorp.com" },
       { userId, name: "Bob Smith", company: "TechNova", email: "bob@technova.com" },
       { userId, name: "Charlie Davis", company: "Global Logistics", email: "charlie@globallogistics.com" },
       { userId, name: "Diana Prince", company: "Themyscira Ltd", email: "diana@themyscira.com" },
       { userId, name: "Evan Wright", company: "Wright Architects", email: "evan@wrightarch.com" }
    ];
    await Customer.insertMany(customersToCreate);

    // 2. Seed Bills
    const d = new Date();
    const billsToCreate = [
       { userId, vendorName: "AWS Cloud Services", amount: 1250.50, status: 'unpaid', dueDate: new Date(d.getFullYear(), d.getMonth() + 1, 15) },
       { userId, vendorName: "WeWork Office Rent", amount: 4500.00, status: 'paid', dueDate: new Date(d.getFullYear(), d.getMonth(), 1) },
       { userId, vendorName: "Gusto Payroll Services", amount: 150.00, status: 'unpaid', dueDate: new Date(d.getFullYear(), d.getMonth(), 28) },
       { userId, vendorName: "Stripe Processing Fees", amount: 840.25, status: 'paid', dueDate: new Date(d.getFullYear(), d.getMonth(), 5) },
       { userId, vendorName: "Legal Zoom Retainer", amount: 5000.00, status: 'unpaid', dueDate: new Date(d.getFullYear(), d.getMonth() + 2, 1) }
    ];
    await Bill.insertMany(billsToCreate);

    // 3. Seed Invoices
    const invoicesToCreate = [
       { userId, clientName: "Acme Corp", amount: 15000.00, status: 'pending', dueDate: new Date(d.getFullYear(), d.getMonth() + 1, 10) },
       { userId, clientName: "TechNova", amount: 8500.00, status: 'paid', dueDate: new Date(d.getFullYear(), d.getMonth(), 12) },
       { userId, clientName: "Global Logistics", amount: 42000.00, status: 'pending', dueDate: new Date(d.getFullYear(), d.getMonth() + 1, 5) },
       { userId, clientName: "Themyscira Ltd", amount: 3200.00, status: 'paid', dueDate: new Date(d.getFullYear(), d.getMonth(), 2) },
       { userId, clientName: "Wright Architects", amount: 12500.00, status: 'pending', dueDate: new Date(d.getFullYear(), d.getMonth() + 2, 20) }
    ];
    await Invoice.insertMany(invoicesToCreate);

    // 4. Seed Estimates
    const estimatesToCreate = [
       { userId, clientName: "Wayne Enterprises", amount: 55000.00, status: 'pending', expirationDate: new Date(d.getFullYear(), d.getMonth() + 1, 15) },
       { userId, clientName: "Stark Industries", amount: 125000.00, status: 'accepted', expirationDate: new Date(d.getFullYear(), d.getMonth(), 5) },
       { userId, clientName: "Oscorp", amount: 8500.00, status: 'rejected', expirationDate: new Date(d.getFullYear(), d.getMonth(), 10) }
    ];
    await Estimate.insertMany(estimatesToCreate);

    // 5. Seed Vendors
    const vendorsToCreate = [
       { userId, name: "Vercel", contactEmail: "billing@vercel.com", companyType: "Cloud Hosting" },
       { userId, name: "Dell Technologies", contactEmail: "sales@dell.com", companyType: "Hardware" },
       { userId, name: "Gusto", contactEmail: "support@gusto.com", companyType: "Payroll SaaS" }
    ];
    await Vendor.insertMany(vendorsToCreate);

    // 6. Seed Ledgers (Double Entry)
    const ledgersToCreate = [
       { userId, date: new Date(d.getFullYear(), d.getMonth(), 2), description: "Client Payment Received", account: "1000 Cash", debit: 5000.00, credit: 0 },
       { userId, date: new Date(d.getFullYear(), d.getMonth(), 2), description: "Client Payment Received", account: "1200 Accounts Receivable", debit: 0, credit: 5000.00 },
       { userId, date: new Date(d.getFullYear(), d.getMonth(), 5), description: "Office Supplies", account: "6120 Office Expenses", debit: 150.00, credit: 0 },
       { userId, date: new Date(d.getFullYear(), d.getMonth(), 5), description: "Office Supplies", account: "1000 Cash", debit: 0, credit: 150.00 }
    ];
    await Ledger.insertMany(ledgersToCreate);

    // 7. Seed Chart of Accounts
    const accountsToCreate = [
       { userId, code: "1000", name: "Cash in Checking", type: "Asset", balance: 45000.00 },
       { userId, code: "1200", name: "Accounts Receivable", type: "Asset", balance: 67000.00 },
       { userId, code: "2000", name: "Accounts Payable", type: "Liability", balance: 12500.00 },
       { userId, code: "4000", name: "Sales Revenue", type: "Revenue", balance: 185000.00 },
       { userId, code: "6000", name: "Operating Expenses", type: "Expense", balance: 42000.00 }
    ];
    await Account.insertMany(accountsToCreate);

    // 8. Seed Bank Accounts
    const banksToCreate = [
       { userId, institutionName: "Chase Business", accountName: "Operating Checking", lastFour: "8492", balance: 45000.00 },
       { userId, institutionName: "Silicon Valley Bank", accountName: "Payroll Reserves", lastFour: "1105", balance: 125000.00 }
    ];
    await BankLink.insertMany(banksToCreate);

    return NextResponse.json({ success: true, message: "Database successfully populated with realistic dummy data!" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
