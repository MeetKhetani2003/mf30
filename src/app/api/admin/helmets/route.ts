import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ensureFixedMonthlySlotsExist } from "@/lib/slots";
import { finalizeAllDueClosedBatches } from "@/lib/batch-winners";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Ensure upcoming fixed batches exist & auto-finalize any concluded batches
    await ensureFixedMonthlySlotsExist().catch(() => null);
    await finalizeAllDueClosedBatches().catch(() => null);

    const slots = await prisma.examSlot.findMany({
      orderBy: { examStartTime: "desc" },
      include: {
        students: {
          orderBy: { createdAt: "desc" },
          include: {
            attempts: {
              take: 1,
            },
          },
        },
        attempts: {
          include: {
            student: {
              include: {
                school: true,
              },
            },
          },
          orderBy: [
            { score: "desc" },
            { timeTakenSec: "asc" },
            { submittedAt: "asc" },
          ],
        },
      },
    });

    const nowMs = Date.now();
    const batchDispatches = slots.map((slot) => {
      const top10 = slot.attempts.slice(0, 10).map((att, idx) => ({
        rank: idx + 1,
        attemptId: att.id,
        studentId: att.student.id,
        name: att.student.name,
        phone: att.student.phone,
        email: att.student.email,
        address: att.student.address,
        candidateCode: att.student.candidateCode || `M3F-${att.student.sessionToken.slice(0, 6).toUpperCase()}`,
        schoolName: att.student.school?.schoolName || "Independent Candidate",
        standard: att.student.standard,
        section: att.student.section,
        ridingExperience: att.student.ridingExperience,
        score: att.score,
        totalQuestions: att.totalQuestions,
        timeTakenSec: att.timeTakenSec,
        submittedAt: att.submittedAt,
        prizeStatus: att.prizeStatus || "PENDING",
        courierName: att.courierName || "",
        trackingNumber: att.trackingNumber || "",
        shippedAt: att.shippedAt,
        dispatchNotifiedAt: att.dispatchNotifiedAt,
        winnerNotifiedAt: att.winnerNotifiedAt,
      }));

      const candidates = slot.students.map((st) => {
        const att = st.attempts && st.attempts.length > 0 ? st.attempts[0] : null;
        return {
          id: st.id,
          name: st.name,
          phone: st.phone,
          email: st.email || "",
          address: st.address,
          standard: st.standard,
          ridingExperience: st.ridingExperience,
          candidateCode: st.candidateCode || `M3F-${st.sessionToken.slice(0, 6).toUpperCase()}`,
          sessionToken: st.sessionToken,
          attempted: Boolean(att),
          score: att ? att.score : null,
          totalQuestions: att ? att.totalQuestions : 30,
          timeTakenSec: att ? att.timeTakenSec : null,
          createdAt: st.createdAt,
        };
      });

      const startMs = new Date(slot.examStartTime).getTime();
      const endMs = new Date(slot.examEndTime).getTime();
      const status = nowMs < startMs ? "UPCOMING" : nowMs <= endMs ? "LIVE" : "COMPLETED";

      return {
        slotId: slot.id,
        slotName: slot.slotName,
        batchName: slot.batchName || slot.slotName,
        examStartTime: slot.examStartTime,
        examEndTime: slot.examEndTime,
        examDurationMin: slot.examDurationMin,
        status,
        winnersNotifiedAt: slot.winnersNotifiedAt,
        adminSummarySentAt: slot.adminSummarySentAt,
        totalRegistered: slot.students.length,
        totalAttempts: slot.attempts.length,
        winners: top10,
        candidates,
      };
    });

    return NextResponse.json({
      success: true,
      batches: batchDispatches,
    });
  } catch (err: any) {
    console.error("Fetch batches error:", err);
    return NextResponse.json(
      { error: "Failed to fetch batch & winner dispatch data: " + err.message },
      { status: 500 }
    );
  }
}
