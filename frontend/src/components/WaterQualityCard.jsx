/**
 * WaterQualityCard Component
 *
 * Layout (top → bottom):
 * 1. SVG Vertical Bar Chart — 8 parameters, 2D, with 2 reference lines
 * 2. Color legend
 * 3. One-line parameter summary list
 * 4. 📚 References & Sources (clickable internet links)
 */

// ── Parameter configuration (WHO / BIS IS 10500:2012 safe ranges) ──────────
const PARAM_CONFIG = [
  { key: 'tds',         label: 'TDS',                   shortLabel: 'TDS',      icon: '💧', unit: 'mg/L',       displayMax: 2000, safeMax: 500  },
  { key: 'hardness',    label: 'Water Hardness',         shortLabel: 'Hardness', icon: '🪨', unit: 'mg/L',       displayMax: 600,  safeMax: 200  },
  { key: 'fluoride',    label: 'Fluoride',               shortLabel: 'Fluoride', icon: '🔬', unit: 'mg/L',       displayMax: 5,    safeMax: 1.5  },
  { key: 'arsenic',     label: 'Arsenic',                shortLabel: 'Arsenic',  icon: '☠️', unit: 'mg/L',       displayMax: 0.05, safeMax: 0.01 },
  { key: 'salinity',    label: 'Salinity',               shortLabel: 'Salinity', icon: '🧂', unit: 'mg/L',       displayMax: 2000, safeMax: 500  },
  { key: 'heavyMetals', label: 'Heavy Metals',           shortLabel: 'Metals',   icon: '⚙️', unit: 'mg/L',       displayMax: 0.05, safeMax: 0.01 },
  { key: 'bacteria',    label: 'Bacterial Contamination',shortLabel: 'Bacteria', icon: '🧫', unit: 'CFU/100mL',  displayMax: 100,  safeMax: 0    },
  { key: 'ph',          label: 'pH Level',               shortLabel: 'pH',       icon: '⚗️', unit: '',           displayMax: 14,   safeMax: 8.5  },
];

// ── Status → color mapping ───────────────────────────────────────────────────
const STATUS_COLORS = {
  normal: { bar: '#22c55e', bg: 'rgba(34,197,94,0.12)',   text: '#16a34a', label: 'Normal'     },
  low:    { bar: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  text: '#b45309', label: 'Low'        },
  high:   { bar: '#ef4444', bg: 'rgba(239,68,68,0.12)',   text: '#dc2626', label: 'High / Unsafe' },
};

// ── Helpers ──────────────────────────────────────────────────────────────────
function getParamData(data, key) {
  const raw = data?.[key];
  if (!raw) return null;
  // Support both new structured format { value, unit, status, description }
  // and legacy plain-string format
  if (typeof raw === 'object' && raw !== null) return raw;
  return { value: null, unit: '', status: 'normal', description: String(raw) };
}

function barWidth(value, displayMax) {
  if (value === null || value === undefined || isNaN(value)) return 5;
  return Math.min(Math.max((value / displayMax) * 100, 3), 100);
}

function safeLinePos(safeMax, displayMax) {
  return Math.min((safeMax / displayMax) * 100, 100);
}

function formatValue(value, unit) {
  if (value === null || value === undefined) return '—';
  const num = Number(value);
  const formatted = num < 0.1 ? num.toFixed(3) : num < 10 ? num.toFixed(1) : Math.round(num);
  return unit ? `${formatted} ${unit}` : String(formatted);
}

// ── SVG Vertical Bar Chart ───────────────────────────────────────────────────

