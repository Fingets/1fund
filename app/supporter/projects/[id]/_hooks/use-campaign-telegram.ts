/**
 * The campaign's private Telegram channel, for the supporter campaign page.
 *
 * There is deliberately no "do I have a reservation?" check here: RLS on
 * `campaign_telegram_channels` (migration 0037) returns a row only to the
 * campaign owner, an authorized admin, or a supporter holding an ACTIVE
 * reservation on a publicly visible campaign. A visitor who has not reserved
 * simply receives nothing, so the database — not this hook — is what decides
 * who sees the invite.
 *
 * An unexpected failure is kept distinct from "no channel" (Phase 6 rule): the
 * link stays null either way, but a real error is not silently treated as an
 * absent channel by anything downstream that later needs the distinction.
 */

import { useEffect, useState } from "react";
import { getCampaignTelegramLink } from "@/services/campaign-telegram-service";

export function useCampaignTelegram(campaignId: string | undefined): {
  telegramLink: string | null;
  loading: boolean;
  error: boolean;
} {
  const [telegramLink, setTelegramLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(campaignId));
  const [error, setError] = useState(false);

  useEffect(() => {
    setTelegramLink(null);
    setError(false);
    if (!campaignId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const link = await getCampaignTelegramLink(campaignId);
        if (!cancelled) setTelegramLink(link);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [campaignId]);

  return { telegramLink, loading, error };
}
