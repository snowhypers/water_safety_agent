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
        <div className="header-icon">🚰</div>
        <h1>AI Drinking Water Filtration Agent</h1>
        <p>Analyze water quality for any Indian location &amp; get AI-powered filtration recommendations</p>
      </header>

      {/* Location Input Form */}
      <LocationForm
        onSubmit={handleSubmit}
        loading={loading}
        hasResults={!!results}
      />

      {/* Interactive Map */}
      <div style={{ marginTop: '2rem', marginBottom: '2rem' }}>
        <iframe 
          src="/map.html" 
          width="100%" 
          height="600" 
          style={{ border: 'none', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', background: '#111827' }}
          title="India Water Quality Map"
        />
      </div>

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