function BarChart({ data }) {
  // SVG viewport
  const VW = 640, VH = 280;
  const mTop = 24, mRight = 16, mBottom = 72, mLeft = 46;
  const cW = VW - mLeft - mRight;   // chart width  = 578
  const cH = VH - mTop - mBottom;   // chart height = 184

  const params = PARAM_CONFIG;
  const n = params.length;          // 8
  const slotW = cW / n;             // width per bar slot
  const barW = Math.min(slotW * 0.52, 48);

  // Y-axis grid ticks: 0%, 25%, 50%, 75%, 100%
  const yTicks = [0, 25, 50, 75, 100];

  return (
    <div className="wq-vchart-wrapper">
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        aria-label="Water quality parameter chart"
      >
        {/* ── Y-axis grid lines ── */}
        {yTicks.map(pct => {
          const y = mTop + cH - (pct / 100) * cH;
          const isBase = pct === 0;
          return (
            <g key={pct}>
              <line
                x1={mLeft} y1={y} x2={mLeft + cW} y2={y}
                stroke={isBase ? '#475569' : '#e2e8f0'}
                strokeWidth={isBase ? 1.5 : 1}
                strokeDasharray={!isBase ? '4 3' : undefined}
              />
              <text x={mLeft - 6} y={y + 4} textAnchor="end" fontSize="9.5" fill="#94a3b8">
                {pct}%
              </text>
            </g>
          );
        })}

        {/* ── Reference line 1: 50% mid-level (global, gray) ── */}
        {/* already drawn above via yTicks=50 */}

        {/* ── Bars per parameter ── */}
        {params.map((cfg, i) => {
          const param = getParamData(data, cfg.key);
          const status = param?.status || 'normal';
          const colors = STATUS_COLORS[status] || STATUS_COLORS.normal;

          // Percentage of displayMax (0-100)
          const rawVal = param?.value;
          const pct = (rawVal != null && !isNaN(rawVal))
            ? Math.min(Math.max((rawVal / cfg.displayMax) * 100, 0), 100)
            : 0;

          // Safe limit line Y (Reference line 2: WHO Safe Limit, per bar)
          const safePct = cfg.safeMax > 0
            ? Math.min((cfg.safeMax / cfg.displayMax) * 100, 100)
            : null;

          const slotX  = mLeft + i * slotW;
          const centerX = slotX + slotW / 2;
          const barX   = centerX - barW / 2;
          const barHpx = (pct / 100) * cH;
          const barY   = mTop + cH - barHpx;
          const baseY  = mTop + cH;

          // Format displayed value
          const dispVal = rawVal != null
            ? (Number(rawVal) < 0.1 ? Number(rawVal).toFixed(3) : Number(rawVal) < 10 ? Number(rawVal).toFixed(1) : Math.round(Number(rawVal)))
            : '?';

          return (
            <g key={cfg.key}>
              {/* Bar fill */}
              <rect
                x={barX} y={barY}
                width={barW} height={Math.max(barHpx, 2)}
                fill={colors.bar}
                rx={4} ry={4}
                opacity={0.87}
              />

              {/* Reference line 2: WHO Safe Limit (dashed, per bar slot) */}
              {safePct !== null && (
                <line
                  x1={slotX + 4}
                  y1={mTop + cH - (safePct / 100) * cH}
                  x2={slotX + slotW - 4}
                  y2={mTop + cH - (safePct / 100) * cH}
                  stroke="#64748b"
                  strokeWidth={1.5}
                  strokeDasharray="5 3"
                />
              )}

              {/* Value label above bar */}
              <text
                x={centerX}
                y={barY - 5}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill={colors.text}
              >
                {dispVal}
              </text>

              {/* Parameter icon */}
              <text x={centerX} y={baseY + 16} textAnchor="middle" fontSize="13">
                {cfg.icon}
              </text>

              {/* Short label */}
              <text
                x={centerX} y={baseY + 30}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="#475569"
              >
                {cfg.shortLabel}
              </text>

              {/* Unit */}
              <text x={centerX} y={baseY + 43} textAnchor="middle" fontSize="8" fill="#94a3b8">
                {cfg.unit || 'index'}
              </text>
            </g>
          );
        })}

        {/* ── Y-axis label ── */}
        <text
          x={12}
          y={mTop + cH / 2}
          textAnchor="middle"
          fontSize="9"
          fill="#94a3b8"
          transform={`rotate(-90, 12, ${mTop + cH / 2})`}
        >
          % of Max Scale
        </text>

        {/* ── Chart title (right aligned) ── */}
        <text x={VW - mRight} y={14} textAnchor="end" fontSize="9" fill="#94a3b8" fontStyle="italic">
          Normalized to % of display maximum — WHO/BIS IS 10500:2012
        </text>
      </svg>

      {/* Legend for the two reference lines */}
      <div className="wq-vchart-reflines">
        <span className="wq-vchart-refline-item">
          <svg width="24" height="10"><line x1="0" y1="5" x2="24" y2="5" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 3"/></svg>
          WHO Safe Limit (per parameter)
        </span>
        <span className="wq-vchart-refline-item">
          <svg width="24" height="10"><line x1="0" y1="5" x2="24" y2="5" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 3"/></svg>
          Grid lines (25% / 50% / 75%)
        </span>
      </div>
    </div>
  );
}

