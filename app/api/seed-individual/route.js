import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import Transaction from "@/models/Transaction";
import Budget from "@/models/Budget";
import Goal from "@/models/Goal";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key";

function getUserIdFromToken() {
  const token = cookies().get("token")?.value;
  if (!token) return null;
  try { return jwt.verify(token, JWT_SECRET).userId; } catch { return null; }
}

export async function GET() {
  const userId = getUserIdFromToken();
  if (!userId) return NextResponse.json({ error: "Unauthorized. Please log in first." }, { status: 401 });

  try {
    await connectToDatabase();

    // Clear this user's existing data so repeated visits don't create duplicates
    await Transaction.deleteMany({ userId });
    await Budget.deleteMany({ userId });
    await Goal.deleteMany({ userId });

    const now = new Date();
    const daysAgo = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);

    await Transaction.insertMany([
      { userId, description: "Salary Deposit", amount: 5000, type: "income", category: "Salary", date: daysAgo(1) },
      { userId, description: "Freelance Project", amount: 1200, type: "income", category: "Freelance", date: daysAgo(9) },
      { userId, description: "Grocery Store", amount: 150, type: "expense", category: "Food & Groceries", date: daysAgo(2) },
      { userId, description: "Supermarket", amount: 95, type: "expense", category: "Food & Groceries", date: daysAgo(8) },
      { userId, description: "Electric Bill", amount: 80, type: "expense", category: "Utilities", date: daysAgo(3) },
      { userId, description: "Netflix", amount: 15, type: "expense", category: "Entertainment", date: daysAgo(4) },
      { userId, description: "Movie Night", amount: 40, type: "expense", category: "Entertainment", date: daysAgo(11) },
      { userId, description: "Gas Station", amount: 45, type: "expense", category: "Transportation", date: daysAgo(5) },
      { userId, description: "Salary Deposit", amount: 5000, type: "income", category: "Salary", date: daysAgo(31) },
      { userId, description: "Rent", amount: 1400, type: "expense", category: "Housing", date: daysAgo(30) },
      { userId, description: "Grocery Store", amount: 210, type: "expense", category: "Food & Groceries", date: daysAgo(35) },
    ]);

    await Budget.insertMany([
      { userId, category: "Food & Groceries", limitAmount: 400 },
      { userId, category: "Utilities", limitAmount: 150 },
      { userId, category: "Entertainment", limitAmount: 100 },
    ]);

    await Goal.insertMany([
      { userId, name: "Emergency Fund", targetAmount: 10000, currentAmount: 4500,
        deadline: new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()) },
      { userId, name: "Vacation", targetAmount: 2000, currentAmount: 500,
        deadline: new Date(now.getFullYear(), now.getMonth() + 6, now.getDate()) },
    ]);

    return NextResponse.json({ success: true, message: "Individual demo data created. Go back to the dashboard and refresh." });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
