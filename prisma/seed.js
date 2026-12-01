const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const ROAD_SAFETY_30_MCQS = [
  {
    orderIndex: 1,
    questionText: "At an uncontrolled 4-way intersection (with no stop signs or traffic lights), two vehicles arrive at the exact same moment. Who goes first?",
    optionA: "The larger or heavier vehicle always goes first",
    optionB: "The vehicle on the right has the right-of-way (yield to traffic on your right)",
    optionC: "The vehicle on the left always goes first",
    optionD: "Whoever honks their horn first",
    correctOption: "B",
    category: "Intersection Right-of-Way",
    explanation: "At uncontrolled intersections when vehicles arrive simultaneously, the universal rule is to yield to the vehicle on your right."
  },
  {
    orderIndex: 2,
    questionText: "At a 4-way all-way STOP intersection, Vehicle A arrives and stops cleanly before Vehicle B arrives. Who has the right-of-way to proceed first?",
    optionA: "Vehicle B if it is going straight",
    optionB: "Vehicle A, because the first vehicle to arrive and come to a complete stop goes first",
    optionC: "Both proceed together at low speed",
    optionD: "The vehicle turning left goes first",
    correctOption: "B",
    category: "4-Way Stop Priority",
    explanation: "At all-way stop signs, the first driver to reach a complete stop at the stop line proceeds first."
  },
  {
    orderIndex: 3,
    questionText: "You are turning LEFT at a green traffic light (non-protected green, without a dedicated green arrow), while an oncoming car is going STRAIGHT through the intersection. Who goes first?",
    optionA: "The left-turning vehicle goes first if it signaled early",
    optionB: "The oncoming vehicle going straight has the right-of-way; you must yield",
    optionC: "Both enter the intersection simultaneously and race across",
    optionD: "The car closer to the center median always goes first",
    correctOption: "B",
    category: "Turning & Oncoming Priority",
    explanation: "Vehicles making a left turn on a solid green light must yield to all oncoming traffic traveling straight or turning right."
  },
  {
    orderIndex: 4,
    questionText: "At a T-junction (3-way intersection where one road ends), who holds the primary right-of-way?",
    optionA: "Traffic on the terminating side road",
    optionB: "Traffic already traveling straight on the continuing through-road",
    optionC: "Any vehicle turning onto the side road",
    optionD: "Two-wheelers entering from the dead-end street",
    correctOption: "B",
    category: "T-Junction Rules",
    explanation: "Drivers on the terminating road must stop and yield to through-traffic traveling along the continuous main road."
  },
  {
    orderIndex: 5,
    questionText: "When entering a roundabout (traffic circle), who has the right-of-way?",
    optionA: "Vehicles approaching and entering the roundabout",
    optionB: "Vehicles already circulating inside the roundabout",
    optionC: "Only commercial trucks inside the circle",
    optionD: "Whoever accelerates fastest into the lane",
    correctOption: "B",
    category: "Roundabout Rules",
    explanation: "Entering drivers must yield to vehicles already circulating within the roundabout before merging."
  },
  {
    orderIndex: 6,
    questionText: "At a 4-way stop, two vehicles face opposite directions and arrive at the same time. Car A is going STRAIGHT, and Car B is turning LEFT across Car A's path. Who goes first?",
    optionA: "Car B turning left goes first",
    optionB: "Car A going straight goes first",
    optionC: "Whoever flashes headlights first",
    optionD: "Both turn at the same time",
    correctOption: "B",
    category: "4-Way Stop Priority",
    explanation: "When opposite vehicles arrive at a 4-way stop simultaneously, the vehicle continuing straight (or turning right) goes before a vehicle turning left across traffic."
  },
  {
    orderIndex: 7,
    questionText: "When a pedestrian has stepped onto a marked crosswalk (zebra crossing) at an intersection where you want to turn, who goes first?",
    optionA: "The turning vehicle goes first before the pedestrian reaches the middle",
    optionB: "The pedestrian has the absolute right-of-way; wait until they safely clear your lane",
    optionC: "Cars go first unless a traffic officer is present",
    optionD: "Honk to warn the pedestrian to stop so you can turn",
    correctOption: "B",
    category: "Pedestrian Crosswalk Priority",
    explanation: "Drivers turning or approaching a marked pedestrian crosswalk must stop and yield right-of-way to pedestrians crossing the roadway."
  },
  {
    orderIndex: 8,
    questionText: "You hear sirens and see flashing lights of an ambulance or fire truck approaching from behind while you are waiting at an intersection. What must you do?",
    optionA: "Speed through the red light to get out of the way",
    optionB: "Safely pull over to the side and stop until the emergency vehicle passes (never block the intersection)",
    optionC: "Continue driving at normal speed in front of it",
    optionD: "Stop immediately in the middle of the lane and lock doors",
    correctOption: "B",
    category: "Emergency Vehicle Priority",
    explanation: "Emergency vehicles with active sirens and flashing lights always have top priority; pull safely to the side without entering a red-light intersection hazardously."
  },
  {
    orderIndex: 9,
    questionText: "At a flashing RED traffic signal at a busy intersection, what is the legal rule?",
    optionA: "Slow down slightly and roll through if clear",
    optionB: "Come to a complete stop at the stop line, yield to cross traffic and pedestrians, and proceed only when safe",
    optionC: "Accelerate before it turns solid red",
    optionD: "Flashing red means the signal is broken and you have priority",
    correctOption: "B",
    category: "Traffic Signals & Signs",
    explanation: "A flashing red signal carries the exact same legal obligation as a Stop sign: full stop required before yielding and proceeding."
  },
  {
    orderIndex: 10,
    questionText: "What does a flashing YELLOW (amber) traffic signal mean when approaching an intersection?",
    optionA: "Come to a mandatory full stop for 10 seconds",
    optionB: "Proceed with heightened caution and watch closely for cross-traffic and pedestrians",
    optionC: "Speed up to clear the junction quickly",
    optionD: "Only left turns are permitted",
    correctOption: "B",
    category: "Traffic Signals & Signs",
    explanation: "A flashing yellow signal warns drivers to slow down, check both ways carefully, and proceed through the intersection with caution."
  },
  {
    orderIndex: 11,
    questionText: "What does a downward-pointing red-and-white triangular YIELD (Give Way) sign require you to do?",
    optionA: "Always slam the brakes even if the road is completely empty",
    optionB: "Slow down, check cross traffic, and stop if necessary to let vehicles and pedestrians on the main road go first",
    optionC: "Merge without checking mirrors",
    optionD: "Maintain highway speed while merging",
    correctOption: "B",
    category: "Traffic Signals & Signs",
    explanation: "A Yield sign means you do not have priority and must slow down or stop to let cross-traffic or pedestrians pass safely first."
  },
  {
    orderIndex: 12,
    questionText: "When exiting a private driveway, parking lot, or alley onto a public road, who goes first?",
    optionA: "The car leaving the driveway so it doesn't wait",
    optionB: "Both pedestrians on the sidewalk and all vehicles on the public road go first",
    optionC: "Only buses on the road have priority over driveways",
    optionD: "Whoever signals first has priority",
    correctOption: "B",
    category: "Intersection Right-of-Way",
    explanation: "Drivers entering a roadway from a driveway or alley must stop before the sidewalk and yield to both pedestrians and all road traffic."
  },
  {
    orderIndex: 13,
    questionText: "If a green traffic light turns green for you, but cars from the previous phase are still stuck inside the middle of the intersection, what should you do?",
    optionA: "Drive forward immediately because you have a green light",
    optionB: "Wait and let the vehicles already inside the intersection clear safely before moving",
    optionC: "Honk continuously and edge into the box",
    optionD: "Swerve around them on the shoulder",
    correctOption: "B",
    category: "Intersection Right-of-Way",
    explanation: "A green light permits entry only when the intersection is clear; vehicles trapped inside must be allowed to exit safely."
  },
  {
    orderIndex: 14,
    questionText: "A school bus stops with its red lights flashing and STOP arm extended on a two-lane undivided road. Who is allowed to move?",
    optionA: "Oncoming vehicles in the opposite lane may keep driving",
    optionB: "All traffic from both directions must stop and wait until the flashing red lights turn off and the bus moves",
    optionC: "Motorcycles can filter slowly past the bus",
    optionD: "Only vehicles behind the bus must stop",
    correctOption: "B",
    category: "School Zone & Bus Safety",
    explanation: "When a school bus stops with red lights flashing on an undivided road, traffic in both directions must stop to protect children crossing."
  },
  {
    orderIndex: 15,
    questionText: "What should you do if traffic ahead is backed up and your lane beyond the intersection has no room for your vehicle?",
    optionA: "Pull into the intersection anyway so nobody takes your spot",
    optionB: "Wait behind the stop line before the intersection until there is space on the other side ('Don't Block the Box')",
    optionC: "Stop directly on the pedestrian zebra crossing",
    optionD: "Use the oncoming lane to pass",
    correctOption: "B",
    category: "Intersection Right-of-Way",
    explanation: "Entering an intersection without room to clear it blocks cross traffic and emergency vehicles when the light changes."
  },
  {
    orderIndex: 16,
    questionText: "When two drivers approach a narrow single-lane mountain incline or steep hill from opposite directions, who generally has priority?",
    optionA: "The vehicle heading downhill always goes first",
    optionB: "The vehicle climbing uphill has priority; the downhill driver should pull safely aside to yield when possible",
    optionC: "Whichever vehicle is painted brighter",
    optionD: "Both reverse back to the bottom",
    correctOption: "B",
    category: "Special Priority Scenarios",
    explanation: "Starting again on a steep uphill grade is much harder and riskier for rolling back, so downhill drivers yield to uphill traffic."
  },
  {
    orderIndex: 17,
    questionText: "You are riding a motorcycle or driving a car and turning across a marked bicycle lane. Who has the right-of-way?",
    optionA: "The turning car goes before any cyclist",
    optionB: "Cyclists riding straight in the bike lane go first; you must check your blind spot and yield before turning",
    optionC: "Cyclists must always stop for turning cars",
    optionD: "Two-wheelers never share intersections with bicycles",
    correctOption: "B",
    category: "Turning & Oncoming Priority",
    explanation: "Motorists crossing a cycle lane must shoulder-check their blind spot and yield to cyclists proceeding straight."
  },
  {
    orderIndex: 18,
    questionText: "Traffic lights at a busy intersection are completely out of power (dark/blacked out). How must drivers treat the junction?",
    optionA: "Treat it as a free-for-all green light",
    optionB: "Treat the dark intersection as an all-way 4-Way STOP: come to a full stop and follow yield-to-the-right / arrival order",
    optionC: "Keep driving at 60 km/h without slowing",
    optionD: "Only main-road cars stop; side streets keep going",
    correctOption: "B",
    category: "Traffic Signals & Signs",
    explanation: "When signals lose power, all approaches must treat the intersection as an all-way stop and proceed carefully in turn."
  },
  {
    orderIndex: 19,
    questionText: "At an intersection, a Traffic Police Officer is directing vehicles to STOP, even though the electronic signal light shows GREEN. Whom must you obey?",
    optionA: "Obey the green electronic light and ignore the officer",
    optionB: "Always obey the Traffic Police Officer's hand signals over traffic lights or road signs",
    optionC: "Flash your lights to ask why",
    optionD: "Proceed slowly if other cars move",
    correctOption: "B",
    category: "Traffic Signals & Signs",
    explanation: "Instructions from an authorized traffic police officer always override automated signals and static traffic signs."
  },
  {
    orderIndex: 20,
    questionText: "Before making a lane change or merge onto a highway from an acceleration ramp, who has the right-of-way?",
    optionA: "The merging vehicle entering the highway",
    optionB: "Vehicles already driving in the main highway lane",
    optionC: "Whoever has their turn indicator on longer",
    optionD: "Slowest vehicle in the right lane",
    correctOption: "B",
    category: "Special Priority Scenarios",
    explanation: "Traffic already established on the highway holds priority; merging drivers must match speed, signal, check blind spots, and yield."
  },
  {
    orderIndex: 21,
    questionText: "Why do 95% of drivers make errors in 'Right-of-Way' scenarios at intersections?",
    optionA: "Because traffic laws allow whoever drives faster to go first",
    optionB: "Because drivers assume right-of-way is a 'right to take' instead of a rule about who must YIELD to prevent collisions",
    optionC: "Because traffic signs are optional",
    optionD: "Because mirrors are only meant for parking",
    correctOption: "B",
    category: "Intersection Right-of-Way",
    explanation: "Right-of-way laws tell drivers who must yield—even if you technically have priority, defensive driving requires never forcing your way into a crash."
  },
  {
    orderIndex: 22,
    questionText: "When making a right turn on a red light (where legally permitted after a full stop), who goes first?",
    optionA: "The right-turning driver goes immediately without stopping",
    optionB: "You must first come to a complete stop, then yield to all pedestrians and oncoming green-light traffic before turning",
    optionC: "Only stop if a camera is visible",
    optionD: "Turn from the center lane without waiting",
    correctOption: "B",
    category: "Turning & Oncoming Priority",
    explanation: "Where right-turn-on-red is allowed, drivers must make a full stop and yield to pedestrians and cross-traffic with a green signal."
  },
  {
    orderIndex: 23,
    questionText: "If two vehicles at a 4-way stop arrive at the exact same moment—one is going STRAIGHT and one to its LEFT wants to turn—who goes first?",
    optionA: "The vehicle on the left always goes first",
    optionB: "The vehicle on the right goes first (yield to the driver on your right)",
    optionC: "Whoever drives a newer vehicle",
    optionD: "The vehicle turning left goes first",
    correctOption: "B",
    category: "4-Way Stop Priority",
    explanation: "In a tie at a 4-way stop, the driver on the left yields to the driver on the right."
  },
  {
    orderIndex: 24,
    questionText: "What does a solid white STOP line painted across your lane before an intersection or crosswalk indicate?",
    optionA: "A decorative lane marker only",
    optionB: "Where your vehicle must come to a complete stop so you do not intrude into the pedestrian crosswalk or intersection",
    optionC: "Where pedestrians must wait inside the road",
    optionD: "An optional parking zone",
    correctOption: "B",
    category: "Pedestrian Crosswalk Priority",
    explanation: "Stopping behind the painted stop line keeps the pedestrian crosswalk clear and maintains safe intersection sightlines."
  },
  {
    orderIndex: 25,
    questionText: "Under Mission-3F (Full • Face • Facts), why is an ISI-certified (IS 4151) FULL-FACE helmet critical for riders navigating busy intersections?",
    optionA: "Because open-face half helmets are heavier",
    optionB: "Over 34% of motorcycle crash impacts strike the chin and facial area, which only a full-face helmet shields",
    optionC: "So riders don't need to use turn signals",
    optionD: "Because helmets replace brake lights",
    correctOption: "B",
    category: "Mission-3F Safety Facts",
    explanation: "Mission-3F highlights Full-head and Face protection: over one-third of crash impact forces strike the chin and jaw."
  },
  {
    orderIndex: 26,
    questionText: "When fastening your helmet chin-strap before riding into traffic, what is the correct tightness rule?",
    optionA: "Leave it unbuckled for airflow",
    optionB: "Fasten it snugly so only one to two fingers fit between your chin and the strap",
    optionC: "Wear the helmet tilted back on your crown",
    optionD: "Keep four fingers of slack under the strap",
    correctOption: "B",
    category: "Mission-3F Safety Facts",
    explanation: "A two-finger snug chin-strap prevents the helmet from detaching during an intersection impact."
  },
  {
    orderIndex: 27,
    questionText: "If you double your speed from 30 km/h to 60 km/h while approaching an intersection, what happens to your braking distance?",
    optionA: "It stays the same",
    optionB: "It doubles (2x)",
    optionC: "It quadruples (4x) because kinetic energy scales with the square of speed",
    optionD: "It increases by only 10%",
    correctOption: "C",
    category: "Mission-3F Safety Facts",
    explanation: "Braking distance increases with the square of velocity (v²), meaning doubling speed requires four times the stopping distance."
  },
  {
    orderIndex: 28,
    questionText: "Why does checking a mobile phone for just 3 seconds at 60 km/h create extreme danger at intersections?",
    optionA: "It dims dashboard lights",
    optionB: "Your vehicle travels roughly 50 meters completely blind without noticing pedestrians or red lights",
    optionC: "Bluetooth headsets make reaction time twice as fast",
    optionD: "It only matters on expressways, not city intersections",
    correctOption: "B",
    category: "Mission-3F Safety Facts",
    explanation: "At 60 km/h (16.6 m/s), a 3-second distraction equals traveling ~50 meters blind—straight across a city intersection."
  },
  {
    orderIndex: 29,
    questionText: "You are waiting to turn onto a multi-lane road. A friendly driver in the nearest lane waves you across, but you cannot see the second lane clearly. What should you do?",
    optionA: "Accelerate across all lanes blindly because the first driver waved",
    optionB: "Do not cross until you can personally see that every lane—including oncoming or passing two-wheelers—is completely clear",
    optionC: "Honk and force cars in the second lane to brake",
    optionD: "Close your eyes and trust the wave",
    correctOption: "B",
    category: "Intersection Right-of-Way",
    explanation: "The 'wave of death' occurs when one driver waves you through while another vehicle speeds unseen in the adjacent lane—always verify every lane yourself."
  },
  {
    orderIndex: 30,
    questionText: "What does the '3F' in Mission-3F stand for in Mahal Welfare Society's Road Safety Campaign?",
    optionA: "Fast • Furious • Fuel",
    optionB: "Full • Face • Facts — Full Helmet Coverage, Face & Chin Protection, and Real Road Safety Facts",
    optionC: "Four • Five • First",
    optionD: "Free • Fleet • Fine",
    correctOption: "B",
    category: "Mission-3F Safety Facts",
    explanation: "Mission-3F stands for Full • Face • Facts: promoting full-coverage ISI helmets, facial/chin protection, and factual road safety discipline."
  }
];

