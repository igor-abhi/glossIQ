# GlossIQ - AI-Powered Enterprise Glossary Management System

> **The semantic governance layer that makes enterprise AI and NL-to-SQL trustworthy.**

GlossIQ is a full-stack application that helps enterprises keep their business glossary clean, consistent, and AI-ready. It detects duplicate terms, conflicting definitions, similar business meanings, acronym overlaps, and inconsistent KPI logic—then recommends standardized definitions for human review and approval, while maintaining a complete audit trail.

## Why GlossIQ?

Business glossaries are critical for Natural Language to SQL agents and AI-powered analytics. If glossary terms are inconsistent, AI may generate SQL that is technically valid but business-incorrect. GlossIQ becomes the trusted business-context layer for NL-to-SQL, analytics dashboards, and future Agentic AI data products.

## Key Features

### 📊 Dashboard
- Real-time glossary health score
- Conflict and duplicate counts
- Pending approvals tracking
- Recent activity timeline with audit history
- Visual metrics with charts and graphs

### 📖 Glossary Management
- Upload CSV/Excel glossary files
- Manually add glossary terms
- Capture comprehensive metadata:
  - Term name, definition, business owner
  - Domain, data source/table/column mapping
  - Synonyms, acronyms
  - KPI formula and SQL logic
  - Status tracking and versioning

### 🤖 AI Similarity & Conflict Detection
- Semantic comparison of glossary entries
- Automatic detection of:
  - Duplicate terms
  - Near-duplicate definitions
  - Conflicting meanings
  - KPI/formula conflicts
  - Acronym overlaps
  - Synonym overlaps
- Confidence scoring and risk assessment
- Mock AI semantic scoring (ready for LLM integration)

### 💡 Recommendation Engine
- Suggested preferred terms
- Suggested merged definitions
- Recommended business owners
- Suggested SQL/KPI logic
- Confidence scores and risk levels
- Detailed explanations for each recommendation

### ✅ Human Review Workflow
- Review queue for detected conflicts
- Side-by-side definition comparison
- Accept, edit, or reject recommendations
- Assign to business owners
- Add reviewer comments and feedback

### 📜 Audit Trail
- Complete action history:
  - Term created/updated/deleted
  - Conflict detected
  - Recommendation generated/approved/rejected
  - Glossary imported
- Track user, timestamp, and before/after values
- Full traceability for governance

### 🔍 NL-to-SQL Context Preview
- See how cleaned glossary terms improve AI understanding
- Compare query results before and after GlossIQ
- Demonstrate business value of glossary consistency
- Preview AI-generated SQL context

### 📥 Demo Data
Pre-loaded with sample glossary terms including intentional duplicates and conflicts:
- Active Customer / Active Client (duplicates)
- Booked Premium / Written Premium (related but distinct)
- Net Revenue / Gross Revenue (conflicting calculations)
- Open Claim / Closed Claim
- Conversion Rate / Retention Rate
- And more...

## Tech Stack

### Backend
- **Framework**: Node.js + Express
- **Language**: TypeScript
- **Database**: PostgreSQL (with SQLite option for prototyping)
- **API**: RESTful with CORS support

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS + PostCSS
- **Build Tool**: Vite
- **Charts**: Recharts
- **Router**: React Router v6
- **HTTP Client**: Axios

### Architecture
- **Monorepo**: Backend, Frontend, and Shared types
- **Mock AI**: Semantic similarity scoring (extensible for LLMs)
- **Database**: Automatically initialized on startup

## Project Structure

```
GlossIQ/
├── backend/
│   ├── src/
│   │   ├── index.ts                 # Express server
│   │   ├── routes/
│   │   │   ├── glossary.ts         # Glossary CRUD endpoints
│   │   │   ├── conflicts.ts        # Conflict detection endpoints
│   │   │   └── recommendations.ts  # Recommendation endpoints
│   │   ├── services/
│   │   │   ├── glossaryService.ts
│   │   │   ├── conflictDetectionService.ts
│   │   │   └── recommendationService.ts
│   │   ├── db/
│   │   │   ├── connection.ts       # PostgreSQL connection pool
│   │   │   ├── schema.ts           # Database initialization
│   │   │   └── seed.ts             # Sample data
│   │   └── middleware/
│   ├── package.json
│   ├── tsconfig.json
│   └── .env                         # Database credentials
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── GlossaryTerms.tsx
│   │   │   ├── UploadGlossary.tsx
│   │   │   ├── ConflictDetection.tsx
│   │   │   ├── ReviewQueue.tsx
│   │   │   ├── AuditTrail.tsx
│   │   │   └── NLtoSQLContext.tsx
│   │   ├── components/
│   │   │   └── Navigation.tsx
│   │   ├── services/
│   │   │   └── api.ts              # Axios API client
│   │   ├── styles/
│   │   │   └── globals.css
│   │   ├── App.tsx                 # Main routing
│   │   └── main.tsx                # React entry point
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── tsconfig.json
│   └── package.json
│
├── shared/
│   └── types.ts                     # Shared TypeScript interfaces
│
├── .github/
│   └── copilot-instructions.md
│
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- PostgreSQL 12+ (or use SQLite)

### Installation

#### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

#### 2. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### Configuration

#### Backend Environment
Create `backend/.env`:
```env
DATABASE_URL=postgresql://glossiq_user:glossiq_pass@localhost:5432/glossiq
PORT=5000
NODE_ENV=development
```

For PostgreSQL, create the database and user:
```sql
CREATE USER glossiq_user WITH PASSWORD 'glossiq_pass';
CREATE DATABASE glossiq OWNER glossiq_user;
GRANT ALL PRIVILEGES ON DATABASE glossiq TO glossiq_user;
```

### Running the Application

#### Terminal 1: Backend
```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

