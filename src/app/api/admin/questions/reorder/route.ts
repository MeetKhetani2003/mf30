import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { id, direction } = await req.json();

    if (!id || !["up", "down"].includes(direction)) {
      return NextResponse.json(
        { error: "id and direction ('up' or 'down') are required." },
        { status: 400 }
      );
    }

    const questions = await prisma.question.findMany({
      orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
    });

    const idx = questions.findIndex((q) => q.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= questions.length) {
      return NextResponse.json({ success: true, unchanged: true });
    }

    // Normalize sequential order indices after swapping
    const reordered = [...questions];
    const temp = reordered[idx];
    reordered[idx] = reordered[swapIdx];
    reordered[swapIdx] = temp;

    await Promise.all(
      reordered.map((q, index) =>
        prisma.question.update({
          where: { id: q.id },
          data: { orderIndex: index + 1 },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Reorder question error:", err);
    return NextResponse.json(
      { error: "Failed to reorder question: " + err.message },
      { status: 500 }
    );
  }
}
