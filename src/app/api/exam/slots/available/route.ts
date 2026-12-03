import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ensureFixedMonthlySlotsExist, getUpcomingFixedSlotDates } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // 1. Ensure the fixed 9th, 18th, 27th slots at 5:00 PM IST exist in DB
    const slots = await ensureFixedMonthlySlotsExist();

    // 2. Format slot details with participant counts
    const formattedSlots = await Promise.all(
      slots.map(async (slot) => {
        const studentCount = await prisma.student.count({
          where: { slotId: slot.id },
        });

        const examDate = new Date(slot.examStartTime);
        const istDate = new Date(examDate.getTime() + 5.5 * 60 * 60 * 1000);
        const day = istDate.getUTCDate();
        const month = istDate.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
        const year = istDate.getUTCFullYear();

        const now = new Date();
        return {
          id: slot.id,
          day,
          dateLabel: `${day}th ${month} ${year}`,
          timeLabel: "5:00 PM IST",
          durationMin: slot.examDurationMin,
          slotName: slot.slotName,
          batchName: slot.batchName || slot.slotName,
          studentCount,
          examStartTime: slot.examStartTime,
          examEndTime: slot.examEndTime,
          isLocked: now < new Date(slot.examStartTime),
          isClosed: now > new Date(slot.examEndTime),
        };
      })
    );

    return NextResponse.json({
      success: true,
      slots: formattedSlots,
    });
  } catch (err: any) {
    console.error("Fetch available slots error (falling back to calculated schedule):", err);
    const fallbackConfigs = getUpcomingFixedSlotDates();
    const now = new Date();
    const fallbackSlots = fallbackConfigs.map((config) => {
      const slotId = `slot-batch-${config.year}-${String(config.month + 1).padStart(2, "0")}-${String(config.day).padStart(2, "0")}`;
      const monthShort = new Date(Date.UTC(config.year, config.month, config.day)).toLocaleString("en-US", {
        month: "short",
        timeZone: "UTC",
      });
      return {
        id: slotId,
        day: config.day,
        dateLabel: `${config.day}th ${monthShort} ${config.year}`,
        timeLabel: "5:00 PM IST",
        durationMin: config.examDurationMin,
        slotName: config.slotName,
        batchName: config.batchName,
        studentCount: 0,
        examStartTime: config.targetDate.toISOString(),
        examEndTime: config.examEndDate.toISOString(),
        isLocked: now < config.targetDate,
        isClosed: now > config.examEndDate,
      };
    });

    return NextResponse.json({
      success: true,
      slots: fallbackSlots,
      fallback: true,
    });
  }
}
