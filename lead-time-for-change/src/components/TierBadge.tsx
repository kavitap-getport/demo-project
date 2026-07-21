import { TIER_DESCRIPTION, TIER_HUE, type DoraTier } from "../utils/dora";

export function TierBadge({ tier }: { tier: DoraTier }) {
  return (
    <span
      className={`tier-badge tier-badge--${TIER_HUE[tier]}`}
      title={`DORA lead time: ${TIER_DESCRIPTION[tier]}`}
    >
      {tier}
    </span>
  );
}
