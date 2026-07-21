import type { ReactNode } from "react";

type Props = {
  label: string;
  value: string;
  hint?: string;
  emphasis?: boolean;
  children?: ReactNode;
};

export function StatCard({ label, value, hint, emphasis, children }: Props) {
  return (
    <div className={emphasis ? "stat-card stat-card--primary" : "stat-card"}>
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value" title={hint}>
        {value}
      </span>
      {children}
    </div>
  );
}
