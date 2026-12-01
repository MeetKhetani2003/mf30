import { NextRequest, NextResponse } from "next/server";
import { finalizeBatchAndNotifyWinners } from "@/lib/batch-winners";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { slotId, forceResend } = await req.json();

    if (!slotId) {
      return NextResponse.json(
        { error: "slotId is required to finalize a batch." },
        { status: 400 }
      );
    }

    const result = await finalizeBatchAndNotifyWinners(slotId, {
      forceResend: Boolean(forceResend),
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Unable to finalize batch." },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Batch finalize error:", err);
    return NextResponse.json(
      { error: "Failed to finalize batch: " + err.message },
      { status: 500 }
    );
  }
}
