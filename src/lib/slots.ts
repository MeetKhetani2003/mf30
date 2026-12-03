import prisma from "@/lib/prisma";

export interface MonthlySlotConfig {
  day: number; // 9, 18, or 27
  year: number;
  month: number; // 0-indexed
  label: string;
  batchName: string;
  targetDate: Date;
  examEndDate: Date;
  slotName: string;
  youtubeUrl: string;
  examDurationMin: number;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Calculates the next upcoming 9th, 18th, and 27th dates at 5:00 PM IST (17:00 IST / 11:30 UTC).
 */
export function getUpcomingFixedSlotDates(baseDate = new Date()): MonthlySlotConfig[] {
  const candidateDays = [9, 18, 27];
  const nowIst = new Date(baseDate.getTime() + IST_OFFSET_MS);

  const currentYear = nowIst.getUTCFullYear();
  const currentMonth = nowIst.getUTCMonth(); // 0-indexed in IST

  const foundDates: { day: number; year: number; month: number; date: Date; examEndDate: Date }[] = [];

  for (let m = 0; m <= 2 && foundDates.length < 3; m++) {
    const targetMonth = (currentMonth + m) % 12;
    const targetYear = currentYear + Math.floor((currentMonth + m) / 12);

    for (const day of candidateDays) {
      // 5:00 PM IST = 11:30 UTC
      const slotDate = new Date(Date.UTC(targetYear, targetMonth, day, 11, 30, 0, 0));
      // 1-hour exam entry window (5:00 PM - 6:00 PM IST)
      const examEndDate = new Date(slotDate.getTime() + 60 * 60 * 1000);

      if (examEndDate.getTime() >= baseDate.getTime()) {
        foundDates.push({ day, year: targetYear, month: targetMonth, date: slotDate, examEndDate });
        if (foundDates.length >= 3) break;
      }
    }
  }

  return foundDates.map(({ day, year, month, date, examEndDate }) => {
    const refDate = new Date(Date.UTC(year, month, day));
    const monthShort = refDate.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    const monthLong = refDate.toLocaleString("en-US", { month: "long", timeZone: "UTC" });
    const fullDateStr = `${day}th ${monthShort} ${year}`;
    const batchName = `${monthLong} ${day}, ${year} Batch`;
    return {
      day,
      year,
      month,
      label: `${fullDateStr} • 5:00 PM IST`,
      batchName,
      targetDate: date,
      examEndDate,
      slotName: `Mission 3F Road Safety Exam — ${fullDateStr} (5:00 PM Batch)`,
      youtubeUrl: "https://www.youtube.com/embed/-OU_22VLVrU",
      examDurationMin: 20,
    };
  });
}

/**
 * Ensures the upcoming 9th, 18th, and 27th exam slots at 5:00 PM IST exist in the database.
 */
export async function ensureFixedMonthlySlotsExist() {
  const upcomingConfigs = getUpcomingFixedSlotDates();
  const dbSlots = [];

  for (const config of upcomingConfigs) {
    const slotId = `slot-batch-${config.year}-${String(config.month + 1).padStart(2, "0")}-${String(config.day).padStart(2, "0")}`;

    // Exam opens at 5:00 PM IST; window stays active until 6:00 PM IST (20-min test timer once entered)
    const examStart = config.targetDate;
    const examEnd = config.examEndDate;
    const videoStart = new Date(examStart.getTime() - 15 * 60 * 1000);
    const videoEnd = examStart;

    const existing = await prisma.examSlot.findUnique({
      where: { id: slotId },
    });

    const slot = existing
      ? await prisma.examSlot.update({
          where: { id: slotId },
          data: {
            slotName: config.slotName,
            batchName: config.batchName,
            youtubeUrl: config.youtubeUrl,
            examStartTime: examStart,
            examEndTime: examEnd,
            videoStartTime: videoStart,
            videoEndTime: videoEnd,
            examDurationMin: config.examDurationMin,
            isActive: true,
          },
        })
      : await prisma.examSlot.create({
          data: {
            id: slotId,
            slotName: config.slotName,
            batchName: config.batchName,
            youtubeUrl: config.youtubeUrl,
            videoStartTime: videoStart,
            videoEndTime: videoEnd,
            examStartTime: examStart,
            examEndTime: examEnd,
            examDurationMin: config.examDurationMin,
            isActive: true,
          },
        });

    dbSlots.push(slot);
  }

  return dbSlots;
}
