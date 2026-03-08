import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";
import { supabase } from "@/lib/supabase";

function formatWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (phone.startsWith("+")) return `whatsapp:${phone}`;
  const withCountry = digits.length === 10 ? `+91${digits}` : `+${digits}`;
  return `whatsapp:${withCountry}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, token_id, device_model, customer_name } = body;

    if (!phone || !token_id || !device_model) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: phone, token_id, device_model",
        },
        { status: 400 }
      );
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_WHATSAPP_FROM;

    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json(
        {
          success: false,
          error: "Twilio is not configured",
        },
        { status: 500 }
      );
    }

    const name = customer_name || "Customer";
    const message =
      `Hello ${name}! Your ${device_model} repair is complete. Bring your repair token ${token_id} to collect your device. Thank you for choosing our service center!`;

    const client = twilio(accountSid, authToken);
    const to = formatWhatsAppNumber(phone);

    await client.messages.create({
      from: fromNumber,
      to,
      body: message,
    });

    await supabase.from("notifications_log").insert({
      phone,
      token_id,
      device_model,
      customer_name: customer_name || null,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send notification";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
