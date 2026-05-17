/**
 * NVIDIA NIM API Service
 * 
 * Handles interactions with NVIDIA NIM API for:
 * - Advanced reasoning and recommendation generation
 * - Uses NVIDIA's hosted LLM endpoints
 */

import axios from 'axios';
import { SYSTEM_PROMPT } from '../prompts/systemPrompt.js';

// NVIDIA NIM API configuration
const NIM_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

/**
 * Generate a recommendation using NVIDIA NIM API
 * 
 * @param {string} location - Formatted location string
 * @param {Object} waterAnalysis - Water quality analysis object
 * @param {string} ragContext - RAG-retrieved document context
 * @returns {Object} Recommendation with purifier, explanation, and whyRecommended
 */
export async function generateRecommendation(location, waterAnalysis, ragContext) {
  try {
    if (!process.env.NVIDIA_NIM_API_KEY) {
      console.warn('NVIDIA_NIM_API_KEY not set, using fallback recommendation logic');
      return generateFallbackRecommendation(location, waterAnalysis);
    }

    const userPrompt = `Based on the water quality analysis for ${location}, India, recommend the best water filtration system.

Water Quality Analysis:
${JSON.stringify(waterAnalysis, null, 2)}

Additional Reference Context:
${ragContext}

Provide your recommendation in the following JSON format ONLY:
{
  "purifier": "Specific recommended filtration system",
  "explanation": "Detailed explanation of how each component addresses the identified water quality issues",
  "whyRecommended": "Summary of why this particular combination is the best choice"
}

Recommendation Rules:
- High TDS (>500 mg/L) → Must include RO
- Bacterial risk → Must include UV
- Hard water (>200 mg/L CaCO3) → Include Water Softener
- Low pH (<6.5) → Include Alkaline filter
- High sediment → Include Sediment pre-filter
- Fluoride (>1.5 mg/L) → Include Activated Alumina
- Arsenic → Include Arsenic removal
- Multiple issues → Multi-stage system (RO + UV + UF)

Return ONLY valid JSON.`;

    const response = await axios.post(
      NIM_API_URL,
      {
        model: 'meta/llama-3.1-8b-instruct',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 1024,
        top_p: 0.9
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.NVIDIA_NIM_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    const content = response.data.choices[0].message.content.trim();
    
    // Clean up response
    let cleanJson = content;
    if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/```json?\n?/g, '').replace(/```\n?/g, '');
    }

    return JSON.parse(cleanJson);
  } catch (error) {
    console.error('NVIDIA NIM API error:', error.message);
    // Fallback to rule-based recommendation
    return generateFallbackRecommendation(location, waterAnalysis);
  }
}

/**
 * Fallback recommendation generator using rule-based logic
 * Used when NVIDIA NIM API is unavailable
 * 
 * @param {string} location - Location string
 * @param {Object} analysis - Water quality analysis
 * @returns {Object} Recommendation object
 */
function generateFallbackRecommendation(location, analysis) {
  const issues = [];
  const components = [];
  const explanations = [];

  // Analyze each parameter and build recommendation
  const analysisText = JSON.stringify(analysis).toLowerCase();

  // Check for high TDS
  if (analysisText.includes('high tds') || analysisText.includes('tds') && analysisText.match(/\d{3,}/)) {
    issues.push('High TDS levels');
    components.push('RO (Reverse Osmosis)');
    explanations.push('RO membrane effectively reduces TDS by removing dissolved salts and minerals, bringing water within safe drinking limits (< 500 mg/L as per BIS standards).');
  }

  // Check for hardness
  if (analysisText.includes('hard') || analysisText.includes('calcium') || analysisText.includes('magnesium')) {
    issues.push('Hard water');
    components.push('Water Softener');
    explanations.push('An external water softener protects the RO membrane from scaling caused by calcium and magnesium ions, extending the life of the purification system.');
  }

  // Check for bacteria
  if (analysisText.includes('bacteri') || analysisText.includes('coliform') || analysisText.includes('e.coli') || analysisText.includes('contamination')) {
    issues.push('Bacterial contamination risk');
    components.push('UV (Ultraviolet)');
    explanations.push('UV purification eliminates harmful bacteria, viruses, and other microorganisms without adding chemicals to the water.');
  }

  // Check for fluoride
  if (analysisText.includes('fluoride') && (analysisText.includes('high') || analysisText.includes('exceed'))) {
    issues.push('Fluoride contamination');
    components.push('Activated Alumina Filter');
    explanations.push('Activated alumina effectively removes excess fluoride, reducing it below the BIS acceptable limit of 1.0 mg/L.');
  }

  // Check for arsenic
  if (analysisText.includes('arsenic') && (analysisText.includes('high') || analysisText.includes('risk') || analysisText.includes('concern'))) {
    issues.push('Arsenic contamination');
    components.push('Arsenic Removal Filter');
    explanations.push('Specialized arsenic removal media reduces arsenic levels below the WHO guideline of 10 µg/L.');
  }

  // Check for pH
  if (analysisText.includes('low ph') || analysisText.includes('acidic')) {
    issues.push('Low pH / Acidic water');
    components.push('Alkaline Filter');
    explanations.push('Alkaline filter restores pH balance after RO purification, bringing water to a healthy pH range of 7.0-8.5.');
  }

  // Default if no specific issues detected
  if (components.length === 0) {
    components.push('RO + UV + UF');
    explanations.push('A comprehensive RO + UV + UF system provides multi-stage purification suitable for most Indian water conditions.');
  }

  // Always add alkaline if RO is included (RO reduces pH)
  if (components.includes('RO (Reverse Osmosis)') && !components.includes('Alkaline Filter')) {
    components.push('Alkaline Filter');
    explanations.push('Post-RO alkaline cartridge restores mineral balance and pH that gets reduced during reverse osmosis.');
  }

  return {
    purifier: components.join(' + '),
    explanation: explanations.join('\n\n'),
    whyRecommended: `Based on the water quality analysis for ${location}, the recommended system addresses ${issues.length > 0 ? issues.join(', ') : 'general water quality concerns'}. This combination ensures comprehensive purification covering the specific contamination profile of the area, providing safe and healthy drinking water as per WHO and BIS IS 10500:2012 standards.`
  };
}