async function main() {
  console.log("🚀 Starting database seeding for Mahal Welfare Services 3F Platform...");

  // 1. Seed Super Admin
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin3F@2026";
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const admin = await prisma.admin.upsert({
    where: { email: process.env.ADMIN_EMAIL || "admin@mahalwelfare.org" },
    update: { passwordHash },
    create: {
      name: "Super Admin (Mahal Welfare Services)",
      email: process.env.ADMIN_EMAIL || "admin@mahalwelfare.org",
      passwordHash,
    },
  });
  console.log(`✅ Super Admin created: ${admin.email}`);

  // 2. Seed Default Community Entry (used for open registration without school requirement)
  const defaultCommunity = await prisma.schoolCoordinator.upsert({
    where: { schoolCode: "M3F-OPEN-01" },
    update: {
      schoolName: "Mission 3F Open Community",
      teacherName: "Mahal Welfare Coordinator",
      phone: "9876543210",
      email: "contact@mahalwelfare.org",
    },
    create: {
      schoolName: "Mission 3F Open Community",
      schoolCode: "M3F-OPEN-01",
      teacherName: "Mahal Welfare Coordinator",
      phone: "9876543210",
      email: "contact@mahalwelfare.org",
    },
  });
  console.log(`✅ Default community record ready: ${defaultCommunity.schoolCode}`);

  // 3. Seed Upcoming Fixed Monthly Exam Batches (9th, 18th, 27th at 5:00 PM IST)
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
      const examWindowEndUtc = new Date(examStartUtc.getTime() + 60 * 60 * 1000);
      if (examWindowEndUtc.getTime() >= nowUtc.getTime()) {
        foundDates.push({ day, targetYear, targetMonth, examStartUtc, examWindowEndUtc });
        if (foundDates.length >= 3) break;
      }
    }
  }

  const videoUrl = "https://www.youtube.com/embed/-OU_22VLVrU";

  for (const item of foundDates) {
    const { day, targetYear, targetMonth, examStartUtc, examWindowEndUtc } = item;
    const monthLong = new Date(Date.UTC(targetYear, targetMonth, day)).toLocaleString("en-US", { month: "long", timeZone: "UTC" });
    const monthShort = new Date(Date.UTC(targetYear, targetMonth, day)).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    const batchName = `${monthLong} ${day}, ${targetYear} Batch`;
    const slotName = `Mission 3F Road Safety Exam — ${day}th ${monthShort} ${targetYear} (5:00 PM Batch)`;
    const slotId = `slot-batch-${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const slot = await prisma.examSlot.upsert({
      where: { id: slotId },
      update: {
        slotName,
        batchName,
        youtubeUrl: videoUrl,
        videoStartTime: new Date(examStartUtc.getTime() - 15 * 60 * 1000),
        videoEndTime: examStartUtc,
        examStartTime: examStartUtc,
        examEndTime: examWindowEndUtc,
        examDurationMin: 20,
        isActive: true,
      },
      create: {
        id: slotId,
        slotName,
        batchName,
        youtubeUrl: videoUrl,
        videoStartTime: new Date(examStartUtc.getTime() - 15 * 60 * 1000),
        videoEndTime: examStartUtc,
        examStartTime: examStartUtc,
        examEndTime: examWindowEndUtc,
        examDurationMin: 20,
        isActive: true,
      },
    });
    console.log(`✅ Upserted batch: ${slot.batchName} (${slot.id}) -> Video -OU_22VLVrU`);
  }

  // 4. Sync 30 Video-Aligned Exam Questions cleanly
  const answerCount = await prisma.studentAnswer.count();
  if (answerCount === 0) {
    await prisma.question.deleteMany({});
  } else {
    // Preserve historical answer foreign keys by marking legacy questions inactive
    await prisma.question.updateMany({ data: { isActive: false } });
  }

  let questionsCount = 0;
  for (const q of ROAD_SAFETY_30_MCQS) {
    const existing = await prisma.question.findFirst({
      where: { questionText: q.questionText },
    });
    if (existing) {
      await prisma.question.update({
        where: { id: existing.id },
        data: { ...q, isActive: true },
      });
    } else {
      await prisma.question.create({
        data: { ...q, isActive: true },
      });
      questionsCount++;
    }
  }
  console.log(`✅ Synced 30 Right-of-Way & 3F Road Safety MCQs (${questionsCount} newly created)`);
  console.log("🏁 MongoDB database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
