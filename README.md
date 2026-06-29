# 🌿 IvY — Vertical-Farming Intelligence Suite

> A multi-agent AI design system and a pair of TypeScript analytics dashboards for monitoring and optimizing **VPD (Vapor Pressure Deficit)** and environmental conditions in AgroUrbana's hydroponic vertical-farming operation.

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18%20%2F%2019-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Recharts](https://img.shields.io/badge/Recharts-2.x-FF6384?logo=chartdotjs&logoColor=white)](https://recharts.org/)
[![Plotly.js](https://img.shields.io/badge/Plotly.js-3.x-3F4F75?logo=plotly&logoColor=white)](https://plotly.com/javascript/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

---

## 📖 What is this?

**IvY** ("Growing Intelligence") brings together everything used to turn raw hydroponic sensor exports into actionable agronomic decisions. The repository contains three complementary parts, all built around the same domain — vertical-farming crop optimization for lettuce and basil.

1. **🤖 IvY Ecosystem (`agent1/`)** — A documented **multi-agent system**: 14 specialized AI agent definitions (coordination, backend, domain, frontend and quality experts) written as structured Markdown briefs. Each agent has a clear role, responsibilities and collaboration map, designed to be orchestrated as a coordinated team for the VPD-analysis project. These are **prompt/persona specifications**, not a running service — a reusable blueprint for AI-assisted development of the data apps.
2. **📊 DataRabbit — Advanced Dashboard (`data_rabbit/`)** — The flagship analytics app (v2.0). A React + TypeScript dashboard for in-depth weekly analysis, week-over-week comparison, temporal evolution charts and statistical insight over CSV sensor exports.
3. **🐇 Rabbit Data — Core Monitor (`src/`)** — The original, lighter monitoring app (v0.1). Uploads CSV data, persists it locally in **IndexedDB**, renders raw-data tables and lets the user configure optimal target ranges per growing area.

> **Note on naming:** "Rabbit" is the product brand for these dashboards — there is no RabbitMQ / message-broker component in this project.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph Source["🌱 Data Source"]
        HA["Home Assistant / Grafana<br/>sensor exports"]
        CSV["P2.csv — temperature, humidity,<br/>VPD, CO2, light state per island"]
    end

    subgraph Agents["🤖 agent1 — IvY Ecosystem (AI agent specs)"]
        MASTER["IvY-Master<br/>Coordinator"]
        BE["Backend Experts<br/>JS-Algorithms · NodeJS-Excel"]
        DOM["Domain Experts<br/>VPD-Scientist · Crop-Optimizer · AgroUrbana-Analyst"]
        FE["Frontend Experts<br/>React19 · TypeScript · Recharts · CSS"]
        QA["Quality Experts<br/>Jest-Tester · Agro-QA"]
        MASTER --> BE & DOM & FE & QA
    end

    subgraph Apps["📊 TypeScript Applications"]
        DR["DataRabbit (data_rabbit/)<br/>React 18 · Tailwind · Recharts · PapaParse"]
        RD["Rabbit Data (src/)<br/>React 19 · IndexedDB · Plotly.js"]
    end

    subgraph Output["📈 Insight"]
        VIZ["Weekly analysis · Evolution charts<br/>Comparisons · Target deviations · Alerts"]
    end

    HA --> CSV
    CSV --> DR
    CSV --> RD
    Agents -.->|design & build| Apps
    DR --> VIZ
    RD --> VIZ
```

VPD is computed from temperature and relative humidity per growing island and compared against crop-specific optimal ranges:

```
VPD = 0.6108 · e^(17.27·T / (T + 237.3)) · (1 − RH / 100)
```

---

## ✨ Features

### DataRabbit (advanced dashboard)
- **Detailed weekly analysis** — per-parameter averages, time-out-of-range, min/max and dynamic trend calculation (linear regression).
- **Week-over-week comparison** — absolute and percentage deltas with automatic interpretation.
- **Temporal evolution charts** — multi-island selection, configurable week ranges, average overlays for temperature, humidity, VPD, CO2 and light usage.
- **Per-island crop configuration** — 🥬 lettuce / 🌿 basil with dynamic target ranges and rotating harvest cycle.
- **Statistical insight** — standard deviation, coefficient of variation, parameter stability and intuitive bias icons (🔥/❄️, 💧/☀️, 📈/📉, ✅).
- **Light-hour tracking** — weekly light-usage percentage per island.

### Rabbit Data (core monitor)
- **CSV ingestion** with local **IndexedDB** persistence (works fully client-side).
- **Raw-data tables** per section (Parcela 2 / Almácigo).
- **Configurable target ranges** (temperature, humidity, CO2, pH, EC, VPD) for day/night, persisted across sessions.

### IvY Ecosystem
- 14 specialized agent briefs with roles, responsibilities and collaboration maps.
- Sprint-planning and task-tracking coordination documents.
- Mermaid diagrams of data flow, agent interactions and decision logic.

---

## 🧰 Tech Stack

| Layer | DataRabbit (`data_rabbit/`) | Rabbit Data (`src/`) |
| --- | --- | --- |
| Language | TypeScript | TypeScript |
| UI | React 18 | React 19 |
| Charts | Recharts 2.x | Plotly.js |
| Styling | Tailwind CSS 3.x | CSS3 |
| CSV parsing | PapaParse | Custom parser |
| Storage | In-memory / persistent hooks | IndexedDB (`idb`) |
| Icons | Lucide React | — |
| Tooling | Create React App, ESLint | Create React App, ESLint |

Helper scripts (`data_rabbit/analyze_lights.py`, `data_rabbit/analyze.sh`) provide quick Python/CLI analysis of light-state columns.

---

## 🚀 Getting Started

> Requires **Node.js 18+** and npm.

### DataRabbit — advanced dashboard
```bash
cd data_rabbit
npm install
npm start            # http://localhost:3000
```
Load the included `data_rabbit/P2.csv` (or your own export) from the sidebar; configure crops per island as needed.

### Rabbit Data — core monitor
```bash
npm install
npm start            # http://localhost:3000
```
Upload a CSV from the start screen; data is processed and stored in your browser's IndexedDB.

### Expected CSV format
Time-series rows with one column per island and parameter, e.g.:
```csv
Time,I1 Temperatura Promedio,...,I1 VPD,...,CO2 Promedio,I1 Estado Luz,...,Week Number
07-04-25 0:00,19.4,...,0.81,...,623,1,...,15
```

> No environment variables or API keys are required — both apps run entirely client-side.

---

## 📁 Project Structure

```
IvY_agents/
├── src/                      # Rabbit Data — core monitor (React 19 + IndexedDB)
│   ├── components/           # FileUpload, DataTable, TargetsConfig, navigation
│   ├── services/             # dataProcessor.ts, db.ts (IndexedDB)
│   └── types/                # TypeScript domain models
├── data_rabbit/              # DataRabbit — advanced dashboard (React 18 + Tailwind + Recharts)
│   ├── src/components/        # Weekly analysis, evolution, comparison, charts
│   ├── src/utils/            # dataProcessor.ts, constants.ts (crop targets)
│   ├── src/hooks/            # usePersistentState
│   ├── analyze_lights.py     # Python helper for light-state analysis
│   └── P2.csv                # Example sensor dataset (Parcela 2)
├── agent1/                   # IvY Ecosystem — 14 AI agent specifications
│   ├── IvY-Master.md         # Coordinator agent
│   ├── backend-experts/      # JS-Algorithms, NodeJS-Excel
│   ├── domain-experts/       # VPD-Scientist, Crop-Optimizer, AgroUrbana-Analyst
│   ├── frontend-experts/     # React19, TypeScript, Recharts, CSS
│   ├── quality-experts/      # Jest-Tester, Agro-QA
│   └── coordination/         # sprint-planning, task-tracker
├── public/                   # CRA static assets
└── LICENSE
```

Component-level documentation lives in [`data_rabbit/README.md`](./data_rabbit/README.md) and [`agent1/README.md`](./agent1/README.md) (Spanish).

---

## 🌾 Domain Context

Built for **AgroUrbana**, a Chilean vertical-farming company, this suite analyzes **Parcela 2** — a hydroponic system of 6 growing islands across two sectors, cultivating lettuce (Jagger, Bassari, Flandria, Scamander) and basil. The goal is to keep each crop within its optimal VPD, temperature, humidity and CO2 envelope through the germination → seedling → fattening → harvest cycle, prioritizing environmental stability to maximize yield.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.

---

*IvY Ecosystem — turning sensor data into intelligent decisions for the future of vertical farming.*
