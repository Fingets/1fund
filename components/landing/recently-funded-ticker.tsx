"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import recentlyFundedData from "@/mock/recentlyFunded.json";
import { formatCurrency } from "@/utils/format";

type FundedCampaign = {
  id: string;
  name: string;
  category: string;
  raisedUZS: number;
  backers: number;
  percentFunded: number;
};

export default function RecentlyFundedTicker() {
  const t = useTranslations("landing.recentlyFunded");
  const campaigns = recentlyFundedData.campaigns as FundedCampaign[];
  if (campaigns.length === 0) return null;

  // Duplicate the list so the marquee can loop seamlessly (animate 0 → -50%)
  const loop = [...campaigns, ...campaigns];

  return (
    <section
      className="py-12 md:py-16 bg-background overflow-hidden"
      aria-label={t("ariaLabel")}
    >
      <div className="max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
          <span className="text-base md:text-lg font-semibold text-foreground">
            {t("label")}
          </span>
          <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted">
            {t("sample")}
          </span>
        </div>
      </div>

      {/* Marquee. Edges faded with a mask so chips slide in/out smoothly. */}
      <div
        className="relative"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
        }}
      >
        <motion.ul
          className="flex w-max"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        >
          {loop.map((campaign, index) => (
            // Per-item right margin (not flex gap) gives every item — including
            // the last of each copy — equal trailing space, so one copy is
            // exactly 50% of the doubled width and the loop is seamless.
            <li
              key={`${campaign.id}-${index}`}
              className="mr-4 flex items-center gap-3 rounded-2xl border border-border bg-white px-5 py-3 shadow-sm whitespace-nowrap"
            >
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600">
                <Check size={14} strokeWidth={3} />
              </span>
              <span className="font-semibold text-foreground">
                {campaign.name}
              </span>
              <span className="text-emerald-700 font-medium">
                {t("percentFunded", { percent: campaign.percentFunded })}
              </span>
              <span className="text-muted">
                {t("raisedFromBackers", {
                  raised: formatCurrency(campaign.raisedUZS),
                  count: campaign.backers,
                })}
              </span>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
