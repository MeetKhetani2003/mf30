import prisma from "@/lib/prisma";
import { sendEmail, getAdminSelfRecipients } from "@/lib/mailer";

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

export async function finalizeBatchAndNotifyWinners(
  slotId: string,
  options?: { forceResend?: boolean }
) {
  const forceResend = Boolean(options?.forceResend);

  const slot = await prisma.examSlot.findUnique({
    where: { id: slotId },
    include: {
      attempts: {
        include: {
          student: true,
        },
        orderBy: [
          { score: "desc" },
          { timeTakenSec: "asc" },
          { submittedAt: "asc" },
        ],
      },
    },
  });

  if (!slot) {
    return { success: false, error: "Exam batch not found." };
  }

  if (!slot.attempts || slot.attempts.length === 0) {
    return { success: false, error: "No exam submissions recorded for this batch yet." };
  }

  // Atomic lock check unless forceResend is explicitly requested
  if (!forceResend) {
    const lockResult = await prisma.examSlot.updateMany({
      where: {
        id: slotId,
        winnersNotifiedAt: null,
      },
      data: {
        winnersNotifiedAt: new Date(),
      },
    });

    if (lockResult.count === 0) {
      return {
        success: true,
        alreadyNotified: true,
        batchName: slot.batchName || slot.slotName,
        winnersCount: Math.min(10, slot.attempts.length),
      };
    }
  }

  const batchName = slot.batchName || slot.slotName;
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://mission3f.org").replace(/\/$/, "");
  const adminWinnersUrl = `${appUrl}/admin?tab=winners&batchId=${encodeURIComponent(slot.id)}`;

  const top10 = slot.attempts.slice(0, 10);
  const others = slot.attempts.slice(10);

  // Persist winner flags and ranks
  await Promise.all([
    ...top10.map((att, idx) =>
      prisma.examAttempt.update({
        where: { id: att.id },
        data: {
          isWinner: true,
          winnerRank: idx + 1,
        },
      })
    ),
    ...others.map((att) =>
      prisma.examAttempt.update({
        where: { id: att.id },
        data: {
          isWinner: false,
          winnerRank: null,
        },
      })
    ),
  ]);

  // 1. Send individual prize notification email to each Top 10 winner
  let winnerEmailsSent = 0;
  for (let i = 0; i < top10.length; i++) {
    const att = top10[i];
    const rank = i + 1;
    const student = att.student;

    if (student.email && (!att.winnerNotifiedAt || forceResend)) {
      const leaderboardUrl = `${appUrl}/portal/${student.sessionToken}/leaderboard`;
      await sendEmail({
        to: student.email,
        subject: `🏆 Congratulations! Top 10 Prize Winner (Rank #${rank}) — ${batchName} | Mission 3F`,
        text: `Dear ${student.name},\n\nCongratulations! You have secured Rank #${rank} in the ${batchName} (Score: ${att.score}/${att.totalQuestions}) and are an official TOP 10 PRIZE WINNER of the Mission 3F Road Safety Examination!\n\nYour Prize: Official Mission 3F ISI Certified Road Safety Helmet.\nConfirmed Delivery Address: ${student.address}\nContact Number: ${student.phone}\n\nOur team at Mahal Welfare Society will soon dispatch your prize parcel and send you a shipping confirmation email.\n\nView Batch Leaderboard: ${leaderboardUrl}\n\nMahal Welfare Society — Full • Face • Facts`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #fed7aa; border-radius: 16px; background-color: #fffaf5;">
            <div style="text-align: center; margin-bottom: 20px;">
              <div style="font-size: 40px; margin-bottom: 6px;">🏆</div>
              <h2 style="color: #ff6a00; margin: 0; font-size: 24px;">Top 10 Prize Winner!</h2>
              <p style="color: #64748b; font-size: 13px; margin: 4px 0 0;">${batchName} &bull; Mahal Welfare Society</p>
            </div>

            <div style="background: white; border-radius: 12px; padding: 22px; border: 1px solid #f1f5f9;">
              <p style="font-size: 15px; color: #1e293b; margin: 0 0 12px;">Dear <strong>${student.name}</strong>,</p>
              <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 18px;">
                Congratulations! Out of <strong>${slot.attempts.length}</strong> candidates in <strong>${batchName}</strong>, you secured <strong>Rank #${rank}</strong> with a score of <strong>${att.score} / ${att.totalQuestions}</strong>!
              </p>

              <div style="background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%); border: 2px solid #f59e0b; border-radius: 12px; padding: 16px; margin-bottom: 18px; text-align: center;">
                <p style="margin: 0; color: #92400e; font-size: 15px; font-weight: bold;">
                  🎁 Your Prize: Official Mission 3F ISI Safety Helmet
                </p>
                <div style="background: white; border-radius: 8px; padding: 12px; margin-top: 12px; text-align: left; border: 1px solid #fde68a;">
                  <span style="font-size: 11px; color: #78350f; text-transform: uppercase; font-weight: bold;">Registered Delivery Address:</span>
                  <p style="margin: 4px 0 0; font-size: 13px; color: #1e293b; font-weight: 600;">${student.address}</p>
                  <p style="margin: 4px 0 0; font-size: 12px; color: #64748b;">Courier Phone: ${student.phone}</p>
                </div>
              </div>

              <p style="font-size: 13px; color: #475569; line-height: 1.6; margin: 0 0 20px;">
                Our dispatch team is preparing your prize parcel. You will receive another email notification as soon as your parcel is shipped from our side.
              </p>

              <div style="text-align: center;">
                <a href="${leaderboardUrl}" style="background-color: #ff6a00; color: white; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block;">
                  View Official Batch Leaderboard →
                </a>
              </div>
            </div>

            <div style="text-align: center; font-size: 12px; color: #94a3b8; margin-top: 16px;">
              Mahal Welfare Society &bull; Nangal (Est. 2011) &amp; Canada (Est. 2021) &bull; Mission-3F
            </div>
          </div>
        `,
      });

      await prisma.examAttempt.update({
        where: { id: att.id },
        data: { winnerNotifiedAt: new Date() },
      });
      winnerEmailsSent++;
    }
  }

  // 2. Send ONE SINGLE summary email ("self mail") to NGO Admin / Self Email with direct See Winners link
  const adminRecipients = getAdminSelfRecipients();
  const winnerRowsHtml = top10
    .map((att, idx) => {
      const rank = idx + 1;
      const st = att.student;
      return `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px 8px; font-weight: bold; color: #ff6a00;">#${rank}</td>
          <td style="padding: 10px 8px;">
            <strong style="color: #0f172a;">${st.name}</strong><br/>
            <span style="font-size: 11px; color: #64748b;">${st.standard}</span>
          </td>
          <td style="padding: 10px 8px; font-weight: bold; color: #16a34a;">${att.score}/${att.totalQuestions}<br/><span style="font-size: 11px; color: #64748b; font-weight: normal;">${formatDuration(att.timeTakenSec)}</span></td>
          <td style="padding: 10px 8px; font-size: 12px; color: #334155;">${st.phone}<br/>${st.email || "—"}</td>
          <td style="padding: 10px 8px; font-size: 12px; color: #1e293b;">${st.address}</td>
        </tr>
      `;
    })
    .join("");

  const winnerRowsText = top10
    .map((att, idx) => `#${idx + 1} ${att.student.name} | ${att.score}/${att.totalQuestions} (${formatDuration(att.timeTakenSec)}) | ${att.student.phone} | ${att.student.address}`)
    .join("\n");

  const summaryMailResult = await sendEmail({
    to: adminRecipients,
    subject: `🏆 ${batchName} — Top 10 Winners Summary & Prize Dispatch Link`,
    text: `Mission 3F Examination Batch Completed: ${batchName}\nTotal Submissions: ${slot.attempts.length}\n\nTOP 10 WINNERS:\n${winnerRowsText}\n\nSee Winners & Manage Prize Shipping in Admin:\n${adminWinnersUrl}\n\nMahal Welfare Society`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 720px; margin: 0 auto; padding: 24px; border: 1px solid #fed7aa; border-radius: 16px; background-color: #fffaf5;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #ff6a00; margin: 0; font-size: 22px;">🏆 Top 10 Batch Winners Report</h2>
          <p style="color: #1e293b; font-size: 15px; font-weight: bold; margin: 6px 0 0;">${batchName}</p>
          <p style="color: #64748b; font-size: 12px; margin: 4px 0 0;">Total Candidates Evaluated: ${slot.attempts.length}</p>
        </div>

        <div style="text-align: center; margin: 20px 0 24px;">
          <a href="${adminWinnersUrl}" style="background-color: #ff6a00; color: white; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 15px; display: inline-block;">
            See Winners &amp; Shipping Details in Admin →
          </a>
        </div>

        <div style="background: white; border-radius: 12px; padding: 16px; border: 1px solid #e2e8f0; overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
            <thead>
              <tr style="background-color: #f8fafc; border-bottom: 2px solid #cbd5e1; color: #475569; font-size: 11px; text-transform: uppercase;">
                <th style="padding: 10px 8px;">Rank</th>
                <th style="padding: 10px 8px;">Winner</th>
                <th style="padding: 10px 8px;">Score</th>
                <th style="padding: 10px 8px;">Contact</th>
                <th style="padding: 10px 8px;">Delivery Address</th>
              </tr>
            </thead>
            <tbody>
              ${winnerRowsHtml}
            </tbody>
          </table>
        </div>

        <p style="text-align: center; font-size: 12px; color: #64748b; margin-top: 18px;">
          Click "See Winners &amp; Shipping Details in Admin" above to mark parcels as shipped and email winners automatically.
        </p>
      </div>
    `,
  });

  await prisma.examSlot.update({
    where: { id: slot.id },
    data: {
      winnersNotifiedAt: new Date(),
      adminSummarySentAt: new Date(),
    },
  });

  return {
    success: true,
    batchName,
    slotId: slot.id,
    winnersCount: top10.length,
    winnerEmailsSent,
    adminRecipients,
    summaryMailResult,
    adminWinnersUrl,
  };
}

export async function finalizeAllDueClosedBatches() {
  const now = new Date();
  const dueSlots = await prisma.examSlot.findMany({
    where: {
      examEndTime: { lt: now },
      winnersNotifiedAt: null,
      attempts: { some: {} },
    },
    select: { id: true },
  });

  const results = [];
  for (const s of dueSlots) {
    const res = await finalizeBatchAndNotifyWinners(s.id);
    results.push(res);
  }
  return results;
}
