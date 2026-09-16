/**
 * RAG Ingestion Pipeline
 * 
 * Ingests documents into Qdrant vector database:
 * 1. Loads PDFs and text files from rag-docs/ directory
 * 2. Splits into chunks
 * 3. Generates embeddings via Google Generative AI
 * 4. Stores in Qdrant collection
 * 
 * Usage: node rag/ingest.js
 */

import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeCollection, storeDocuments } from '../services/qdrantService.js';
import { sampleDocuments } from './sampleData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env from backend directory
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Look for rag-docs inside backend/ first, then root as fallback
const RAG_DOCS_DIR = fs.existsSync(path.join(__dirname, '..', 'rag-docs'))
  ? path.join(__dirname, '..', 'rag-docs')
  : path.join(__dirname, '..', '..', 'rag-docs');

/**
 * Simple text chunker
 * Splits text into overlapping chunks
 */
function chunkText(text, chunkSize = 1000, overlap = 200) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end));
    start += chunkSize - overlap;
  }
  return chunks;
}

/**
 * Load text files from rag-docs directory
 */
function loadTextFiles() {
  const documents = [];

  if (!fs.existsSync(RAG_DOCS_DIR)) {
    console.log('rag-docs directory not found, using sample data only');
    return documents;
  }

  const files = fs.readdirSync(RAG_DOCS_DIR).filter(f =>
    f.endsWith('.txt') || f.endsWith('.md')
  );

  for (const file of files) {
    const filePath = path.join(RAG_DOCS_DIR, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    const chunks = chunkText(content);

    for (const chunk of chunks) {
      documents.push({
        text: chunk.trim(),
        metadata: {
          source: file,
          category: 'uploaded_document',
          filePath: filePath
        }
      });
    }
    console.log(`  Loaded ${file} → ${chunks.length} chunks`);
  }

  return documents;
}

/**
 * Main ingestion function
 */
async function ingest() {
  console.log('\n🚰 RAG Document Ingestion Pipeline\n');
  console.log('================================\n');

  // Step 1: Initialize Qdrant collection
  console.log('Step 1: Initializing Qdrant collection...');
  const initialized = await initializeCollection();
  if (!initialized) {
    console.warn('\n⚠️  Qdrant is not available. Skipping ingestion.');
    console.log('   The app will still work using Gemini AI without RAG context.');
    console.log('   To enable RAG, set up Qdrant Cloud or run: docker run -p 6333:6333 qdrant/qdrant');
    console.log('   Then update QDRANT_URL in backend/.env and re-run this script.\n');
    process.exit(0);
  }

  // Step 2: Load documents from files
  console.log('\nStep 2: Loading documents from files...');
  const fileDocuments = loadTextFiles();
  console.log(`  Found ${fileDocuments.length} chunks from files`);

  // Step 3: Combine with sample data
  console.log('\nStep 3: Preparing sample documents...');
  const allDocuments = [...sampleDocuments, ...fileDocuments];
  console.log(`  Total documents to ingest: ${allDocuments.length}`);

  // Step 4: Store in Qdrant
  console.log('\nStep 4: Storing in Qdrant (with embeddings)...');
  await storeDocuments(allDocuments);

  console.log('\n================================');
  console.log('✅ Ingestion complete!');
  console.log(`   ${allDocuments.length} documents stored in Qdrant\n`);
}

// Run ingestion
ingest().catch(error => {
  console.error('Ingestion failed:', error.message);
  process.exit(1);
});
