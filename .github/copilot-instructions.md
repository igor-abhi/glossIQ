# GlossIQ - Full-Stack AI Glossary Management Application

## Project Overview
GlossIQ is an enterprise AI-powered glossary management utility that helps detect duplicate terms, conflicting definitions, and inconsistent KPI logic while maintaining a complete audit trail.

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui, Recharts
- **Backend**: Node.js / Express
- **Database**: PostgreSQL
- **AI Layer**: Mock semantic scoring initially (OpenAI/Claude ready)

## Setup Checklist

- [x] Verify copilot-instructions.md exists
- [x] Get project setup info for full-stack app
- [x] Create monorepo structure (frontend, backend, shared)
- [x] Set up backend (Express, routes, middleware)
- [x] Create database schema and seed data
- [x] Set up frontend (React, TypeScript, Tailwind)
- [x] Build all React pages (Dashboard, Glossary, Upload, Conflicts, etc.)
- [x] Implement AI mock conflict detection service
- [ ] Install dependencies and compile
- [ ] Create run/build tasks
- [ ] Verify all features work end-to-end
- [x] Update README with setup instructions

## Project Structure
```
GlossIQ/
├── backend/
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/
│   │   ├── services/
│   │   ├── db/
│   │   └── middleware/
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── App.tsx
│   ├── package.json
│   └── tsconfig.json
├── shared/
│   └── types.ts
└── README.md
```
