import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { aiEnabled } from "@/lib/ai";
import { readFlyer } from "@/lib/flyer";

// A student's photo of a flyer they found → the details on it. Nothing is saved here.
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.studentProfileId) return NextResponse.json({ error: "Students only" }, { status: 401 });
  if (!aiEnabled()) {
    return NextResponse.json({ error: "Reading photos needs the AI, which isn't turned on yet. Type the details in instead.", noAi: true }, { status: 503 });
  }
  const b = await req.json().catch(() => ({}));
  if (typeof b.image !== "string") return NextResponse.json({ error: "No photo received." }, { status: 400 });
  try {
    const result = await readFlyer(b.image);
    if ("error" in result) return NextResponse.json(result, { status: 400 });
    return NextResponse.json(result);
  } catch (err) {
    console.error("Student flyer reading failed:", err);
    return NextResponse.json({ error: "Something went wrong reading that flyer. Try again, or type the details in." }, { status: 500 });
  }
}
