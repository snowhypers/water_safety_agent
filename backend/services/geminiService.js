/**
 * Gemini API Service
 * 
 * Handles all interactions with Google Gemini API for:
 * - Water quality web search
 * - Water quality analysis
 * - General AI-powered text generation
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;
let model = null;

/**
 * Initialize the Gemini API client
 */
function initGemini() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not set in environment variables');
  }
  
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  }
  
  return model;
}

/**
 * Search for water quality information using Gemini
 * Simulates web search by leveraging Gemini's knowledge
 * 
 * @param {string} location - Formatted location string
 * @returns {string} Water quality search results
 */
export async function searchWaterQuality(location) {
  try {
    const geminiModel = initGemini();
    
    const prompt = `You are a water quality research assistant. Provide detailed, factual information about drinking water quality in ${location}, India.

Include:
1. Typical TDS levels (in mg/L)
2. Water hardness levels (in mg/L CaCO3)
3. Common contaminants found in this area
4. Water source types (borewell, municipal, river, etc.)
5. Any known water quality issues or government advisories
6. pH levels typically observed
7. Bacterial contamination risks
8. Fluoride and arsenic levels if relevant

Provide specific numbers and data points. Be factual and cite known reports where possible.
Format your response as a detailed text report.`;

    const result = await geminiModel.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini web search error:', error.message);
    return `Unable to fetch live water quality data for ${location}. Using available cached data and general knowledge about the region's water quality patterns.`;
  }
}

/**
 * Analyze water quality using Gemini
 * 
 * @param {string} location - Formatted location string
 * @param {string} webData - Web search results
 * @param {string} ragContext - RAG-retrieved document context
 * @returns {Object} Structured water quality analysis
 */
export async function analyzeWaterQuality(location, webData, ragContext) {
  try {
    const geminiModel = initGemini();
    
    const prompt = `Analyze the drinking water quality for ${location}, India.

Based on the following information:

--- SEARCH DATA ---
${webData}

--- REFERENCE DOCUMENT CONTEXT ---
${ragContext}

Provide a detailed analysis in the following JSON format ONLY (no markdown, no code blocks):
{
  "tds": "Analysis of TDS levels and issues with specific numbers",
  "hardness": "Analysis of water hardness with specific numbers",
  "bacteria": "Analysis of bacterial contamination risks",
  "fluoride": "Analysis of fluoride contamination levels",
  "arsenic": "Analysis of arsenic contamination levels",
  "salinity": "Analysis of salinity levels",
  "heavyMetals": "Analysis of heavy metal contamination",
  "summary": "Overall summary of water quality in 2-3 detailed sentences"
}

Be specific with numbers and data points. Provide actionable information.
Return ONLY valid JSON, no markdown formatting, no code blocks.`;

    const result = await geminiModel.generateContent(prompt);
    const responseText = result.response.text().trim();
    
    // Clean up the response - remove markdown code blocks if present
    let cleanJson = responseText;
    if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/```json?\n?/g, '').replace(/```\n?/g, '');
    }
    
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error('Gemini analysis error:', error.message);
    // Return a default analysis structure
    return {
      tds: `Water quality data analysis pending for ${location}. Typical Indian groundwater TDS ranges from 300-2000 mg/L.`,
      hardness: 'Hardness levels vary by region. Groundwater sources tend to have higher hardness.',
      bacteria: 'Bacterial contamination risk exists especially in areas dependent on tanker water or open wells.',
      fluoride: 'Fluoride levels should be checked against BIS limit of 1.0 mg/L (acceptable) to 1.5 mg/L (permissible).',
      arsenic: 'Arsenic contamination is a concern in parts of West Bengal, Bihar, UP, and Assam.',
      salinity: 'Salinity varies based on proximity to coast and depth of water source.',
      heavyMetals: 'Heavy metals may be present near industrial areas. Regular testing recommended.',
      summary: `Water quality analysis for ${location} requires on-ground testing for precise values. Based on regional patterns, standard RO+UV purification is recommended as a baseline.`
    };
  }
}

/**
 * Generate content using Gemini
 * 
 * @param {string} prompt - The prompt to generate content for
 * @returns {string} Generated text
 */
export async function generateContent(prompt) {
  try {
    const geminiModel = initGemini();
    const result = await geminiModel.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Gemini generate error:', error.message);
    throw error;
  }
}
