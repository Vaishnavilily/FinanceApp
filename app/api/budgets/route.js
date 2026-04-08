import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import Budget from "@/models/Budget";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key";

async function getUserIdFromToken() {
  const token = cookies().get("token")?.value;
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded.userId;
  } catch (err) {
    return null;
  }
}

export async function GET() {
  const userId = await getUserIdFromToken();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectToDatabase();
    const budgets = await Budget.find({ userId });
    return NextResponse.json({ budgets });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  const userId = await getUserIdFromToken();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectToDatabase();
    const { category, limitAmount } = await request.json();

    if (!category || !limitAmount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const budget = await Budget.create({
      userId,
      category,
      limitAmount: Number(limitAmount),
    });

    return NextResponse.json({ budget }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
