/**
 * LangGraph Water Quality Analysis Workflow
 * 
 * Implements a multi-node AI agent workflow:
 * 1. Location Analyzer → formats and validates location
 * 2. Gemini Web Search → fetches latest water quality data
 * 3. Qdrant Retriever → retrieves RAG context
 * 4. Water Quality Analyzer → analyzes contamination
 * 5. Recommendation Generator → suggests filtration system
 * 6. Reference Generator → compiles sources
 */

import { StateGraph, END } from '@langchain/langgraph';
import { searchWaterQuality, analyzeWaterQuality, generateContent } from '../services/geminiService.js';
import { generateRecommendation } from '../services/nvidiaService.js';
import { retrieveDocuments } from '../services/qdrantService.js';
import { REFERENCES_PROMPT } from '../prompts/systemPrompt.js';

// Define the graph state channels
const graphChannels = {
  location: { value: (prev, next) => next ?? prev, default: () => ({}) },
  formattedLocation: { value: (prev, next) => next ?? prev, default: () => '' },
  webSearchResults: { value: (prev, next) => next ?? prev, default: () => '' },
  ragContext: { value: (prev, next) => next ?? prev, default: () => '' },
  waterQuality: { value: (prev, next) => next ?? prev, default: () => null },
  recommendation: { value: (prev, next) => next ?? prev, default: () => null },
  references: { value: (prev, next) => next ?? prev, default: () => [] },
  error: { value: (prev, next) => next ?? prev, default: () => null }
};

/**
 * Node 1: Location Analyzer
 * Formats and validates the incoming location data
 */
async function locationAnalyzer(state) {
  console.log('🔍 Node 1: Analyzing location...');
  const { location } = state;
  const parts = [
    location.specificLocation,
    location.village,
    location.city,
    location.district,
    location.state
  ].filter(Boolean);

  let formatted = parts.join(', ');
  if (location.pinCode) formatted += ` - ${location.pinCode}`;

  console.log(`   Location: ${formatted}`);
  return { formattedLocation: formatted };
}

/**
 * Node 2: Gemini Web Search
 * Searches for latest water quality data using Gemini API
 */
async function geminiWebSearch(state) {
  console.log('🌐 Node 2: Searching water quality data...');
  const results = await searchWaterQuality(state.formattedLocation);
  console.log('   Web search complete');
  return { webSearchResults: results };
}

/**
 * Node 3: Qdrant Retriever
 * Retrieves relevant documents from the RAG pipeline
 */
async function qdrantRetriever(state) {
  console.log('📚 Node 3: Retrieving RAG context...');
  const query = `drinking water quality ${state.formattedLocation} contamination filtration India`;
  const context = await retrieveDocuments(query);
  console.log('   RAG retrieval complete');
  return { ragContext: context };
}

/**
 * Node 4: Water Quality Analyzer
 * Analyzes water quality issues based on all gathered data
 */
async function waterQualityAnalyzer(state) {
  console.log('🧪 Node 4: Analyzing water quality...');
  const analysis = await analyzeWaterQuality(
    state.formattedLocation,
    state.webSearchResults,
    state.ragContext
  );
  console.log('   Analysis complete');
  return { waterQuality: analysis };
}

/**
 * Node 5: Recommendation Generator
 * Generates filtration system recommendation using NVIDIA NIM
 */
async function recommendationGenerator(state) {
  console.log('💡 Node 5: Generating recommendation...');
  const rec = await generateRecommendation(
    state.formattedLocation,
    state.waterQuality,
    state.ragContext
  );
  console.log('   Recommendation generated');
  return { recommendation: rec };
}

/**
 * Node 6: Reference Generator
 * Compiles references and sources
 */
async function referenceGenerator(state) {
  console.log('📖 Node 6: Compiling references...');
  try {
    const prompt = REFERENCES_PROMPT(state.formattedLocation, state.waterQuality);
    const result = await generateContent(prompt);
    let clean = result.trim();
    if (clean.startsWith('```')) {
      clean = clean.replace(/```json?\n?/g, '').replace(/```\n?/g, '');
    }
    const refs = JSON.parse(clean);
    console.log(`   ${refs.length} references compiled`);
    return { references: refs };
  } catch (error) {
    console.error('   Reference generation error:', error.message);
    return {
      references: [
        'WHO Guidelines for Drinking-water Quality (4th Edition)',
        'BIS IS 10500:2012 - Indian Standard for Drinking Water',
        'Central Ground Water Board (CGWB) - Water Quality Reports',
        'Central Pollution Control Board (CPCB) - Water Quality Data',
        'Ministry of Jal Shakti - National Water Quality Reports'
      ]
    };
  }
}
/**
 * Build and compile the LangGraph workflow
 * @returns {CompiledGraph} Compiled LangGraph workflow
 */
export function buildWaterGraph() {
  const graph = new StateGraph({ channels: graphChannels });

  // Add nodes
  graph.addNode('locationAnalyzer', locationAnalyzer);
  graph.addNode('geminiWebSearch', geminiWebSearch);
  graph.addNode('qdrantRetriever', qdrantRetriever);
  graph.addNode('waterQualityAnalyzer', waterQualityAnalyzer);
  graph.addNode('recommendationGenerator', recommendationGenerator);
  graph.addNode('referenceGenerator', referenceGenerator);

  // Define edges (sequential workflow)
  graph.setEntryPoint('locationAnalyzer');
  graph.addEdge('locationAnalyzer', 'geminiWebSearch');
  graph.addEdge('geminiWebSearch', 'qdrantRetriever');
  graph.addEdge('qdrantRetriever', 'waterQualityAnalyzer');
  graph.addEdge('waterQualityAnalyzer', 'recommendationGenerator');
  graph.addEdge('recommendationGenerator', 'referenceGenerator');
  graph.addEdge('referenceGenerator', END);

  return graph.compile();
}

/**
 * Run the water quality analysis workflow
 * @param {Object} locationData - User-provided location data
 * @returns {Object} Complete analysis results
 */
export async function runWaterAgent(locationData) {
  console.log('\n🚰 Starting Water Filtration Agent Workflow...\n');
  const workflow = buildWaterGraph();

  const result = await workflow.invoke({
    location: locationData
  });

  console.log('\n✅ Workflow complete!\n');

  return {
    location: result.formattedLocation,
    waterQuality: result.waterQuality,
    recommendation: result.recommendation,
    references: result.references
  };
}
