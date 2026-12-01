import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const questions = await prisma.question.findMany({
      orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
    });

    const activeCount = questions.filter((q) => q.isActive !== false).length;

    return NextResponse.json({
      success: true,
      questions,
      activeCount,
      totalCount: questions.length,
    });
  } catch (err: any) {
    console.error("Fetch admin questions error:", err);
    return NextResponse.json(
      { error: "Failed to fetch exam paper questions: " + err.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption,
      category,
      explanation,
      isActive,
    } = body;

    if (!questionText?.trim() || !optionA?.trim() || !optionB?.trim() || !optionC?.trim() || !optionD?.trim()) {
      return NextResponse.json(
        { error: "Question text and all 4 options (A, B, C, D) are required." },
        { status: 400 }
      );
    }

    const cleanCorrect = String(correctOption || "A").toUpperCase().trim();
    if (!["A", "B", "C", "D"].includes(cleanCorrect)) {
      return NextResponse.json(
        { error: "Correct option must be A, B, C, or D." },
        { status: 400 }
      );
    }

    const lastQ = await prisma.question.findFirst({
      orderBy: { orderIndex: "desc" },
      select: { orderIndex: true },
    });

    const created = await prisma.question.create({
      data: {
        questionText: questionText.trim(),
        optionA: optionA.trim(),
        optionB: optionB.trim(),
        optionC: optionC.trim(),
        optionD: optionD.trim(),
        correctOption: cleanCorrect,
        category: (category || "Intersection Right-of-Way").trim(),
        explanation: (explanation || "").trim() || null,
        orderIndex: (lastQ?.orderIndex || 0) + 1,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });

    return NextResponse.json({ success: true, question: created });
  } catch (err: any) {
    console.error("Create question error:", err);
    return NextResponse.json(
      { error: "Failed to create question: " + err.message },
      { status: 500 }
    );
  }
}
