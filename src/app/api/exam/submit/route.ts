import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/mailer";
import { finalizeAllDueClosedBatches } from "@/lib/batch-winners";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { sessionToken, answers, timeTakenSec, forcedByTimer } = await req.json();

    if (!sessionToken) {
      return NextResponse.json(
        { error: "Session token required for submission." },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { sessionToken },
      include: {
        slot: true,
        school: true,
      },
    });

    if (!student) {
      return NextResponse.json(
        { error: "Student session not found." },
        { status: 404 }
      );
    }

    // Enforce 5:00 PM IST slot lock (allow 25-min grace after examEndTime for active finishers)
    if (student.slot) {
      const nowMs = Date.now();
      const startMs = new Date(student.slot.examStartTime).getTime();
      const graceEndMs = new Date(student.slot.examEndTime).getTime() + 25 * 60 * 1000;
      if (nowMs < startMs) {
        return NextResponse.json(
          { error: "Examination link has not opened yet. It unlocks sharply at 5:00 PM IST on your scheduled exam day." },
          { status: 403 }
        );
      }
      if (nowMs > graceEndMs) {
        return NextResponse.json(
          { error: "This examination batch window has already concluded." },
          { status: 403 }
        );
      }
    }

    const slotId = student.slotId || "default-slot";

    // Check if already attempted
    let attempt = await prisma.examAttempt.findFirst({
      where: { studentId: student.id, slotId },
    });

    if (!attempt) {
      // Fetch active exam paper questions in configured order
      const allQuestions = await prisma.question.findMany({
        where: { isActive: true },
        orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
      });

      let score = 0;
      const studentAnswerPayloads: {
        studentId: string;
        questionId: string;
        selectedOption: string;
        isCorrect: boolean;
      }[] = [];

      for (const q of allQuestions) {
        const selected = answers && answers[q.id] ? String(answers[q.id]).toUpperCase() : "NONE";
        const isCorrect = selected === q.correctOption.toUpperCase();
        if (isCorrect) {
          score++;
        }

        studentAnswerPayloads.push({
          studentId: student.id,
          questionId: q.id,
          selectedOption: selected,
          isCorrect,
        });
      }

      // Record responses
      await prisma.studentAnswer.createMany({
        data: studentAnswerPayloads,
      });

      // Create ExamAttempt
      attempt = await prisma.examAttempt.create({
        data: {
          studentId: student.id,
          slotId: student.slotId || (await prisma.examSlot.findFirst())?.id || "default",
          score,
          totalQuestions: allQuestions.length || 30,
          timeTakenSec: Math.max(1, parseInt(timeTakenSec || "120", 10)),
        },
      });
    }

    // Calculate candidate rank in this batch
    const allSlotAttempts = await prisma.examAttempt.findMany({
      where: { slotId: attempt.slotId },
      orderBy: [
        { score: "desc" },
        { timeTakenSec: "asc" },
        { submittedAt: "asc" },
      ],
    });

    const userIndex = allSlotAttempts.findIndex((a) => a.studentId === student.id);
    const candidateRank = userIndex >= 0 ? userIndex + 1 : allSlotAttempts.length;
    const isTop10 = candidateRank <= 10;
    const percentage = Math.round((attempt.score / attempt.totalQuestions) * 100);
    const batchName = student.slot?.batchName || student.slot?.slotName || "Mission 3F Monthly Batch";

    // Send Result Submission Acknowledgment Email
    if (student.email) {
      const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://mission3f.org").replace(/\/$/, "");
      const leaderboardUrl = `${appUrl}/portal/${sessionToken}/leaderboard`;

      await sendEmail({
        to: student.email,
        subject: `Exam Submitted (${batchName}): Score ${attempt.score}/${attempt.totalQuestions} — Mission 3F`,
        text: `Hello ${student.name},\n\nYour examination response for ${batchName} has been submitted!\n\nScore: ${attempt.score} / ${attempt.totalQuestions} (${percentage}%)\nCurrent Batch Standing: #${candidateRank} out of ${allSlotAttempts.length} submissions so far.\n\nOnce the batch window closes, the official Top 10 Prize Winners for ${batchName} will be finalized and receive a separate Prize Confirmation Email.\n\nView live batch leaderboard: ${leaderboardUrl}\n\nMahal Welfare Society (Est. 2011)`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #fed7aa; border-radius: 16px; background-color: #fffaf5;">
            <div style="text-align: center; margin-bottom: 24px;">
              <h2 style="color: #ff6a00; margin: 0; font-size: 24px;">Mission 3F • Examination Submitted</h2>
              <p style="color: #64748b; font-size: 13px; margin: 4px 0 0;">${batchName} &bull; Mahal Welfare Society</p>
            </div>

            <div style="background: white; border-radius: 12px; padding: 24px; border: 1px solid #f1f5f9; margin-bottom: 20px;">
              <p style="font-size: 15px; color: #1e293b; margin: 0 0 16px;">Dear <strong>${student.name}</strong>,</p>
              <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px;">
                Thank you for completing your <strong>${batchName}</strong> digital examination. Your responses have been evaluated and recorded.
              </p>

              <div style="display: flex; gap: 12px; margin-bottom: 20px; background-color: #f8fafc; border-radius: 10px; padding: 16px; border: 1px solid #e2e8f0;">
                <div style="flex: 1; text-align: center; border-right: 1px solid #cbd5e1; padding-right: 12px;">
                  <span style="font-size: 12px; color: #64748b; text-transform: uppercase;">Your Score</span>
                  <p style="margin: 4px 0 0; font-size: 28px; font-weight: bold; color: #ff6a00;">${attempt.score}<span style="font-size: 16px; color: #94a3b8;">/${attempt.totalQuestions}</span></p>
                  <span style="font-size: 12px; color: #16a34a; font-weight: bold;">${percentage}% Accuracy</span>
                </div>
                <div style="flex: 1; text-align: center; padding-left: 12px;">
                  <span style="font-size: 12px; color: #64748b; text-transform: uppercase;">Current Standing</span>
                  <p style="margin: 4px 0 0; font-size: 28px; font-weight: bold; color: #1e293b;">#${candidateRank}</p>
                  <span style="font-size: 12px; color: #64748b;">of ${allSlotAttempts.length} submitted</span>
                </div>
              </div>

              <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 14px; margin-bottom: 20px;">
                <p style="margin: 0; font-size: 13px; color: #92400e; font-weight: bold;">
                  🏆 Official Top 10 Prize Announcement
                </p>
                <p style="margin: 4px 0 0; font-size: 12px; color: #b45309; line-height: 1.5;">
                  Once the <strong>${batchName}</strong> examination window concludes, the final Top 10 winners will be confirmed and receive an official Prize Winner email for free ISI Helmet dispatch to: <strong>${student.address}</strong>.
                </p>
              </div>

              <div style="text-align: center; margin: 20px 0;">
                <a href="${leaderboardUrl}" style="background-color: #ff6a00; color: white; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block;">
                  View Live Batch Leaderboard →
                </a>
              </div>
            </div>

            <div style="text-align: center; font-size: 12px; color: #94a3b8;">
              <p style="margin: 0;">Mahal Welfare Society • Mission-3F (Full • Face • Facts)</p>
            </div>
          </div>
        `,
      });
    }

    // Trigger finalization for any past closed batches
    finalizeAllDueClosedBatches().catch((e) => console.error("Auto-finalize error:", e));

    return NextResponse.json({
      success: true,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      timeTakenSec: attempt.timeTakenSec,
      submittedAt: attempt.submittedAt,
      forcedByTimer: !!forcedByTimer,
      rank: candidateRank,
      isTop10,
      totalCandidates: allSlotAttempts.length,
      deliveryAddress: student.address,
    });
  } catch (err: any) {
    console.error("Exam submit error:", err);
    return NextResponse.json(
      { error: "Error submitting exam attempt: " + err.message },
      { status: 500 }
    );
  }
}
