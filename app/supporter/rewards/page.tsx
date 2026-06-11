/**
 * My Rewards Page
 *
 * Orchestration-only page component listing the rewards a supporter is owed
 * from campaigns they backed.
 *
 * Architecture:
 * - Data fetching: _hooks/use-rewards-data.ts
 * - UI components: _components/
 * - Type definitions: _types/rewards.types.ts
 */

"use client";

import Link from "next/link";
import { RewardsHeader, RewardCard } from "./_components";
import { useRewardsData } from "./_hooks/use-rewards-data";

export default function MyRewardsPage() {
  const { rewards } = useRewardsData();

  return (
    <div className="space-y-6">
      <RewardsHeader rewardCount={rewards.length} />

      {rewards.length === 0 ? (
        <div className="rounded-2xl border border-border bg-[var(--surface)] p-8 text-center">
          <p className="text-sm text-muted mb-4">
            You haven&apos;t backed any campaigns yet — your rewards will show
            up here once you do.
          </p>
          <Link
            href="/supporter/projects"
            className="inline-block border border-[var(--foreground)] bg-[var(--foreground)] text-[var(--background)] px-6 py-3 text-sm font-normal hover:opacity-90 transition-opacity rounded-lg"
          >
            Browse Campaigns
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewards.map((reward, index) => (
            <RewardCard key={reward.id} reward={reward} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
