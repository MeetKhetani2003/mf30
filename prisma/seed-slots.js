const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  const nowUtc = new Date();
  const nowIst = new Date(nowUtc.getTime() + IST_OFFSET_MS);
  const currentYear = nowIst.getUTCFullYear();
  const currentMonth = nowIst.getUTCMonth();
  const candidateDays = [9, 18, 27];

  const foundDates = [];
  for (let m = 0; m <= 2 && foundDates.length < 3; m++) {
    const targetMonth = (currentMonth + m) % 12;
    const targetYear = currentYear + Math.floor((currentMonth + m) / 12);

    for (const day of candidateDays) {
      // 5:00 PM IST = 11:30 UTC
      const examStartUtc = new Date(Date.UTC(targetYear, targetMonth, day, 11, 30, 0, 0));
      const windowEndUtc = new Date(examStartUtc.getTime() + 60 * 60 * 1000);
      if (windowEndUtc.getTime() >= nowUtc.getTime()) {
        foundDates.push({ day, targetYear, targetMonth, examStartUtc, windowEndUtc });
        if (foundDates.length >= 3) break;
      }
    }
  }

  for (const { day, targetYear, targetMonth, examStartUtc, windowEndUtc } of foundDates) {
    const monthLong = new Date(Date.UTC(targetYear, targetMonth, day)).toLocaleString("en-US", { month: "long", timeZone: "UTC" });
    const monthShort = new Date(Date.UTC(targetYear, targetMonth, day)).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    const fullDateStr = `${day}th ${monthShort} ${targetYear}`;
    const batchName = `${monthLong} ${day}, ${targetYear} Batch`;
    const slotId = `slot-batch-${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const videoStart = new Date(examStartUtc.getTime() - 15 * 60 * 1000);
    const videoEnd = examStartUtc;

    const slot = await prisma.examSlot.upsert({
      where: { id: slotId },
      update: {
        slotName: `Mission 3F Road Safety Exam — ${fullDateStr} (5:00 PM Batch)`,
        batchName,
        youtubeUrl: "https://www.youtube.com/embed/-OU_22VLVrU",
        examStartTime: examStartUtc,
        examEndTime: windowEndUtc,
        videoStartTime: videoStart,
        videoEndTime: videoEnd,
        examDurationMin: 20,
        isActive: true,
      },
      create: {
        id: slotId,
        slotName: `Mission 3F Road Safety Exam — ${fullDateStr} (5:00 PM Batch)`,
        batchName,
        youtubeUrl: "https://www.youtube.com/embed/-OU_22VLVrU",
        videoStartTime: videoStart,
        videoEndTime: videoEnd,
        examStartTime: examStartUtc,
        examEndTime: windowEndUtc,
        examDurationMin: 20,
        isActive: true,
      },
    });

    console.log(`Upserted slot: ${slot.id} -> ${slot.batchName} (${examStartUtc.toISOString()})`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
