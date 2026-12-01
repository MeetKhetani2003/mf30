import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const candidates = await prisma.student.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        school: {
          select: {
            schoolName: true,
            schoolCode: true,
          },
        },
        slot: {
          select: {
            id: true,
            slotName: true,
            batchName: true,
            examStartTime: true,
          },
        },
        attempts: {
          select: {
            id: true,
            score: true,
            totalQuestions: true,
            timeTakenSec: true,
            submittedAt: true,
          },
        },
      },
    });

    const formatted = candidates.map((c) => {
      const attempt = c.attempts && c.attempts.length > 0 ? c.attempts[0] : null;
      return {
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email || "",
        address: c.address,
        standard: c.standard,
        section: c.section,
        ridingExperience: c.ridingExperience,
        candidateCode: c.candidateCode || `M3F-${c.sessionToken.slice(0, 6).toUpperCase()}`,
        sessionToken: c.sessionToken,
        schoolName: c.school?.schoolName || "Independent Candidate",
        slotId: c.slot?.id || null,
        batchName: c.slot?.batchName || c.slot?.slotName || "9th/18th/27th Monthly Batch",
        slotName: c.slot?.slotName || "9th/18th/27th Monthly Batch",
        examStartTime: c.slot?.examStartTime || null,
        attempted: Boolean(attempt),
        score: attempt ? attempt.score : null,
        totalQuestions: attempt ? attempt.totalQuestions : 30,
        submittedAt: attempt ? attempt.submittedAt : null,
        createdAt: c.createdAt,
      };
    });

    return NextResponse.json({ success: true, candidates: formatted });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to fetch candidates: " + err.message },
      { status: 500 }
    );
  }
}
