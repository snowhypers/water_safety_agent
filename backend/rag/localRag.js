/**
 * In-Memory RAG Context Loader
 *
 * Loads reference documents from rag-docs/ and sampleData.js into memory once.
 * Replaces Qdrant vector database for small static reference corpora.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sampleDocuments } from './sampleData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RAG_DOCS_DIR = fs.existsSync(path.join(__dirname, '..', 'rag-docs'))
  ? path.join(__dirname, '..', 'rag-docs')
  : path.join(__dirname, '..', '..', 'rag-docs');

let cachedContext = null;

/**
 * Load all local reference documents into a single formatted context string.
 * Cached in memory after first read.
 *
 * @returns {string} Combined reference documents
 */
export function getLocalRagContext() {
  if (cachedContext !== null) {
    return cachedContext;
  }

  const sections = [];

  for (const doc of sampleDocuments) {
    const source = doc.metadata?.source || 'Reference Document';
    sections.push(`[Source: ${source}]\n${doc.text.trim()}`);
  }

  if (fs.existsSync(RAG_DOCS_DIR)) {
    const files = fs.readdirSync(RAG_DOCS_DIR).filter(f => f.endsWith('.txt'));
    for (const file of files) {
      const content = fs.readFileSync(path.join(RAG_DOCS_DIR, file), 'utf-8').trim();
      if (content) {
        sections.push(`[Source: ${file}]\n${content}`);
      }
    }
  }

  cachedContext = sections.join('\n\n---\n\n');
  return cachedContext;
}