function ColorLegend() {
  return (
    <div className="wq-legend">
      {Object.entries(STATUS_COLORS).map(([key, c]) => (
        <div key={key} className="wq-legend-item">
          <span className="wq-legend-dot" style={{ background: c.bar }} />
          <span className="wq-legend-label">{c.label}</span>
        </div>
      ))}
      <div className="wq-legend-item">
        <span className="wq-legend-safeline" />
        <span className="wq-legend-label">Safe Limit</span>
      </div>
    </div>
  );
}

function ParameterSummaries({ data }) {
  return (
    <div className="wq-summaries">
      <h4 className="wq-section-title">📋 Parameter Summary</h4>
      <ul className="wq-summary-list">
        {PARAM_CONFIG.map(cfg => {
          const param = getParamData(data, cfg.key);
          if (!param) return null;
          const status = param.status || 'normal';
          const colors = STATUS_COLORS[status] || STATUS_COLORS.normal;
          return (
            <li key={cfg.key} className="wq-summary-item" style={{ borderLeftColor: colors.bar, background: colors.bg }}>
              <span className="wq-summary-icon">{cfg.icon}</span>
              <span className="wq-summary-text">{param.description || `${cfg.label}: No data`}</span>
              <span className="wq-summary-badge" style={{ background: colors.bar }}>
                {colors.label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function InternetSources({ sources }) {
  if (!sources || sources.length === 0) return null;
  return (
    <div className="wq-sources">
      <h4 className="wq-section-title">📚 References &amp; Sources</h4>
      <ul className="wq-sources-list">
        {sources.map((src, i) => (
          <li key={i} className="wq-source-item">
            <a href={src.url} target="_blank" rel="noopener noreferrer" className="wq-source-link">
              <span className="wq-source-num">{i + 1}</span>
              <span className="wq-source-content">
                <span className="wq-source-title">{src.title}</span>
                {src.snippet && <span className="wq-source-snippet">{src.snippet}</span>}
              </span>
              <span className="wq-source-arrow">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function WaterQualityCard({ data, location, internetSources }) {
  if (!data) return null;

  return (
    <div className="result-card">
      <h3>🧪 Water Quality &amp; Common Issues</h3>

      {location && (
        <div className="location-badge">📍 {location}</div>
      )}

      {/* 1. Bar Chart */}
      <BarChart data={data} />

      {/* 2. Color Legend */}
      <ColorLegend />

      {/* 3. Parameter Summaries */}
      <ParameterSummaries data={data} />

      {/* Overall Summary */}
      {data.summary && (
        <div className="summary-box" style={{ marginTop: '1.25rem' }}>
          <h4>🌐 Overall Assessment</h4>
          <p>{data.summary}</p>
        </div>
      )}

      {/* 4. Internet Sources */}
      <InternetSources sources={internetSources} />
    </div>
  );
}
