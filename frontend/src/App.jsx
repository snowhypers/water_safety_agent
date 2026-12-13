/**
 * App.jsx - Main Application Component
 * 
 * AI Drinking Water Filtration Agent for India
 * Manages global state, API calls, and renders all sections.
 */

import { useState } from 'react';
import LocationForm from './components/LocationForm';
import WaterQualityCard from './components/WaterQualityCard';
import RecommendationCard from './components/RecommendationCard';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import { runWaterAgent } from './services/api';
import './index.css';

export default function App() {
  // Application state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [activeSection, setActiveSection] = useState(null); // 'quality' | 'recommendation'

  /**
   * Handle form submission — runs the AI agent
   */
  async function handleSubmit(locationData) {
    setLoading(true);
    setError(null);
    setResults(null);
    setActiveSection(null);

    try {
      const response = await runWaterAgent(locationData);
      if (response.success) {
        setResults(response.data);
        setActiveSection('quality'); // Show quality results first
      } else {
        setError(response.error || 'Unknown error occurred');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /**
   * Handle retry after error
   */
  function handleRetry() {
    setError(null);
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <span className="header-eyebrow">💧 WATER SAFETY INTELLIGENCE • INDIA</span>
          <h1>AI Drinking Water Filtration Agent</h1>
          <p>Analyze drinking water quality for any Indian location &amp; get personalized, WHO &amp; BIS-compliant filtration recommendations.</p>
          <div className="header-pills">
            <span className="header-pill">WHO 4th Ed.</span>
            <span className="header-pill">BIS IS 10500:2012</span>
            <span className="header-pill">CGWB &amp; CPCB</span>
          </div>
        </div>
        <div className="header-badge" aria-hidden="true">🚰</div>
      </header>

      {/* Location Input Form */}
      <LocationForm
        onSubmit={handleSubmit}
        loading={loading}
        hasResults={!!results}
      />

      {/* Error Display */}
      {error && <ErrorMessage message={error} onRetry={handleRetry} />}

      {/* Loading State */}
      {loading && <LoadingSpinner />}

      {/* Results Section */}
      {results && !loading && (
        <div className="results-section">
          {/* Section Toggle Buttons */}
          <div className="form-card">
            <h2>📊 Analysis Results</h2>
            <div className="button-group">
              <button
                className={`btn ${activeSection === 'quality' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveSection('quality')}
              >
                🧪 Check Water Quality
              </button>
              <button
                className={`btn ${activeSection === 'recommendation' ? 'btn-accent' : 'btn-secondary'}`}
                onClick={() => setActiveSection('recommendation')}
              >
                💡 Check Recommendation
              </button>
            </div>
          </div>

          {/* Water Quality Section */}
          {activeSection === 'quality' && (
            <WaterQualityCard
              data={results.waterQuality}
              location={results.location}
              internetSources={results.internetSources}
            />
          )}

          {/* Recommendation Section */}
          {activeSection === 'recommendation' && (
            <RecommendationCard
              recommendation={results.recommendation}
              location={results.location}
              waterQuality={results.waterQuality}
            />
          )}
        </div>
      )}
    </div>
  );
}
