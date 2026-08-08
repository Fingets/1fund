/**
 * Public campaign catalogue — the anonymous browse surface.
 *
 * Server data comes in as props (page.tsx fetches with the cookie-less anon
 * client); this component only filters and presents. Every card is a real
 * <Link> so the catalogue is crawlable and middle-click friendly. Amounts are
 * canonical UZS (public surface — no currency toggle here), and all totals
 * are reserved interest, never collected money.
 */

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatCurrency, daysLeftUntil } from "@/utils/format";
import type { CatalogueCampaign } from "../_data/list-campaigns";

// Display-only translation keys (under landing.categories.names) for the
// canonical category data values; unknown values fall back to the raw value.
const CATEGORY_KEYS: Record<string, string> = {
  Tech: "tech",
  "Food & Drink": "foodDrink",
  Fashion: "fashion",
  Education: "education",
  "Social Impact": "socialImpact",
  Creative: "creative",
};

type DisplayStatus = "active" | "successful" | "ended";

function displayStatus(c: CatalogueCampaign, now: number): DisplayStatus {
  if (c.status === "successful") return "successful";
  if (c.status === "ended") return "ended";
  // Stored `active` past its deadline displays as ended (never stored).
  return new Date(c.deadline).getTime() > now ? "active" : "ended";
}

const STATUS_STYLES: Record<DisplayStatus, string> = {
  active: "border-[var(--accent)] bg-[var(--accent)]/10 text-accent",
  successful: "border-green-500/40 bg-green-500/10 text-green-600",
  ended: "border-border bg-background text-muted",
};

export function CampaignsCatalogue({
  campaigns,
}: {
  campaigns: CatalogueCampaign[];
}) {
  const t = useTranslations("campaignsCatalogue");
  const tCategories = useTranslations("landing.categories");
  // Captured once on mount so render stays pure (react-hooks/purity)
  const [now] = useState(() => Date.now());
  const [category, setCategory] = useState<string | null>(null);

  const categories = useMemo(
    () =>
      [
        ...new Set(campaigns.map((c) => c.category).filter(Boolean)),
      ] as string[],
    [campaigns],
  );

  const visible = useMemo(() => {
    const filtered = category
      ? campaigns.filter((c) => c.category === category)
      : campaigns;
    // Open campaigns first (most reserved interest leading), then the rest
    // newest-first.
    const open = filtered
      .filter((c) => displayStatus(c, now) === "active")
      .sort((a, b) => b.reservedInterest - a.reservedInterest);
    const closed = filtered
      .filter((c) => displayStatus(c, now) !== "active")
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    return [...open, ...closed];
  }, [campaigns, category, now]);

  const categoryLabel = (value: string) =>
    CATEGORY_KEYS[value] ? tCategories(`names.${CATEGORY_KEYS[value]}`) : value;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10 space-y-3">
        <h1 className="text-3xl font-bold text-foreground md:text-4xl">
          {t("title")}
        </h1>
        <p className="max-w-2xl text-muted">{t("subtitle")}</p>
      </header>

      {categories.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory(null)}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
              category === null
                ? "border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)]"
                : "border-border bg-surface text-foreground hover:border-[var(--foreground)]"
            }`}
          >
            {t("filterAll")}
          </button>
          {categories.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setCategory(value)}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                category === value
                  ? "border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)]"
                  : "border-border bg-surface text-foreground hover:border-[var(--foreground)]"
              }`}
            >
              {categoryLabel(value)}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-border bg-surface p-10 text-center text-muted">
          {t("empty")}
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((c) => {
            const status = displayStatus(c, now);
            const days = daysLeftUntil(c.deadline, now);
            return (
              <li key={c.id}>
                <Link
                  href={`/campaigns/${c.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-[var(--foreground)]"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--accent)]/10">
                    {c.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- user-uploaded Storage URL; plain <img> matches the app's media pattern
                      <img
                        src={c.imageUrl}
                        alt={c.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-accent">
                        {c.name.charAt(0)}
                      </div>
                    )}
                    <span
                      className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${STATUS_STYLES[status]}`}
                    >
                      {t(`status.${status}`)}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted">
                      <span>
                        {c.category ? categoryLabel(c.category) : " "}
                      </span>
                      {status === "active" && (
                        <span>{t("daysLeft", { count: days })}</span>
                      )}
                    </div>
                    <h2 className="text-lg font-semibold text-foreground">
                      {c.name}
                    </h2>
                    <p className="line-clamp-2 text-sm text-muted">
                      {c.shortDescription}
                    </p>

                    <div className="mt-auto space-y-2 pt-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{
                            width: `${Math.min(100, c.interestPercent)}%`,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted">
                        <span>
                          {t("reservedOfGoal", {
                            reserved: formatCurrency(c.reservedInterest),
                            goal: formatCurrency(c.fundingGoal),
                          })}
                        </span>
                        <span>
                          {t("supporters", { count: c.reserversCount })}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
