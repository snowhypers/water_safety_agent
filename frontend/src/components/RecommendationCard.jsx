/**
 * RecommendationCard Component
 *
 * Displays a WHO/BIS-compliant water filtration recommendation with:
 * - Compliance badges (WHO ✓, BIS ✓)
 * - Risk level indicator
 * - Numbered filtration stages with WHO guideline values
 * - Explanation & reasoning
 * - Maintenance schedule
 * - Estimated cost
 */

// ── Risk level config ────────────────────────────────────────────────────────
const RISK_CONFIG = {
  low:    { label: 'Low Risk',    color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  icon: '🟢', dots: 1 },
  medium: { label: 'Medium Risk', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: '🟡', dots: 2 },
  high:   { label: 'High Risk',   color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  icon: '🔴', dots: 3 },
};

// ── Sub-components ───────────────────────────────────────────────────────────

function ComplianceBadges({ whoCompliance, bisCompliance }) {
  return (
    <div className="rec-badges">
      {whoCompliance && (
        <div className="rec-badge rec-badge--who">
          <span className="rec-badge-icon">🌐</span>
          <span>WHO Compliant</span>
        </div>
      )}
      {bisCompliance && (
        <div className="rec-badge rec-badge--bis">
          <span className="rec-badge-icon">🇮🇳</span>
          <span>BIS IS 10500:2012</span>
        </div>
      )}
    </div>
  );
}

function RiskMeter({ riskLevel }) {
  const cfg = RISK_CONFIG[riskLevel] || RISK_CONFIG.medium;
  return (
    <div className="rec-risk" style={{ background: cfg.bg, borderColor: cfg.color + '44' }}>
      <div className="rec-risk-left">
        <span className="rec-risk-icon">{cfg.icon}</span>
        <div>
          <div className="rec-risk-label" style={{ color: cfg.color }}>Water Quality Risk</div>
          <div className="rec-risk-value" style={{ color: cfg.color }}>{cfg.label}</div>
        </div>
      </div>
      <div className="rec-risk-dots">
        {[1, 2, 3].map(d => (
          <div
            key={d}
            className="rec-risk-dot"
            style={{ background: d <= cfg.dots ? cfg.color : 'rgba(0,0,0,0.1)' }}
          />
        ))}
      </div>
    </div>
  );
}

function PurifierHighlight({ purifier }) {
  return (
    <div className="rec-purifier-box">
      <div className="rec-purifier-label">✅ Recommended System</div>
      <div className="rec-purifier-name">{purifier || 'RO + UV + UF + Alkaline'}</div>
    </div>
  );
}

