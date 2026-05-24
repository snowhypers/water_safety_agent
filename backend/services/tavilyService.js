/**
 * Tavily Search Service
 *
 * Provides real-time web search via Tavily API for:
 * - Enriching water quality data alongside Gemini
 * - Fetching clickable internet sources (research papers, govt reports)
 *
 * Requires TAVILY_API_KEY in backend/.env
 * Free key at: https://app.tavily.com/
 */

import axios from 'axios';

const TAVILY_API_URL = 'https://api.tavily.com/search';

/**
 * Check if Tavily is configured
 */
function isTavilyConfigured() {
  return !!process.env.TAVILY_API_KEY;
}

/**
 * Search water quality info using Tavily (runs alongside Gemini)
 * @param {string} location - Formatted location string
 * @returns {string} Combined search text or empty string
 */
export async function searchWithTavily(location) {
  if (!isTavilyConfigured()) {
    console.log('   Tavily: API key not set, skipping Tavily search');
    return '';
  }

  try {
    const query = `drinking water quality contamination ${location} India TDS hardness fluoride arsenic`;
    const response = await axios.post(
      TAVILY_API_URL,
      {
        api_key: process.env.TAVILY_API_KEY,
        query,
        search_depth: 'basic',
        max_results: 5,
        include_answer: true
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 20000
      }
    );

    const { answer, results } = response.data;
    let combined = '';
    if (answer) combined += `Tavily Summary: ${answer}\n\n`;
    (results || []).forEach((r, i) => {
      combined += `[${i + 1}] ${r.title}\n${r.content?.slice(0, 400) || ''}\n\n`;
    });

    return combined;
  } catch (error) {
    console.error('   Tavily search error:', error.message);
    return '';
  }
}

/**
 * Fetch up to 5 clickable internet sources for a location
 * @param {string} location - Formatted location string
 * @returns {Array<{title, url, snippet}>}
 */
export async function fetchInternetSources(location) {
  if (!isTavilyConfigured()) {
    console.log('   Tavily: API key not set, cannot fetch internet sources');
    return [];
  }

  try {
    const query = `drinking water quality report ${location} India government research site:gov.in OR site:cpcb.nic.in OR site:cgwb.gov.in OR site:who.int OR site:researchgate.net`;
    const response = await axios.post(
      TAVILY_API_URL,
      {
        api_key: process.env.TAVILY_API_KEY,
        query,
        search_depth: 'advanced',
        max_results: 5,
        include_answer: false
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 25000
      }
    );

    return (response.data.results || []).slice(0, 5).map(r => ({
      title: r.title || 'Untitled Source',
      url: r.url,
      snippet: (r.content || '').slice(0, 200)
    }));
  } catch (error) {
    console.error('   Tavily sources fetch error:', error.message);
    return [];
  }
}
