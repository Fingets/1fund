"use client";

import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/form-controls";
import type { BucketSize, RangePreset } from "../_types/admin-analytics.types";

/** Date-range preset + bucket-size selectors driving the timeseries RPCs. */
export function AnalyticsControls({
  range,
  onRangeChange,
  bucket,
  onBucketChange,
}: {
  range: RangePreset;
  onRangeChange: (range: RangePreset) => void;
  bucket: BucketSize;
  onBucketChange: (bucket: BucketSize) => void;
}) {
  const t = useTranslations("adminAnalytics.controls");

  return (
    <div className="flex flex-wrap gap-3">
      <Select
        label={t("rangeLabel")}
        value={range}
        onChange={(value) => onRangeChange(value as RangePreset)}
        options={[
          { value: "last30d", label: t("ranges.last30d") },
          { value: "last90d", label: t("ranges.last90d") },
          { value: "thisYear", label: t("ranges.thisYear") },
          { value: "allTime", label: t("ranges.allTime") },
        ]}
        className="w-44"
      />
      <Select
        label={t("bucketLabel")}
        value={bucket}
        onChange={(value) => onBucketChange(value as BucketSize)}
        options={[
          { value: "day", label: t("buckets.day") },
          { value: "week", label: t("buckets.week") },
          { value: "month", label: t("buckets.month") },
        ]}
        className="w-40"
      />
    </div>
  );
}
