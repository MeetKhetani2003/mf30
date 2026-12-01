import { NextResponse } from "next/server";
import { finalizeAllDueClosedBatches } from "@/lib/batch-winners";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const results = await finalizeAllDueClosedBatches();
    return NextResponse.json({
      success: true,
      finalizedCount: results.length,
      results,
    });
  } catch (err: any) {
    console.error("Finalize batches cron error:", err);
    return NextResponse.json(
      { error: "Failed to finalize due batches: " + err.message },
      { status: 500 }
    );
  }
}
