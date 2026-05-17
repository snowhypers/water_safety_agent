/**
 * RecommendationCard Component
 * 
 * Displays the recommended filtration system with explanation and references.
 */

export default function RecommendationCard({ recommendation, references }) {
  if (!recommendation) return null;

  return (
    <div className="result-card">
      <h3>💡 Recommended Filtration System</h3>

      {/* Purifier Recommendation */}
      <div className="recommendation-highlight">
        <h4>Recommended Purifier</h4>
        <div className="purifier-name">
          {recommendation.purifier || 'RO + UV + UF'}
        </div>
      </div>

      {/* Explanation */}
      {recommendation.explanation && (
        <div className="explanation-section">
          <h4>📝 Detailed Explanation</h4>
          <p>{recommendation.explanation}</p>
        </div>
      )}

      {/* Why Recommended */}
      {recommendation.whyRecommended && (
        <div className="why-section">
          <h4>❓ Why This Is Recommended</h4>
          <p>{recommendation.whyRecommended}</p>
        </div>
      )}

      {/* References */}
      {references && references.length > 0 && (
        <div>
          <h4 style={{ marginBottom: '0.75rem', fontSize: '0.875rem', fontWeight: 700 }}>
            📚 References &amp; Sources
          </h4>
          <ul className="references-list">
            {references.map((ref, index) => (
              <li key={index}>{ref}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
