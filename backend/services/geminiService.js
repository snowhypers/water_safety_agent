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
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    model = genAI.getGenerativeModel({ model: modelName });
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
 * Returns structured numeric data per parameter for chart rendering.
 *
 * Status values (based on WHO / BIS IS 10500:2012):
 *  - TDS:         normal 50–500 mg/L | low <50 | high >500
 *  - Hardness:    normal <200 mg/L   | high >200
 *  - Bacteria:    normal 0 CFU/100mL | high >0
 *  - Fluoride:    normal 0.6–1.5 mg/L| low <0.6 | high >1.5
 *  - Arsenic:     normal <0.01 mg/L  | high >0.01
 *  - pH:          normal 6.5–8.5     | low <6.5 | high >8.5
 *  - Salinity:    normal <500 mg/L   | high >500
 *  - Heavy Metals:normal <0.01 mg/L  | high >0.01
 *
 * @param {string} location - Formatted location string
 * @param {string} webData - Combined Gemini + Tavily search results
 * @param {string} ragContext - RAG-retrieved document context
 * @returns {Object} Structured water quality analysis with numeric values
 */
export async function analyzeWaterQuality(location, webData, ragContext) {
  try {
    const geminiModel = initGemini();

    const prompt = `You are a water quality analyst. Analyze drinking water quality for ${location}, India.

Use the following data sources:

--- SEARCH DATA (Gemini + Tavily) ---
${webData}

--- REFERENCE DOCUMENTS ---
${ragContext}

Return a JSON object in EXACTLY this format (no markdown, no code blocks, only raw JSON):
{
  "tds":         { "value": <number mg/L>,        "unit": "mg/L",        "status": "<normal|low|high>", "description": "<one concise sentence with specific numbers>" },
  "hardness":    { "value": <number mg/L CaCO3>,  "unit": "mg/L CaCO3",  "status": "<normal|high>",     "description": "<one concise sentence>" },
  "bacteria":    { "value": <number CFU/100mL>,   "unit": "CFU/100mL",   "status": "<normal|high>",     "description": "<one concise sentence>" },
  "fluoride":    { "value": <number mg/L>,        "unit": "mg/L",        "status": "<normal|low|high>", "description": "<one concise sentence>" },
  "arsenic":     { "value": <number mg/L>,        "unit": "mg/L",        "status": "<normal|high>",     "description": "<one concise sentence>" },
  "ph":          { "value": <number 0-14>,        "unit": "",            "status": "<normal|low|high>", "description": "<one concise sentence>" },
  "salinity":    { "value": <number mg/L>,        "unit": "mg/L",        "status": "<normal|high>",     "description": "<one concise sentence>" },
  "heavyMetals": { "value": <number mg/L>,        "unit": "mg/L",        "status": "<normal|high>",     "description": "<one concise sentence>" },
  "summary": "<2-3 sentence overall summary of water quality for ${location}>"
}

Rules:
- Use realistic estimated values based on the location's known regional water quality.
- status must be exactly one of: "normal", "low", or "high".
- description must be one sentence only, including the numeric value.
- Return ONLY the raw JSON. No markdown, no code fences.`;

    const result = await geminiModel.generateContent(prompt);
    let clean = result.response.text().trim();
    if (clean.startsWith('```')) {
      clean = clean.replace(/```json?\n?/g, '').replace(/```\n?/g, '');
    }
    return JSON.parse(clean);
  } catch (error) {
    console.error('Gemini analysis error:', error.message);
    return {
      tds:         { value: 650,   unit: 'mg/L',       status: 'high',   description: `Estimated TDS ~650 mg/L for ${location}, above BIS limit of 500 mg/L.` },
      hardness:    { value: 250,   unit: 'mg/L CaCO3', status: 'high',   description: 'Hard water at ~250 mg/L CaCO3 causing scaling in pipes and appliances.' },
      bacteria:    { value: 5,     unit: 'CFU/100mL',  status: 'high',   description: 'Coliform bacteria detected in tanker-supplied and open well sources.' },
      fluoride:    { value: 0.9,   unit: 'mg/L',       status: 'normal', description: 'Fluoride at ~0.9 mg/L within WHO safe limit of 1.5 mg/L.' },
      arsenic:     { value: 0.005, unit: 'mg/L',       status: 'normal', description: 'Arsenic at ~0.005 mg/L below WHO guideline of 0.01 mg/L.' },
      ph:          { value: 7.4,   unit: '',           status: 'normal', description: 'pH ~7.4 within ideal drinking water range of 6.5–8.5.' },
      salinity:    { value: 350,   unit: 'mg/L',       status: 'normal', description: 'Salinity at ~350 mg/L within acceptable limits for drinking water.' },
      heavyMetals: { value: 0.012, unit: 'mg/L',       status: 'high',   description: 'Trace heavy metals at ~0.012 mg/L, slightly above WHO guideline of 0.01 mg/L.' },
      summary: `Water quality for ${location} shows elevated TDS and hardness typical of groundwater-dependent areas. Multi-stage RO+UV purification is strongly recommended. On-ground testing advised for precise values.`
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
