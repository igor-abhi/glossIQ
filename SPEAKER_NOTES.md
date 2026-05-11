# GlossIQ — Hackathon Pitch: Speaker Notes
**Target Time: 3 minutes | ~420 words**

---

## [0:00–0:25] — Hook / Problem Statement

> "Every data team I've spoken to has the same problem: they have hundreds of business terms across spreadsheets, wikis, and tribal knowledge — and no one agrees on what they mean."

> "In auto lending alone, the term 'Days Past Due' is defined differently in Servicing, Collections, and CECL reporting — and that inconsistency drives real regulatory risk and bad decisions."

> "We built **GlossIQ** to solve exactly that."

---

## [0:25–0:55] — What Is GlossIQ

> "GlossIQ is an **AI-powered Glossary Management Portal** purpose-built for financial services data teams."

> "It lets you upload your existing glossary, automatically detects duplicate terms, conflicting definitions, and inconsistent KPI logic — and gives human reviewers a clean approval workflow to resolve them."

> "Everything is tracked. Every change, every conflict, every decision — full audit trail."

---

## [1:00–1:50] — Live Demo Walk-Through (point to screen)

> "Let me show you."

- **Dashboard** — "At a glance: 97 active terms, 8 live conflicts, health score, recent activity."

- **Glossary Terms** — "Click any term — say, 'Annualized Net Charge-Off Rate' — and you get a full split-screen edit view. On the left, the form. On the right, a live **hierarchy tree** — business context, data lineage down to schema-table-column, semantic layer with synonyms and acronyms, and the governance rule with the KPI formula: *(Net Charge-offs / Average Portfolio Balance) × 100*."

- **Conflict Detection** — "Here the AI flags that 'Days Past Due' and 'Delinquency Days' are defined differently across two domains. Confidence score: 92%."

- **Review Queue** — "One click generates an AI recommendation. Reviewers can accept, edit, or reject it. Approved changes flow back to the glossary."

- **Audit Trail** — "Every action is timestamped and attributed — who changed what, and when."

---

## [1:50–2:25] — Technical Highlights

> "Under the hood: React + TypeScript frontend, Node/Express backend, in-memory mock store seeded from a real auto-lending domain dataset with 97 terms, 8 conflict pairs, and 24 KPI formulas."

> "The AI conflict detection uses semantic similarity scoring — stub today, but the interface is OpenAI/Claude-ready with a single swap."

> "The NL-to-SQL context screen is designed to feed these normalized definitions directly into a language model — so analysts can ask questions in plain English and get accurate SQL back."

---

## [2:25–2:50] — Business Value

> "For any financial institution managing a data glossary manually today:"
> - Reduces time to resolve term conflicts from **weeks to minutes**
> - Provides **regulatory-grade audit trails** for model governance and data lineage
> - Acts as a **living semantic layer** for AI and BI tools

---

## [2:50–3:00] — Close

> "GlossIQ turns your glossary from a static spreadsheet into an intelligent, governed, living data asset."

> "We're open to questions — thank you."

---

## Quick Reference Card (keep on hand)

| Metric | Value |
|---|---|
| Total Glossary Terms | 97 |
| Active Conflicts | 8–9 |
| Domains Covered | Origination, Servicing, Collections, Chargeoff, CECL, Portfolio |
| KPI Formulas Defined | 24 |
| Audit Trail Events | Live-tracked |
