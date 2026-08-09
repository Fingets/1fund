"use server";

/**
 * Operational email server actions (best-effort, bilingual UZ + EN — the
 * recipient's UI locale is client-side only, so both languages ship in one
 * message, same posture as app/error.tsx).
 *
 * Both actions ride services/email-service.ts, which is a logged no-op until
 * RESEND_API_KEY/RESEND_FROM are configured — wiring these now means email
 * turns on with an env change, no code change (Phase 6 env contract).
 *
 * Server actions are public HTTP endpoints, so each action re-derives
 * everything sensitive from the CALLER'S OWN session: the reservation
 * confirmation goes only to the signed-in user's own address, and the
 * moderation notice resolves the recipient through the is_admin()-gated
 * admin_user_emails RPC under the caller's admin session. Nothing here
 * trusts client-supplied addresses, and failures never break the calling
 * flow (fire-and-forget senders).
 */

import { createClient } from "@/utils/supabase/server";
import { sendOperationalEmail } from "@/services/email-service";
import { formatCurrency } from "@/utils/format";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Reservation confirmation to the signed-in supporter's own email.
 * Reservation-truthful wording only (PAY-005): reserved interest, no money.
 */
export async function sendReservationConfirmationEmail(input: {
  campaignName: string;
  amount: number;
  tierName?: string | null;
  reservationRef: string;
  isUpdate: boolean;
}): Promise<void> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) return;

    const amount = formatCurrency(input.amount);
    const name = escapeHtml(input.campaignName);
    const tier = input.tierName ? escapeHtml(input.tierName) : null;
    const ref = escapeHtml(input.reservationRef);

    const subject = input.isUpdate
      ? `Broningiz yangilandi — ${input.campaignName} · 1fund`
      : `Broningiz qabul qilindi — ${input.campaignName} · 1fund`;

    const uz = [
      `<p>Siz <strong>${name}</strong> kampaniyasida <strong>${amount}</strong> miqdorida qiziqish bron qildingiz${tier ? ` (mukofot: ${tier})` : ""}.</p>`,
      `<p>Bron raqami: <strong>${ref}</strong></p>`,
      `<p>Hozir hech qanday toʻlov olinmadi. Loyiha moliyalashtirish bosqichiga oʻtsa, biror toʻlovdan oldin siz bilan bogʻlanamiz. Broningizni istalgan vaqtda 1fund kabinetingizda yangilashingiz yoki bekor qilishingiz mumkin.</p>`,
    ].join("");
    const en = [
      `<p>You reserved <strong>${amount}</strong> of interest in <strong>${name}</strong>${tier ? ` (reward: ${tier})` : ""}.</p>`,
      `<p>Reservation reference: <strong>${ref}</strong></p>`,
      `<p>No payment has been taken. If the project moves to funding, we will contact you before anything is charged. You can update or cancel your reservation any time from your 1fund account.</p>`,
    ].join("");

    await sendOperationalEmail({
      to: user.email,
      subject,
      html: `${uz}<hr/>${en}`,
    });
  } catch (err) {
    // Best-effort: the reservation itself already succeeded.
    console.error("[send-emails] reservation confirmation failed", err);
  }
}

type ModerationDecision = "active" | "draft" | "cancelled";

const DECISION_COPY: Record<
  ModerationDecision,
  { subject: (name: string) => string; uz: string; en: string }
> = {
  active: {
    subject: (name) => `Kampaniyangiz tasdiqlandi — ${name} · 1fund`,
    uz: "Kampaniyangiz koʻrib chiqildi va tasdiqlandi — u endi 1fund’da jonli efirda.",
    en: "Your campaign passed review and is now live on 1fund.",
  },
  draft: {
    subject: (name) =>
      `Kampaniyangiz qayta koʻrib chiqishga qaytarildi — ${name} · 1fund`,
    uz: "Kampaniyangiz oʻzgartirishlar uchun qoralamaga qaytarildi. Sababni 1fund kabinetingizdagi kampaniya sahifasida koʻrishingiz va tuzatib qayta yuborishingiz mumkin.",
    en: "Your campaign was sent back to draft for changes. See the reason on your campaign page in your 1fund account, make the edits, and resubmit.",
  },
  cancelled: {
    subject: (name) => `Kampaniyangiz toʻxtatildi — ${name} · 1fund`,
    uz: "Kampaniyangiz platforma qoidalariga koʻra toʻxtatildi. Savollar boʻlsa, qoʻllab-quvvatlash xizmatiga murojaat qiling.",
    en: "Your campaign was taken down per platform rules. Contact support if you have questions.",
  },
};

/**
 * Moderation decision notice to the campaign founder. Caller must be the
 * acting admin: campaign owner and name are re-read under the caller's own
 * session, and the founder's email resolves through admin_user_emails, which
 * the database refuses for non-admins — this action adds no access an admin
 * does not already have, and trusts no client-supplied recipient.
 */
export async function sendModerationDecisionEmail(input: {
  campaignId: string;
  decision: ModerationDecision;
  reason?: string;
}): Promise<void> {
  try {
    const copy = DECISION_COPY[input.decision];
    if (!copy) return;

    const supabase = await createClient();
    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .select("name, owner_id")
      .eq("id", input.campaignId)
      .maybeSingle();
    if (campaignError || !campaign) return;

    const { data, error } = await supabase.rpc("admin_user_emails", {
      p_profile_ids: [campaign.owner_id],
    });
    if (error) return; // non-admin caller or transient failure — no email
    const email = data?.[0]?.email;
    if (!email) return;

    const name = escapeHtml(campaign.name);
    const reason = input.reason ? escapeHtml(input.reason) : null;
    const reasonBlock = reason ? `<p><em>Izoh / Note:</em> ${reason}</p>` : "";

    await sendOperationalEmail({
      to: email,
      subject: copy.subject(campaign.name),
      html: `<p><strong>${name}</strong></p><p>${copy.uz}</p>${reasonBlock}<hr/><p>${copy.en}</p>`,
    });
  } catch (err) {
    console.error("[send-emails] moderation decision failed", err);
  }
}
