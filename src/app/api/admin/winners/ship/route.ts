import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { attemptId, courierName, trackingNumber, notes } = await req.json();

    if (!attemptId) {
      return NextResponse.json(
        { error: "attemptId is required." },
        { status: 400 }
      );
    }

    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        student: true,
        slot: true,
      },
    });

    if (!attempt) {
      return NextResponse.json(
        { error: "Winner attempt record not found." },
        { status: 404 }
      );
    }

    const student = attempt.student;
    const batchName = attempt.slot.batchName || attempt.slot.slotName;
    const now = new Date();
    const cleanCourier = (courierName || "Official Courier Partner").trim();
    const cleanTracking = (trackingNumber || "").trim();

    const updated = await prisma.examAttempt.update({
      where: { id: attemptId },
      data: {
        prizeStatus: "SHIPPED",
        courierName: cleanCourier,
        trackingNumber: cleanTracking || null,
        shippedAt: attempt.shippedAt || now,
        dispatchNotifiedAt: now,
      },
    });

    let mailResult: any = { skipped: true, reason: "No candidate email on file." };

    if (student.email) {
      const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://mission3f.org").replace(/\/$/, "");
      const trackingBlockText = cleanTracking
        ? `Courier Partner: ${cleanCourier}\nTracking Number: ${cleanTracking}\n`
        : `Courier Partner: ${cleanCourier}\n`;

      mailResult = await sendEmail({
        to: student.email,
        subject: `📦 Your Mission 3F Prize Parcel Has Been Shipped! — ${batchName}`,
        text: `Dear ${student.name},\n\nGreat news! Your Mission 3F Top 10 Winner prize parcel (Official ISI Certified Road Safety Helmet) for ${batchName} has been shipped from Mahal Welfare Society!\n\n${trackingBlockText}Delivery Address: ${student.address}\nContact Number: ${student.phone}\n${notes ? `Note: ${notes}\n` : ""}\nPlease keep your phone reachable for the courier delivery executive.\n\nThank you for championing Road Safety (Full • Face • Facts)!\nMahal Welfare Society — ${appUrl}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #fed7aa; border-radius: 16px; background-color: #fffaf5;">
            <div style="text-align: center; margin-bottom: 20px;">
              <div style="font-size: 40px; margin-bottom: 6px;">📦</div>
              <h2 style="color: #16a34a; margin: 0; font-size: 24px;">Your Prize Parcel Has Been Shipped!</h2>
              <p style="color: #64748b; font-size: 13px; margin: 4px 0 0;">${batchName} &bull; Mahal Welfare Society</p>
            </div>

            <div style="background: white; border-radius: 12px; padding: 22px; border: 1px solid #f1f5f9;">
              <p style="font-size: 15px; color: #1e293b; margin: 0 0 12px;">Dear <strong>${student.name}</strong>,</p>
              <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 18px;">
                Your <strong>Official Mission 3F ISI Certified Road Safety Helmet</strong> prize parcel from <strong>${batchName}</strong> has been dispatched from our side!
              </p>

              <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 12px; padding: 16px; margin-bottom: 18px;">
                <p style="margin: 0 0 8px; font-size: 13px; font-weight: bold; color: #166534;">🚚 Shipment Details</p>
                <p style="margin: 0 0 4px; font-size: 13px; color: #1e293b;"><strong>Status:</strong> Shipped ✓</p>
                <p style="margin: 0 0 4px; font-size: 13px; color: #1e293b;"><strong>Courier Service:</strong> ${cleanCourier}</p>
                ${
                  cleanTracking
                    ? `<p style="margin: 0 0 4px; font-size: 13px; color: #1e293b;"><strong>Tracking ID:</strong> <span style="font-family: monospace; background: #ffffff; padding: 2px 6px; border-radius: 4px; border: 1px solid #cbd5e1;">${cleanTracking}</span></p>`
                    : ""
                }
                ${
                  notes
                    ? `<p style="margin: 6px 0 0; font-size: 12px; color: #475569;"><strong>Note:</strong> ${notes}</p>`
                    : ""
                }
              </div>

              <div style="background: #f8fafc; border-radius: 10px; padding: 14px; border: 1px solid #e2e8f0; margin-bottom: 16px;">
                <span style="font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: bold;">Delivery Address:</span>
                <p style="margin: 4px 0 0; font-size: 13px; color: #1e293b; font-weight: 600;">${student.address}</p>
                <p style="margin: 4px 0 0; font-size: 12px; color: #64748b;">Phone: ${student.phone}</p>
              </div>

              <p style="font-size: 13px; color: #475569; line-height: 1.5; margin: 0;">
                Please keep your mobile phone reachable for courier delivery coordination. Stay safe and wear a full-face ISI helmet on every ride!
              </p>
            </div>

            <div style="text-align: center; font-size: 12px; color: #94a3b8; margin-top: 16px;">
              Mahal Welfare Society &bull; Nangal (Est. 2011) &amp; Canada (Est. 2021) &bull; Mission-3F
            </div>
          </div>
        `,
      });
    }

    return NextResponse.json({
      success: true,
      attempt: updated,
      emailSentTo: student.email || null,
      mailResult,
    });
  } catch (err: any) {
    console.error("Ship winner error:", err);
    return NextResponse.json(
      { error: "Failed to update shipping status: " + err.message },
      { status: 500 }
    );
  }
}