#### Terminal 2: Frontend
```bash
cd frontend
npm run dev
# App starts on http://localhost:3000
```

### Database Initialization
The backend automatically:
1. Creates all necessary tables on startup
2. Seeds sample glossary terms

### Build for Production

#### Backend
```bash
cd backend
npm run build
npm start
```

#### Frontend
```bash
cd frontend
npm run build
# Output in dist/
```

## API Endpoints

### Glossary
- `GET /api/glossary/terms` - Get all terms
- `GET /api/glossary/terms/:id` - Get single term
- `POST /api/glossary/terms` - Create term
- `PUT /api/glossary/terms/:id` - Update term
- `GET /api/glossary/stats` - Get dashboard statistics
- `GET /api/glossary/audit-trail` - Get audit history

### Conflict Detection
- `POST /api/conflicts/detect` - Run AI conflict detection
- `GET /api/conflicts/pending` - Get pending conflicts
- `GET /api/conflicts/:id` - Get single conflict

### Recommendations
- `POST /api/recommendations/generate/:conflictId` - Generate recommendation
- `GET /api/recommendations/pending` - Get pending recommendations
- `POST /api/recommendations/:id/approve` - Approve recommendation
- `POST /api/recommendations/:id/reject` - Reject recommendation

## Demo Flow

1. **Start the App** - Navigate to http://localhost:3000
2. **View Dashboard** - See pre-loaded sample data and statistics
3. **Run Conflict Detection** - Click "🔍 Scan Glossary" to detect issues
4. **Review Conflicts** - See duplicates and conflicts with explanations
5. **Generate Recommendations** - AI suggests merged definitions
6. **Approve Changes** - Review queue shows pending recommendations
7. **Check Audit Trail** - View complete history of all actions
8. **NL-to-SQL Preview** - See how cleaned glossary improves SQL generation

## Extending for Production

### AI Integration
Replace mock semantic scoring with real LLMs:

```typescript
// In conflictDetectionService.ts
import { OpenAI } from 'openai';

const openai = new OpenAI();

async function calculateSemanticSimilarity(text1: string, text2: string): Promise<number> {
  const embedding1 = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text1
  });
  const embedding2 = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text2
  });
  // Calculate cosine similarity
  return cosineSimilarity(embedding1.data[0].embedding, embedding2.data[0].embedding);
}
```

### Vector Search
Add pgvector for semantic search:
```bash
npm install pgvector
```

### LangChain Integration
```bash
npm install langchain openai
```

### Authentication
Add auth middleware:
```typescript
import jwt from 'jsonwebtoken';

app.use((req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    req.user = jwt.verify(token, process.env.JWT_SECRET!);
  }
  next();
});
```

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Verify `DATABASE_URL` in `.env`
- Check database user and permissions

### Frontend API Errors
- Check backend is running on port 5000
- Verify CORS is enabled in Express
- Check browser console for detailed errors

### Port Already in Use
```bash
# Change PORT in backend/.env or frontend vite.config.ts
```

## Contributing

This is a hackathon project built for rapid prototyping. To extend:

1. Add new conflict detection types in `conflictDetectionService.ts`
2. Extend recommendation logic in `recommendationService.ts`
3. Add new pages in `frontend/src/pages/`
4. Create new API endpoints in `backend/src/routes/`

## Performance Tips

- Use pagination for large glossaries
- Add database indexes on frequently queried columns
- Implement caching for conflict detection results
- Use React.memo for dashboard components

## Security Notes

- This prototype uses mock authentication
- Production should implement:
  - JWT/OAuth authentication
  - RBAC (Role-Based Access Control)
  - Input validation and sanitization
  - SQL injection prevention
  - Rate limiting
  - HTTPS/TLS

## License

Built for demonstration and hackathon purposes.

---

**GlossIQ: Making Enterprise AI Trustworthy Through Semantic Governance** 🚀
