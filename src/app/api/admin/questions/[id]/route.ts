import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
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
      orderIndex,
    } = body;

    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const cleanCorrect = correctOption ? String(correctOption).toUpperCase().trim() : existing.correctOption;
    if (!["A", "B", "C", "D"].includes(cleanCorrect)) {
      return NextResponse.json({ error: "Correct option must be A, B, C, or D." }, { status: 400 });
    }

    const updated = await prisma.question.update({
      where: { id },
      data: {
        questionText: questionText !== undefined ? String(questionText).trim() : existing.questionText,
        optionA: optionA !== undefined ? String(optionA).trim() : existing.optionA,
        optionB: optionB !== undefined ? String(optionB).trim() : existing.optionB,
        optionC: optionC !== undefined ? String(optionC).trim() : existing.optionC,
        optionD: optionD !== undefined ? String(optionD).trim() : existing.optionD,
        correctOption: cleanCorrect,
        category: category !== undefined ? String(category).trim() : existing.category,
        explanation: explanation !== undefined ? (String(explanation).trim() || null) : existing.explanation,
        isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
        orderIndex: orderIndex !== undefined ? Number(orderIndex) : existing.orderIndex,
      },
    });

    return NextResponse.json({ success: true, question: updated });
  } catch (err: any) {
    console.error("Update question error:", err);
    return NextResponse.json(
      { error: "Failed to update question: " + err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const existing = await prisma.question.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const answerRefs = await prisma.studentAnswer.count({
      where: { questionId: id },
    });

    if (answerRefs > 0) {
      await prisma.question.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        success: true,
        deactivatedOnly: true,
        message: "Question archived (inactive) to preserve existing candidate answer records.",
      });
    }

    await prisma.question.delete({ where: { id } });
    return NextResponse.json({ success: true, deleted: true });
  } catch (err: any) {
    console.error("Delete question error:", err);
    return NextResponse.json(
      { error: "Failed to delete question: " + err.message },
      { status: 500 }
    );
  }
}
