/**
 * LangGraph Water Quality Analysis Workflow
 *
 * Multi-node AI agent workflow:
 * 1. Location Analyzer   → formats & validates location
 * 2. Gemini+Tavily Search → fetches latest water quality data from both sources
 * 3. Qdrant Retriever    → retrieves RAG context
 * 4. Water Quality Analyzer → analyzes contamination (structured numeric JSON)
 * 5. Recommendation Generator → suggests filtration system
 * 6. Reference Generator → compiles citation list
 * 7. Internet Sources Fetcher → fetches up to 5 clickable real sources via Tavily
 */

import { StateGraph, END } from '@langchain/langgraph';
import { searchWaterQuality, analyzeWaterQuality, generateContent } from '../services/geminiService.js';
import { generateRecommendation } from '../services/nvidiaService.js';
import { retrieveDocuments } from '../services/qdrantService.js';
import { searchWithTavily, fetchInternetSources } from '../services/tavilyService.js';
import { REFERENCES_PROMPT } from '../prompts/systemPrompt.js';

// Define the graph state channels
const graphChannels = {
  location:          { value: (prev, next) => next ?? prev, default: () => ({}) },
  formattedLocation: { value: (prev, next) => next ?? prev, default: () => '' },
  webSearchResults:  { value: (prev, next) => next ?? prev, default: () => '' },
  ragContext:        { value: (prev, next) => next ?? prev, default: () => '' },
  waterQuality:      { value: (prev, next) => next ?? prev, default: () => null },
  recommendation:    { value: (prev, next) => next ?? prev, default: () => null },
  references:        { value: (prev, next) => next ?? prev, default: () => [] },
  internetSources:   { value: (prev, next) => next ?? prev, default: () => [] },
  error:             { value: (prev, next) => next ?? prev, default: () => null }
};

/**
 * Node 1: Location Analyzer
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
 * Node 2: Gemini + Tavily Web Search
 * Runs both Gemini and Tavily in parallel for richer data
 */
async function geminiWebSearch(state) {
  console.log('🌐 Node 2: Searching water quality data (Gemini + Tavily)...');

  // Run both searches in parallel
  const [geminiResults, tavilyResults] = await Promise.allSettled([
    searchWaterQuality(state.formattedLocation),
    searchWithTavily(state.formattedLocation)
  ]);

  const geminiText = geminiResults.status === 'fulfilled' ? geminiResults.value : '';
  const tavilyText = tavilyResults.status === 'fulfilled' ? tavilyResults.value : '';

  let combined = '';
  if (geminiText) combined += `=== GEMINI SEARCH RESULTS ===\n${geminiText}\n\n`;
  if (tavilyText) combined += `=== TAVILY SEARCH RESULTS ===\n${tavilyText}`;
  if (!combined) combined = `No web data retrieved for ${state.formattedLocation}. Using regional knowledge.`;

  console.log('   Gemini + Tavily search complete');
  return { webSearchResults: combined };
}

/**
 * Node 3: Qdrant Retriever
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
 * Node 7: Internet Sources Fetcher
 * Fetches up to 5 real clickable internet sources via Tavily
 */
async function internetSourcesFetcher(state) {
  console.log('🔗 Node 7: Fetching internet sources...');
  const sources = await fetchInternetSources(state.formattedLocation);
  console.log(`   ${sources.length} internet sources fetched`);
  return { internetSources: sources };
}

/**
 * Build and compile the LangGraph workflow
 */
export function buildWaterGraph() {
  const graph = new StateGraph({ channels: graphChannels });

  graph.addNode('locationAnalyzer',       locationAnalyzer);
  graph.addNode('geminiWebSearch',         geminiWebSearch);
  graph.addNode('qdrantRetriever',         qdrantRetriever);
  graph.addNode('waterQualityAnalyzer',    waterQualityAnalyzer);
  graph.addNode('recommendationGenerator', recommendationGenerator);
  graph.addNode('referenceGenerator',      referenceGenerator);
  graph.addNode('internetSourcesFetcher',  internetSourcesFetcher);

  graph.setEntryPoint('locationAnalyzer');
  graph.addEdge('locationAnalyzer',       'geminiWebSearch');
  graph.addEdge('geminiWebSearch',         'qdrantRetriever');
  graph.addEdge('qdrantRetriever',         'waterQualityAnalyzer');
  graph.addEdge('waterQualityAnalyzer',    'recommendationGenerator');
  graph.addEdge('recommendationGenerator', 'referenceGenerator');
  graph.addEdge('referenceGenerator',      'internetSourcesFetcher');
  graph.addEdge('internetSourcesFetcher',  END);

  return graph.compile();
}

/**
 * Run the water quality analysis workflow
 */
export async function runWaterAgent(locationData) {
  console.log('\n🚰 Starting Water Filtration Agent Workflow...\n');
  const workflow = buildWaterGraph();

  const result = await workflow.invoke({ location: locationData });

  console.log('\n✅ Workflow complete!\n');

  return {
    location:        result.formattedLocation,
    waterQuality:    result.waterQuality,
    recommendation:  result.recommendation,
    references:      result.references,
    internetSources: result.internetSources
  };
}
