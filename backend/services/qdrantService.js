/**
 * Qdrant Vector Database Service
 * 
 * Handles vector DB connection, document storage, and semantic search.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { QdrantClient } from '@qdrant/js-client-rest';

const COLLECTION_NAME = process.env.QDRANT_COLLECTION || 'water-quality-docs';
const VECTOR_SIZE = 3072; // gemini-embedding-001 dimension

let qdrantClient = null;
let embeddingModel = null;

function getQdrantClient() {
  if (!qdrantClient) {
    const url = process.env.QDRANT_URL || 'http://localhost:6333';
    const apiKey = process.env.QDRANT_API_KEY || undefined;
    qdrantClient = new QdrantClient({ url, ...(apiKey && { apiKey }) });
  }
  return qdrantClient;
}

function getEmbeddingModel() {
  if (!embeddingModel) {
    if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY required for embeddings');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    embeddingModel = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
    const modelName = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';
    embeddingModel = genAI.getGenerativeModel({ model: modelName });
  }
  return embeddingModel;
}

async function generateEmbedding(text) {
  const model = getEmbeddingModel();
  const result = await model.embedContent(text);
  return result.embedding.values;
}

export async function initializeCollection() {
  try {
    const client = getQdrantClient();
    const collections = await client.getCollections();
    const exists = collections.collections.some(c => c.name === COLLECTION_NAME);
    if (!exists) {
      await client.createCollection(COLLECTION_NAME, { vectors: { size: VECTOR_SIZE, distance: 'Cosine' } });
      console.log(`Created Qdrant collection: ${COLLECTION_NAME}`);
    }
    return true;
  } catch (error) {
    console.error('Qdrant init error:', error.message);
    return false;
  }
}

export async function storeDocuments(documents) {
  const client = getQdrantClient();
  let pointId = Date.now();
  const batchSize = 10;
  for (let i = 0; i < documents.length; i += batchSize) {
    const batch = documents.slice(i, i + batchSize);
    const points = [];
    for (const doc of batch) {
      const embedding = await generateEmbedding(doc.text);
      points.push({
        id: pointId++,
        vector: embedding,
        payload: { text: doc.text, source: doc.metadata?.source || 'unknown', category: doc.metadata?.category || 'general', ...doc.metadata }
      });
    }
    await client.upsert(COLLECTION_NAME, { wait: true, points });
    console.log(`  Stored batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(documents.length / batchSize)}`);
  }
  console.log(`Stored ${documents.length} documents in Qdrant`);
}

export async function retrieveDocuments(query, limit = 5) {
  try {
    const client = getQdrantClient();
    const queryEmbedding = await generateEmbedding(query);
    const results = await client.search(COLLECTION_NAME, { vector: queryEmbedding, limit, with_payload: true });
    if (results.length === 0) return 'No specific documents found in the knowledge base.';
    return results.map((r, i) => `[Source: ${r.payload.source} | Score: ${(r.score * 100).toFixed(1)}%]\n${r.payload.text}`).join('\n\n---\n\n');
  } catch (error) {
    console.error('Qdrant retrieval error:', error.message);
    return 'Unable to retrieve documents from vector database. Using general knowledge.';
  }
}

export async function checkQdrantStatus() {
  try {
    const client = getQdrantClient();
    const collections = await client.getCollections();
    const exists = collections.collections.some(c => c.name === COLLECTION_NAME);
    if (exists) {
      const info = await client.getCollection(COLLECTION_NAME);
      return { connected: true, collectionExists: true, documentCount: info.points_count || 0 };
    }
    return { connected: true, collectionExists: false, documentCount: 0 };
  } catch (error) {
    return { connected: false, collectionExists: false, documentCount: 0, error: error.message };
  }
}





