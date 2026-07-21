export function LoadingState() {
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden />
      <p className="muted">Loading lead time data…</p>
    </div>
  );
}