function FiltrationStages({ stages }) {
  if (!stages || stages.length === 0) return null;
  return (
    <div className="rec-stages">
      <h4 className="rec-section-title">🔧 Filtration Stages</h4>
      <div className="rec-stages-list">
        {stages.map((s, i) => (
          <div key={i} className="rec-stage-card">
            <div className="rec-stage-num">{s.stage || i + 1}</div>
            <div className="rec-stage-body">
              <div className="rec-stage-name">{s.name}</div>
              <div className="rec-stage-purpose">{s.purpose}</div>
              {s.whoStandard && (
                <div className="rec-stage-who">
                  <span className="rec-stage-who-icon">🌐</span>
                  {s.whoStandard}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MaintenanceTips({ tips }) {
  if (!tips || tips.length === 0) return null;
  return (
    <div className="rec-maintenance">
      <h4 className="rec-section-title">🔔 Maintenance Schedule</h4>
      <ul className="rec-maintenance-list">
        {tips.map((tip, i) => (
          <li key={i} className="rec-maintenance-item">
            <span className="rec-maintenance-dot" />
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CostEstimate({ cost }) {
  if (!cost) return null;
  return (
    <div className="rec-cost">
      <span className="rec-cost-icon">💰</span>
      <div>
        <div className="rec-cost-label">Estimated System Cost (India)</div>
        <div className="rec-cost-value">{cost}</div>
      </div>
      <div className="rec-cost-note">Installation + 1-yr AMC included in estimate</div>
    </div>
  );
}

// ── Why This Recommendation sub-component ───────────────────────────────────

// Maps each parameter key → human label + what it causes + how it's fixed
const ISSUE_MAP = {
  tds:         { label: 'High TDS',                  cause: 'Dissolved salts make water unsafe and taste bad',         fix: 'RO membrane removes dissolved solids, bringing TDS below 500 mg/L (WHO)' },
  hardness:    { label: 'Hard Water',                 cause: 'Calcium & magnesium cause scaling and soap scum',          fix: 'Water Softener replaces Ca²⁺/Mg²⁺ ions, protecting pipes and appliances' },
  bacteria:    { label: 'Bacterial Contamination',    cause: 'E. coli & coliforms pose serious health risks',           fix: 'UV sterilisation destroys 99.99% pathogens without chemicals' },
  fluoride:    { label: 'High Fluoride',              cause: 'Excess fluoride causes dental/skeletal fluorosis',         fix: 'Activated Alumina filter reduces fluoride below WHO limit of 1.5 mg/L' },
  arsenic:     { label: 'Arsenic Contamination',      cause: 'Arsenic above 0.01 mg/L is carcinogenic (WHO)',           fix: 'Arsenic removal media adsorbs As(III) & As(V) to safe levels' },
  ph:          { label: 'pH Imbalance',               cause: 'Acidic or alkaline water damages health and plumbing',     fix: 'Alkaline filter restores pH to the ideal 6.5–8.5 range (WHO GDWQ)' },
  salinity:    { label: 'High Salinity',              cause: 'High salt content makes water unpalatable and unsafe',     fix: 'RO membrane removes salts, reducing salinity below 500 mg/L' },
  heavyMetals: { label: 'Heavy Metal Contamination',  cause: 'Lead, mercury & cadmium accumulate in the body over time', fix: 'RO + specialised media removes heavy metals below WHO guideline values' },
};

function WhySection({ waterQuality, whyRecommended }) {
  // Collect parameters with non-normal status
  const detectedIssues = [];
  if (waterQuality && typeof waterQuality === 'object') {
    Object.entries(ISSUE_MAP).forEach(([key, meta]) => {
      const param = waterQuality[key];
      if (param && typeof param === 'object' && param.status && param.status !== 'normal') {
        detectedIssues.push({
          key,
          status: param.status,
          value: param.value,
          unit: param.unit,
          ...meta
        });
      }
    });
  }

  return (
    <div className="rec-why-section">
      <h4 className="rec-section-title">🤔 Why This Recommendation?</h4>

      {/* Summary sentence */}
      {whyRecommended && (
        <p className="rec-why-summary">{whyRecommended}</p>
      )}

      {/* Per-issue breakdown */}
      {detectedIssues.length > 0 && (
        <div className="rec-why-issues">
          {detectedIssues.map(issue => (
            <div key={issue.key} className={`rec-why-issue rec-why-issue--${issue.status}`}>
              <div className="rec-why-issue-header">
                <span className={`rec-why-issue-dot rec-why-issue-dot--${issue.status}`} />
                <span className="rec-why-issue-label">{issue.label}</span>
                {issue.value != null && (
                  <span className="rec-why-issue-value">
                    {typeof issue.value === 'number' && issue.value < 0.1
                      ? issue.value.toFixed(3)
                      : issue.value} {issue.unit}
                  </span>
                )}
              </div>
              <div className="rec-why-issue-body">
                <div className="rec-why-cause">⚠️ {issue.cause}</div>
                <div className="rec-why-fix">✅ {issue.fix}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {detectedIssues.length === 0 && (
        <p className="rec-why-all-clear">✅ No critical issues detected. A standard multi-stage system is recommended as a preventive measure per WHO guidelines.</p>
      )}
    </div>
  );
}

export default function RecommendationCard({ recommendation, location, waterQuality }) {
  if (!recommendation) return null;

  const {
    purifier,
    riskLevel,
    whoCompliance,
    bisCompliance,
    filtrationStages,
    explanation,
    whyRecommended,
    maintenanceTips,
    estimatedCostINR
  } = recommendation;

  return (
    <div className="result-card">
      <h3>💡 Recommended Filtration System</h3>

      {/* Location Tag */}
      {location && (
        <div className="location-badge">
          📍 {location}
        </div>
      )}

      {/* Compliance Badges */}
      <ComplianceBadges whoCompliance={whoCompliance} bisCompliance={bisCompliance} />

      {/* Risk Level Meter */}
      <RiskMeter riskLevel={riskLevel || 'medium'} />

      {/* Purifier Name */}
      <PurifierHighlight purifier={purifier} />

      {/* Why This Recommendation */}
      <WhySection waterQuality={waterQuality} whyRecommended={whyRecommended} />

      {/* Filtration Stages */}
      <FiltrationStages stages={filtrationStages} />

      {/* Explanation */}
      {explanation && (
        <div className="rec-explanation">
          <h4 className="rec-section-title">📝 Technical Explanation</h4>
          <p>{explanation}</p>
        </div>
      )}

      {/* Maintenance */}
      <MaintenanceTips tips={maintenanceTips} />

      {/* Cost */}
      <CostEstimate cost={estimatedCostINR} />

      {/* Disclaimer */}
      <p className="rec-disclaimer">
        ⚠️ Recommendations are based on WHO Drinking Water Guidelines (4th Edition) and BIS IS 10500:2012.
        Always conduct an on-site water test before final purchase. Consult a certified water treatment professional.
      </p>
    </div>
  );
}
