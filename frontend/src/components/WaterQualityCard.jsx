/**
 * WaterQualityCard Component
 * 
 * Displays water quality analysis results in a grid of parameter cards.
 */

const qualityItems = [
  { key: 'tds', label: 'TDS (Total Dissolved Solids)', icon: '💧' },
  { key: 'hardness', label: 'Water Hardness', icon: '🪨' },
  { key: 'bacteria', label: 'Bacterial Contamination', icon: '🦠' },
  { key: 'fluoride', label: 'Fluoride Levels', icon: '🔬' },
  { key: 'arsenic', label: 'Arsenic Contamination', icon: '☠️' },
  { key: 'salinity', label: 'Salinity', icon: '🧂' },
  { key: 'heavyMetals', label: 'Heavy Metals', icon: '⚗️' }
];

export default function WaterQualityCard({ data, location }) {
  if (!data) return null;

  return (
    <div className="result-card">
      <h3>🧪 Water Quality &amp; Common Issues</h3>

      {location && (
        <div className="location-badge">
          📍 {location}
        </div>
      )}

      <div className="quality-grid">
        {qualityItems.map(item => (
          <div key={item.key} className="quality-item">
            <div className="quality-item-header">
              <span className="icon">{item.icon}</span>
              <h4>{item.label}</h4>
            </div>
            <p>{data[item.key] || 'Data not available'}</p>
          </div>
        ))}
      </div>

      {data.summary && (
        <div className="summary-box">
          <h4>📋 Summary</h4>
          <p>{data.summary}</p>
        </div>
      )}
    </div>
  );
}
