import { getUser } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  return NextResponse.json({ id: user.id, email: user.email });
}
