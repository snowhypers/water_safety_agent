# RAG Documents Directory

Place your water quality reference documents here for ingestion into the Qdrant vector database.

## Recommended Documents

1. **WHO Guidelines for Drinking-water Quality** (4th Edition)
   - Download from: https://www.who.int/publications/i/item/9789241549950

2. **BIS IS 10500:2012** - Indian Standard for Drinking Water
   - Available from: https://bis.gov.in/

3. **CGWB Reports** - Central Ground Water Board
   - Download from: http://cgwb.gov.in/

4. **CPCB Reports** - Central Pollution Control Board
   - Download from: https://cpcb.nic.in/

5. **Jal Shakti Ministry Reports**
   - Download from: https://jalshakti-ddws.gov.in/

## Supported Formats

- `.txt` - Plain text files
- `.md` - Markdown files

## Usage

After placing documents here, run the ingestion script:

```bash
cd backend
node rag/ingest.js
```

The script will automatically chunk, embed, and store all documents in Qdrant.
