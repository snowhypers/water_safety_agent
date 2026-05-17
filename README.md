# 🚰 AI Drinking Water Filtration Agent for India

An AI-powered full-stack application that analyzes drinking water quality for Indian locations and recommends suitable water filtration systems.

## Architecture

```
Frontend (React + Vite)
        ↓
Backend API (Node.js / Express)
        ↓
LangGraph AI Agent Workflow
        ↓
┌──────────────────────────────────┐
│         RAG Pipeline             │
│  • Qdrant Vector DB              │
│  • WHO Reports                   │
│  • BIS Standards (IS 10500:2012) │
│  • CGWB / CPCB / Jal Shakti     │
└──────────────────────────────────┘
        ↓
Gemini API (Web Search + Analysis)
        ↓
NVIDIA NIM LLM (Reasoning)
        ↓
Recommendation Engine → Response with References
```

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React.js, Vite, Axios, CSS         |
| Backend    | Node.js, Express.js                 |
| AI Agent   | LangGraph, LangChain                |
| Vector DB  | Qdrant                              |
| LLMs       | Google Gemini API, NVIDIA NIM API   |
| RAG        | PDF loaders, text chunking, embeddings |

## Prerequisites

- **Node.js** v18+ and npm
- **Docker** (optional, for local Qdrant)
- API Keys:
  - Google Gemini API Key
  - NVIDIA NIM API Key
  - Qdrant URL + API Key (if using Qdrant Cloud)

## Quick Start

### 1. Clone and Setup

```bash
# Navigate to project directory
cd "Drinking Water agent"

# Copy environment variables
cp .env.example backend/.env
```

### 2. Configure Environment Variables

Edit `backend/.env` with your API keys:

```env
GEMINI_API_KEY=your_gemini_api_key_here
NVIDIA_NIM_API_KEY=your_nvidia_nim_api_key_here
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=
PORT=5000
```

### 3. Start Qdrant (Optional)

```bash
# Using Docker
docker run -p 6333:6333 -p 6334:6334 qdrant/qdrant
```

### 4. Setup Backend

```bash
cd backend
npm install
```

### 5. Ingest RAG Documents

```bash
# From the backend directory
node rag/ingest.js
```

### 6. Start Backend

```bash
npm start
```

Backend will run at `http://localhost:5000`

### 7. Setup Frontend

```bash
# Open a new terminal
cd frontend
npm install
npm run dev
```

Frontend will run at `http://localhost:5173`

## API Endpoints

### Health Check
```
GET /api/health
```

### Run Water Agent
```
POST /api/water-agent
Content-Type: application/json

{
  "state": "Karnataka",
  "city": "Bengaluru",
  "district": "Bengaluru Urban",
  "village": "",
  "pinCode": "560001",
  "specificLocation": "Koramangala"
}
```

### Example Response

```json
{
  "success": true,
  "data": {
    "location": "Koramangala, Bengaluru, Bengaluru Urban, Karnataka - 560001",
    "waterQuality": {
      "tds": "High TDS levels (800-1200 mg/L) from borewell water",
      "hardness": "Extremely high hardness due to calcium and magnesium",
      "bacteria": "Risk of bacterial contamination in tanker supplies",
      "fluoride": "Moderate fluoride levels in some areas",
      "arsenic": "Low arsenic risk",
      "salinity": "Moderate salinity in deeper borewells",
      "heavyMetals": "Trace heavy metals detected in industrial areas",
      "summary": "Bengaluru's water quality is significantly affected by borewell dependency..."
    },
    "recommendation": {
      "purifier": "RO + UV + Alkaline + External Softener",
      "explanation": "Detailed explanation of the recommended system...",
      "whyRecommended": "Based on the high TDS and hardness levels..."
    },
    "references": [
      "BWSSB (Bangalore Water Supply and Sewerage Board)",
      "Indian Standard IS 10500:2012",
      "WHO Drinking Water Guidelines",
      "CGWB Groundwater Quality Report - Karnataka"
    ]
  }
}
```

## Project Structure

```
├── README.md
├── .env.example
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── routes/
│   │   └── waterAgent.js
│   ├── agents/
│   │   └── waterGraph.js
│   ├── services/
│   │   ├── geminiService.js
│   │   ├── nvidiaService.js
│   │   └── qdrantService.js
│   ├── prompts/
│   │   └── systemPrompt.js
│   └── rag/
│       ├── ingest.js
│       └── sampleData.js
├── frontend/
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── components/
│       │   ├── LocationForm.jsx
│       │   ├── WaterQualityCard.jsx
│       │   ├── RecommendationCard.jsx
│       │   ├── LoadingSpinner.jsx
│       │   └── ErrorMessage.jsx
│       ├── services/
│       │   └── api.js
│       └── data/
│           └── indianLocations.js
└── rag-docs/
    ├── README.md
    ├── sample-who-guidelines.txt
    ├── sample-bis-standards.txt
    └── sample-cgwb-report.txt
```

## Adding Custom RAG Documents

1. Place PDF or text files in the `rag-docs/` directory
2. Run the ingestion script: `node backend/rag/ingest.js`
3. The documents will be chunked, embedded, and stored in Qdrant

## License

This project is for educational and assignment purposes.
# Drinking-Water-Safety-Agent
