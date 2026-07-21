import type { DisplayUnit } from "../types";

type Props = {
  value: DisplayUnit;
  onChange: (unit: DisplayUnit) => void;
};

const OPTIONS: { value: DisplayUnit; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "years", label: "Yr" },
  { value: "months", label: "Mo" },
  { value: "weeks", label: "Wk" },
  { value: "days", label: "Days" },
  { value: "hours", label: "Hours" },
  { value: "minutes", label: "Min" },
  { value: "seconds", label: "Sec" },
];

/** Segmented control letting the viewer force a display unit or keep auto-scaling. */
export function UnitToggle({ value, onChange }: Props) {
  return (
    <div
      className="unit-toggle"
      role="radiogroup"
      aria-label="Display time unit"
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          className={
            value === opt.value
              ? "unit-toggle__btn unit-toggle__btn--active"
              : "unit-toggle__btn"
          }
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
