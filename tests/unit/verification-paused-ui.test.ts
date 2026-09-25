import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
import { SettingsTabs } from "@/app/founder/settings/_components/settings-tabs";
import { VerificationBadge } from "@/components/ui/verification-badge";
import { ModerationPanel } from "@/app/admin/campaigns/[slug]/_components/moderation-panel";
// Vite's standalone TSX transform uses the classic JSX runtime for this repo.
beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
test("founder settings omit verification and public creator badges render nothing", () => {
  const html = renderToStaticMarkup(
    React.createElement(SettingsTabs, {
      activeTab: "security",
      onTabChange: vi.fn(),
    }),
  );
  expect(html).toContain("security");
  expect(html).not.toContain("verification");
  expect(renderToStaticMarkup(React.createElement(VerificationBadge))).toBe("");
});
test.each(["submitted", "cancelled"] as const)(
  "unverified %s campaigns have an enabled moderation action and no KYC prompt",
  (status) => {
    const html = renderToStaticMarkup(
      React.createElement(ModerationPanel, {
        status,
        name: "Campaign",
        ownerVerified: false,
        onApply: vi.fn(),
      }),
    );
    expect(html).toContain(
      status === "submitted" ? "actions.approve" : "actions.reinstate",
    );
    expect(html).not.toContain('disabled=""');
    expect(html).not.toContain("/admin/kyc");
    expect(html).not.toContain("verification.");
  },
);
