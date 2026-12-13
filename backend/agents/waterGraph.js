/**
 * LangGraph Water Quality Analysis Workflow
 *
 * Multi-node AI agent workflow (Tavily + NVIDIA NIM + Local RAG):
 * 1. Location Analyzer       → formats & validates location
 * 2. Tavily Web Search       → fetches latest water quality data
 * 3. Local RAG Retriever     → loads WHO/BIS/CGWB/CPCB reference context from memory
 * 4. Water Quality Analyzer  → analyzes contamination via NVIDIA NIM (structured numeric JSON)
 * 5. Recommendation Generator → suggests filtration system via NVIDIA NIM
 * 6. Reference Generator     → compiles citation list via NVIDIA NIM
 * 7. Internet Sources Fetcher → fetches up to 5 clickable real sources via Tavily
 */

import { StateGraph, END } from '@langchain/langgraph';
import {
  analyzeWaterQualityWithNim,
  generateRecommendation,
  generateReferencesWithNim
} from '../services/nvidiaService.js';
import { getLocalRagContext } from '../rag/localRag.js';
import { searchWithTavily, fetchInternetSources } from '../services/tavilyService.js';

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
 * Node 2: Tavily Web Search
 */
async function tavilyWebSearch(state) {
  console.log('🌐 Node 2: Searching water quality data (Tavily)...');
  const tavilyText = await searchWithTavily(state.formattedLocation);

  const combined = tavilyText
    ? `=== TAVILY SEARCH RESULTS ===\n${tavilyText}`
    : `No web data retrieved for ${state.formattedLocation}. Using regional knowledge.`;

  console.log('   Tavily search complete');
  return { webSearchResults: combined };
}

/**
 * Node 3: Local In-Memory RAG Retriever
 */
async function localRagRetriever() {
  console.log('📚 Node 3: Loading local reference documents...');
  const context = getLocalRagContext();
  console.log('   Local RAG context loaded');
  return { ragContext: context };
}

/**
 * Node 4: Water Quality Analyzer (NVIDIA NIM)
 */
async function waterQualityAnalyzer(state) {
  console.log('🧪 Node 4: Analyzing water quality (NVIDIA NIM)...');
  const analysis = await analyzeWaterQualityWithNim(
    state.formattedLocation,
    state.webSearchResults,
    state.ragContext
  );
  console.log('   Analysis complete');
  return { waterQuality: analysis };
}

/**
 * Node 5: Recommendation Generator (NVIDIA NIM)
 */
async function recommendationGenerator(state) {
  console.log('💡 Node 5: Generating recommendation (NVIDIA NIM)...');
  const rec = await generateRecommendation(
    state.formattedLocation,
    state.waterQuality,
    state.ragContext
  );
  console.log('   Recommendation generated');
  return { recommendation: rec };
}

/**
 * Node 6: Reference Generator (NVIDIA NIM)
 */
async function referenceGenerator(state) {
  console.log('📖 Node 6: Compiling references (NVIDIA NIM)...');
  const refs = await generateReferencesWithNim(state.formattedLocation, state.waterQuality);
  console.log(`   ${refs.length} references compiled`);
  return { references: refs };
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

  graph.addNode('locationAnalyzer',        locationAnalyzer);
  graph.addNode('tavilyWebSearch',         tavilyWebSearch);
  graph.addNode('localRagRetriever',       localRagRetriever);
  graph.addNode('waterQualityAnalyzer',    waterQualityAnalyzer);
  graph.addNode('recommendationGenerator', recommendationGenerator);
  graph.addNode('referenceGenerator',      referenceGenerator);
  graph.addNode('internetSourcesFetcher',  internetSourcesFetcher);

  graph.setEntryPoint('locationAnalyzer');
  graph.addEdge('locationAnalyzer',        'tavilyWebSearch');
  graph.addEdge('tavilyWebSearch',         'localRagRetriever');
  graph.addEdge('localRagRetriever',       'waterQualityAnalyzer');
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
