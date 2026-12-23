import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import {createClient} from "npm:@supabase/supabase-js@2";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CLAIM_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const MAX_REQUESTS_PER_HOUR = 5;
const RATE_LIMIT_WINDOW_MS = 3_600_000;
const NOTIFY_EMAILS = ["kehindeu13@gmail.com"];
const RESEND_FROM = "Arthurite Festive <onboarding@resend.dev>";

function corsHeaders(): Record<string, string> {
  const origin = Deno.env.get("FRONTEND_ORIGIN") || "*";
  return {
    "content-type": "application/json",
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST,OPTIONS",
    "access-control-allow-headers": "content-type,authorization,apikey",
  };
}

function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {status, headers: corsHeaders()});
}

function errorResponse(status: number, message: string, type: string): Response {
  return jsonResponse(status, {success: false, error: {message, type}});
}

function generateClaimCode(): string {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => CLAIM_ALPHABET[b % CLAIM_ALPHABET.length]).join("");
  return `FEST-${suffix}`;
}

const CAMPAIGN_PAUSED = true;

function isCampaignActive(now: Date): boolean {
  if (CAMPAIGN_PAUSED) return false;
  const startRaw = Deno.env.get("CAMPAIGN_START");
  const endRaw = Deno.env.get("CAMPAIGN_END");
  if (!startRaw || !endRaw) return true;
  const start = Date.parse(startRaw);
  const end = Date.parse(endRaw);
  if (Number.isNaN(start) || Number.isNaN(end)) return true;
  return now.getTime() >= start && now.getTime() <= end;
}

async function verifyCaptcha(token: string, remoteIp: string): Promise<boolean> {
  const secret = Deno.env.get("CAPTCHA_SECRET_KEY");
  if (!secret) return true;
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: {"content-type": "application/x-www-form-urlencoded"},
    body: new URLSearchParams({secret, response: token, remoteip: remoteIp}),
  });
  const data = (await res.json()) as {success?: boolean};
  return Boolean(data.success);
}

async function checkRateLimit(supabase: ReturnType<typeof createClient>, ip: string, now: Date): Promise<boolean> {
  const bucket = `${ip}#${Math.floor(now.getTime() / RATE_LIMIT_WINDOW_MS)}`;
  const {data: existing} = await supabase.from("festive_rate_limits").select("request_count,expires_at").eq("pk", bucket).maybeSingle();
  if (!existing) {
    await supabase.from("festive_rate_limits").insert({
      pk: bucket,
      request_count: 1,
      expires_at: new Date(now.getTime() + RATE_LIMIT_WINDOW_MS).toISOString(),
    });
    return true;
  }
  if (existing.request_count >= MAX_REQUESTS_PER_HOUR) return false;
  await supabase
    .from("festive_rate_limits")
    .update({request_count: existing.request_count + 1})
    .eq("pk", bucket);
  return true;
}

type WinnerNotification = {
  winnerEmail: string;
  winnerName: string;
  socialPlatform: string;
  socialHandle: string;
  prizeName: string;
  prizeType: string;
  claimCode: string;
};

async function notifyAdminEmail(info: WinnerNotification): Promise<boolean> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured in Edge Function secrets.");
    return false;
  }
  const override = Deno.env.get("NOTIFY_EMAIL");
  const recipients = override
    ? override
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean)
    : NOTIFY_EMAILS;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {Authorization: `Bearer ${apiKey}`, "content-type": "application/json"},
    body: JSON.stringify({
      from: RESEND_FROM,
      to: recipients,
      subject: `New Festive Winner: ${info.prizeName} (${info.claimCode})`,
      text: [
        "A visitor just won the Arthurite Festive Gift Hunt!",
        "",
        `Winner Email: ${info.winnerEmail}`,
        `Winner Name: ${info.winnerName || "(not provided)"}`,
        `Social Platform: ${info.socialPlatform}`,
        `Social Username: ${info.socialHandle}`,
        `Prize Won: ${info.prizeName} (${info.prizeType})`,
        `Claim Code: ${info.claimCode}`,
        "",
        "Please verify their post and reach out to them with their prize details.",
      ].join("\n"),
    }),
  });
  if (!res.ok) {
    console.error("Resend API error:", res.status, await res.text());
  }
  return res.ok;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {status: 204, headers: corsHeaders()});
  }
  if (req.method !== "POST") {
    return errorResponse(405, "Method not allowed.", "method_not_allowed");
  }

  const now = new Date();
  if (!isCampaignActive(now)) {
    return errorResponse(403, "The festive gift campaign is not currently active.", "campaign_inactive");
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return errorResponse(400, "Invalid JSON request body.", "invalid_json");

  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  const name = String(body.name ?? "").trim();
  const socialPlatform = String(body.socialPlatform ?? "").trim();
  const socialHandle = String(body.socialHandle ?? "").trim();
  const captchaToken = String(body.captchaToken ?? body.captcha_token ?? "");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  if (!EMAIL_PATTERN.test(email)) {
    return errorResponse(400, "Please provide a valid email address.", "invalid_email");
  }
  if (!socialPlatform || !socialHandle) {
    return errorResponse(400, "Please select your social media platform and enter your username.", "missing_social");
  }

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await checkRateLimit(supabase, ip, now))) {
    return errorResponse(429, "Too many requests. Please try again later.", "rate_limited");
  }
  if (!(await verifyCaptcha(captchaToken, ip))) {
    return errorResponse(400, "Bot verification failed. Please try again.", "captcha_failed");
  }

  const {data: draw, error: rpcError} = await supabase.rpc("claim_festive_gift", {
    p_email: email,
    p_name: name,
    p_ip_address: ip,
    p_claim_code: generateClaimCode(),
    p_social_platform: socialPlatform,
    p_social_handle: socialHandle,
  });

  if (rpcError || !draw) {
    return errorResponse(500, "Unable to process claim right now.", "internal_error");
  }
  if (!draw.ok) {
    if (draw.code === "duplicate_claim") {
      return errorResponse(409, "This email has already claimed a festive gift.", "duplicate_claim");
    }
    return errorResponse(410, "All festive prizes have been claimed!", "out_of_stock");
  }

  const emailSent = await notifyAdminEmail({
    winnerEmail: email,
    winnerName: name,
    socialPlatform,
    socialHandle,
    prizeName: draw.prize_name,
    prizeType: draw.prize_type,
    claimCode: draw.claim_code,
  });
  if (emailSent) {
    await supabase.from("festive_claims").update({email_sent: true}).eq("id", draw.claim_id);
  }

  return jsonResponse(200, {
    success: true,
    data: {message: "Your festive gift entry has been received!", prizeType: draw.prize_type},
  });
});
