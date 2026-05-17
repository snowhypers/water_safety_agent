/**
 * ErrorMessage Component
 * Displays error messages with retry option
 */

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-container">
      <h4>⚠️ Error</h4>
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-secondary" onClick={onRetry}>
          🔄 Try Again
        </button>
      )}
    </div>
  );
}
