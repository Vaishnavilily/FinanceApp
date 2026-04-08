import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectToDatabase from "@/lib/mongodb";
import BankLink from "@/models/BankLink";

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
    const banks = await BankLink.find({ userId });
    return NextResponse.json({ banks });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const userId = await getUserIdFromToken();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectToDatabase();
    const { institutionName, accountName, lastFour, balance } = await request.json();
    const bank = await BankLink.create({ userId, institutionName, accountName, lastFour, balance: Number(balance) });
    return NextResponse.json({ bank }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
