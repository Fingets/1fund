/**
 * Reservation Confirmation Card Component
 * Thank-you card: reserved amount, matched reward tier (or a fallback note
 * when no tier matches), reservation reference, an explicit no-payment note,
 * and share tools. No payment method or transaction language — no money is
 * collected in this flow.
 */

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/hooks/use-date-format";
import { formatCurrency, formatDelivery } from "@/utils/format";
import { AllOrNothingBadge } from "@/components/ui/all-or-nothing-badge";
import { ShareMenu } from "@/components/ui/share-menu";
import { SupportContact } from "@/components/ui/support-contact";
import { TelegramJoinButton } from "@/components/ui/telegram-join-button";
import type { Project } from "../../../_types/project.types";
import type { RewardTier } from "@/app/founder/projects/_types/project.types";

interface ConfirmationCardProps {
  project: Project;
  amount: number;
  reservationRef: string;
  matchedTier: RewardTier | null;
  campaignAvailable: boolean;
  telegramLink: string | null;
}

export function ConfirmationCard({
  project,
  amount,
  reservationRef,
  matchedTier,
  campaignAvailable,
  telegramLink,
}: ConfirmationCardProps) {
  const t = useTranslations("supporterProjectDetail.confirmation");
  const { intlTag } = useDateFormat();

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-border bg-[var(--surface)] p-8 shadow-sm text-center space-y-6"
      >
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200">
          <CheckCircle2 size={32} className="text-emerald-600" />
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            {t("thankYou", { name: project.name })}
          </h1>
          <p className="text-sm text-muted">
            {t.rich("reservationReceived", {
              amount:
                Number.isFinite(amount) && amount > 0
                  ? formatCurrency(amount)
                  : "—",
              highlight: (chunks) => (
                <span className="font-semibold text-foreground">{chunks}</span>
              ),
            })}
          </p>
        </div>

        {/* Matched reward tier (or fallback when nothing matches) */}
        {matchedTier ? (
          <div className="rounded-xl border border-border bg-background/50 p-4 text-left space-y-1">
            <div className="text-xs text-muted uppercase tracking-wide">
              {t("yourReward")}
            </div>
            <div className="font-semibold text-foreground">
              {matchedTier.name}
            </div>
            <p className="text-sm text-muted">{matchedTier.description}</p>
            <p className="text-xs text-muted">
              {t("estimatedDelivery")}{" "}
              <span className="font-medium text-foreground">
                {formatDelivery(matchedTier.estimatedDelivery, intlTag)}
              </span>
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-background/50 p-4 text-left space-y-1">
            <div className="text-xs text-muted uppercase tracking-wide">
              {t("yourReward")}
            </div>
            <p className="text-sm text-muted">{t("noTierFallback")}</p>
          </div>
        )}

        {/* Private Telegram channel — the reservation just made is what
            authorizes this link; absent when no channel is provisioned */}
        {telegramLink && (
          <div className="rounded-xl border border-border bg-background/50 p-4 space-y-3">
            <div>
              <div className="text-sm font-semibold text-foreground">
                {t("telegramTitle")}
              </div>
              <p className="text-sm text-muted">{t("telegramDescription")}</p>
            </div>
            <TelegramJoinButton inviteLink={telegramLink} variant="solid" />
          </div>
        )}

        {/* Reservation reference */}
        <div className="text-xs text-muted">
          {t("reservationRef")}{" "}
          <span className="font-mono">{reservationRef}</span>
        </div>

        {/* No money collected at this stage */}
        <div className="space-y-2">
          <AllOrNothingBadge />
          <p className="text-xs text-muted leading-relaxed max-w-md mx-auto">
            {t("noPaymentNote", { name: project.name })}
          </p>
        </div>

        {/* Share + navigation */}
        <div className="flex items-center justify-center gap-3 flex-wrap pt-2">
          {campaignAvailable && (
            <>
              <ShareMenu
                path={`/campaigns/${project.id}`}
                title={t("shareTitle", { name: project.name })}
              />
              <Link
                href={`/supporter/projects/${project.id}`}
                className="px-4 py-2 rounded-xl border border-border hover:bg-background transition-colors text-sm"
              >
                {t("backToCampaign")}
              </Link>
            </>
          )}
          <Link
            href="/supporter/projects"
            className="px-4 py-2 rounded-xl border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] hover:opacity-90 transition-opacity text-sm"
          >
            {t("browseMore")}
          </Link>
        </div>

        {/* Help / contact — reassurance right after checkout */}
        <SupportContact className="text-left" />
      </motion.div>
    </div>
  );
}
