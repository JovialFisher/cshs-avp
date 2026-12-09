// One message block for an empty list or a failed load, with one optional action.
export function StatusMessage({ message, actionLabel, onAction }) {
  return (
    <div className="empty-state reveal">
      <p>{message}</p>
      {actionLabel ? (
        <button className="secondary-btn" type="button" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
