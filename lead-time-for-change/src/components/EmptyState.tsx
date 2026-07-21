type Props = {
  blueprintTitle: string;
  leadTimeProperty: string;
};

export function EmptyState({ blueprintTitle, leadTimeProperty }: Props) {
  return (
    <div className="state">
      <p className="state__title">No lead time data</p>
      <p className="muted">
        No <strong>{blueprintTitle}</strong> entities with a numeric{" "}
        <code>{leadTimeProperty}</code> value were found. Confirm the source
        blueprint and lead time property in the widget settings, and that the
        property is populated.
      </p>
    </div>
  );
}
