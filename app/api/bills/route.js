import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import Bill from "@/models/Bill";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key";

async function getUserIdFromToken() {
  const token = cookies().get("token")?.value;
  if (!token) return null;
  try { return jwt.verify(token, JWT_SECRET).userId; } catch { return null; }
}

export async function GET() {
  const userId = await getUserIdFromToken();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectToDatabase();
    const bills = await Bill.find({ userId }).sort({ dueDate: 1 });
    return NextResponse.json({ bills });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const userId = await getUserIdFromToken();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectToDatabase();
    const { vendorName, amount, dueDate } = await request.json();
    const bill = await Bill.create({ userId, vendorName, amount: Number(amount), dueDate: new Date(dueDate) });
    return NextResponse.json({ bill }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
