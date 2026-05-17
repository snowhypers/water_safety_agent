/**
 * LoadingSpinner Component
 * Animated loading spinner with progressive step indicators
 */

export default function LoadingSpinner() {
  return (
    <div className="loading-overlay">
      <div className="spinner"></div>
      <p>🚰 Analyzing Water Quality...</p>
      <p className="loading-detail">This may take 30-60 seconds</p>
      <div className="loading-steps">
        <div className="loading-step">🔍 Analyzing location...</div>
        <div className="loading-step">🌐 Searching latest water reports...</div>
        <div className="loading-step">📚 Retrieving reference documents...</div>
        <div className="loading-step">🧪 Analyzing contamination levels...</div>
        <div className="loading-step">💡 Generating recommendations...</div>
        <div className="loading-step">📖 Compiling references...</div>
      </div>
    </div>
  );
}
