import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const volunteers = await prisma.volunteer.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, volunteers });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to fetch volunteers: " + err.message },
      { status: 500 }
    );
  }
}
