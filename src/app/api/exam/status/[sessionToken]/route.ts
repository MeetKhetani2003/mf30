import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateSignedPlaybackToken, computeSha256, decryptVideoUrl } from "@/lib/video-crypto";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { sessionToken: string } }
) {
  try {
    const { sessionToken } = params;
    const { searchParams } = new URL(req.url);
    const withQuestions = searchParams.get("withQuestions") === "true";

    const student = await prisma.student.findUnique({
      where: { sessionToken },
      include: {
        school: true,
        slot: true,
        attempts: {
          orderBy: { submittedAt: "desc" },
          take: 1,
        },
      },
    });

    if (!student) {
      return NextResponse.json(
        { error: "Student session token not found or invalid." },
        { status: 404 }
      );
    }

    // Secure Video Token Generation (Raw URL is never sent to student browser)
    const activeSlot = student.slot || {
      id: "default-slot",
      slotName: "3F Standard Safety Slot",
      batchName: "Monthly 5:00 PM Batch",
      youtubeUrl: "https://www.youtube.com/embed/-OU_22VLVrU",
      videoStartTime: new Date(Date.now() - 15 * 60 * 1000),
      videoEndTime: new Date(),
      examStartTime: new Date(),
      examEndTime: new Date(Date.now() + 60 * 60 * 1000),
      examDurationMin: 20,
    };

    const nowMs = Date.now();
    const startMs = new Date(activeSlot.examStartTime).getTime();
    const endMs = new Date(activeSlot.examEndTime).getTime();
    const isSlotLocked = nowMs < startMs;
    const isSlotClosed = nowMs > endMs;
    const isExamOpen = !isSlotLocked && !isSlotClosed;

    let questions: any[] = [];
    if (withQuestions && isExamOpen && student.attempts.length === 0) {
      // Fetch active exam paper questions in configured order
      const rawQuestions = await prisma.question.findMany({
        where: { isActive: true },
        orderBy: [{ orderIndex: "asc" }, { id: "asc" }],
      });

      // Strip correctOption for security
      questions = rawQuestions.map((q) => ({
        id: q.id,
        questionText: q.questionText,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        category: q.category,
      }));
    }

    const rawDecryptedUrl = decryptVideoUrl(activeSlot.youtubeUrl) || "https://www.youtube.com/embed/-OU_22VLVrU";
    const shaFingerprint = computeSha256(rawDecryptedUrl).substring(0, 16);
    const videoPlaybackToken = generateSignedPlaybackToken(student.sessionToken, activeSlot.id, student.name);

    return NextResponse.json({
      id: student.id,
      name: student.name,
      phone: student.phone,
      address: student.address,
      email: student.email,
      standard: student.standard,
      section: student.section,
      ridingExperience: student.ridingExperience,
      candidateCode: student.candidateCode || `M3F-${student.sessionToken.slice(0, 6).toUpperCase()}`,
      sessionToken: student.sessionToken,
      school: {
        id: student.school.id,
        schoolName: student.school.schoolName,
        schoolCode: student.school.schoolCode,
        teacherName: student.school.teacherName,
      },
      slot: {
        id: activeSlot.id,
        slotName: activeSlot.slotName,
        batchName: (activeSlot as any).batchName || activeSlot.slotName,
        // Shielded: raw URL is omitted from client JSON response
        videoStartTime: activeSlot.videoStartTime instanceof Date ? activeSlot.videoStartTime.toISOString() : activeSlot.videoStartTime,
        videoEndTime: activeSlot.videoEndTime instanceof Date ? activeSlot.videoEndTime.toISOString() : activeSlot.videoEndTime,
        examStartTime: activeSlot.examStartTime instanceof Date ? activeSlot.examStartTime.toISOString() : activeSlot.examStartTime,
        examEndTime: activeSlot.examEndTime instanceof Date ? activeSlot.examEndTime.toISOString() : activeSlot.examEndTime,
        examDurationMin: activeSlot.examDurationMin,
        isDrmProtected: true,
        sha256Fingerprint: shaFingerprint,
      },
      slotLocked: isSlotLocked,
      slotClosed: isSlotClosed,
      isExamOpen,
      serverTime: new Date().toISOString(),
      videoPlaybackToken,
      attempt: student.attempts.length > 0 ? student.attempts[0] : null,
      questions: withQuestions ? questions : undefined,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to fetch student status: " + err.message },
      { status: 500 }
    );
  }
}
