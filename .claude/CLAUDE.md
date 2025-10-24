# DSP Command Central - AI Agent Instructions

**Project**: DSP Command Central - Unified Operations Platform for Amazon DSPs
**Repository**: `dsp-command-central`
**Notion Hub**: https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8
**Brookside BI Home**: https://www.notion.so/Brookside-BI-Home-29386779099a803eb71fcf3ef3bc4f77

---

## 🎯 Mission

Establish unified operations platform for Amazon Delivery Service Partners (DSPs) through orchestrated agentic development that consolidates scheduling, payroll, and on-road tracking into a single ecosystem, driving measurable outcomes with operational autonomy.

---

## 🏗️ Architecture Overview

### Technology Stack

**Frontend (Owner/Dispatcher - Demo Phase)**:
- Framework: Next.js 14 (App Router)
- Language: TypeScript
- UI: Tailwind CSS + shadcn/ui
- State: Zustand + React Query
- Real-time: Socket.io client

**Mobile (Driver - Production from Day 1)**:
- Framework: React Native (Expo)
- Language: TypeScript
- Navigation: React Navigation
- State: Zustand + React Query
- Maps: React Native Maps

**Backend API**:
- Runtime: Node.js 20 LTS
- Framework: NestJS
- Database: PostgreSQL (Prisma ORM)
- Cache: Redis
- Real-time: Socket.io (WebSockets)

**Desktop (Post-Demo Production)**:
- Framework: Electron
- Scraping: Puppeteer (Cortex automation)
- Renderer: Reuses web-dashboard code

**Infrastructure**:
- Cloud: Azure (Microsoft-first strategy)
- IaC: Bicep templates
- CI/CD: GitHub Actions

### Monorepo Structure

```
dsp-command-central/
├── .claude/                    # Project-specific agent config
├── apps/
│   ├── web-dashboard/          # Next.js (Owner/Dispatcher)
│   ├── mobile-app/             # React Native (Driver)
│   ├── backend-api/            # NestJS API
│   └── desktop-app/            # Electron (post-demo)
├── packages/
│   ├── mock-services/          # Demo phase mocks
│   │   ├── cortex-mock/        # Simulated Cortex API
│   │   ├── adp-mock/           # Simulated ADP Workforce
│   │   └── sacramento-data/    # Sacramento dummy data
│   ├── shared-types/           # TypeScript types
│   └── ui-components/          # Shared React components
├── docs/                       # Syncs to Notion
└── infrastructure/azure/       # Bicep templates
```

---

## 🎭 Demo Mode Strategy

**Critical**: All demo data is Sacramento-focused (Elk Grove, Rancho Cordova, Galt)

### Demo Mode Indicators

**Code**:
```typescript
// All dummy data objects include flag
interface DemoData {
  _isDummyData: true;  // ⚠️ DEMO MODE FLAG
  // ... other fields
}
```

**UI**:
- Banner: "🎭 DEMO MODE - Using Simulated Sacramento Data"
- Names: Suffix with "(DUMMY)" - e.g., "John Anderson (DUMMY)"
- Mock integrations clearly labeled: "Logged to ADP ✓ (Simulated)"

### Demo → Production Migration

**Service Factory Pattern**:
```typescript
const cortexService = process.env.DEMO_MODE === 'true'
  ? new CortexMockService()      // Demo
  : new CortexScraperService();  // Production (Puppeteer)
```

**Environment Variable**: `DEMO_MODE=true` (demo) vs `DEMO_MODE=false` (production)

---

## 📍 Sacramento Geographic Scope

**Station**: DSC5 (fictional Sacramento station code)
**Location**: Elk Grove, California
**Coverage Areas**:

1. **Elk Grove** (High-Density Residential)
   - Coordinates: 38.4088° N, 121.3716° W
   - Avg Stops: 180 per route
   - Avg Packages: 245 per route
   - Stops/Hour: 20
   - Characteristics: Suburban neighborhoods, apartment complexes

2. **Rancho Cordova** (Mixed Residential/Commercial)
   - Coordinates: 38.5888° N, 121.3025° W
   - Avg Stops: 160 per route
   - Avg Packages: 210 per route
   - Stops/Hour: 18
   - Characteristics: Business parks, mixed density

3. **Galt** (Rural Low-Density)
   - Coordinates: 38.2546° N, 121.2991° W
   - Avg Stops: 120 per route
   - Avg Packages: 150 per route
   - Stops/Hour: 12
   - Characteristics: Agricultural, long distances, poor cell coverage

---

## 🤖 Custom DSP Agents

**Use Hybrid Approach**: 3 custom DSP agents + reuse existing Brookside BI agents

### @cortex-integration-architect
**Specialization**: Amazon Cortex web scraping, authentication, data extraction
**Location**: `.claude/agents/cortex-integration-architect.md`
**Triggers**: "Cortex", "web scraping", "route data", "Puppeteer"

### @dsp-workflow-orchestrator
**Specialization**: VTO workflow, rescue operations, driver assignment logic
**Location**: `.claude/agents/dsp-workflow-orchestrator.md`
**Triggers**: "VTO", "rescue", "workflow", "driver assignment"

### @sacramento-data-specialist
**Specialization**: Realistic Sacramento dummy data generation
**Location**: `.claude/agents/sacramento-data-specialist.md`
**Triggers**: "dummy data", "seed data", "Sacramento", "Elk Grove"

### Reused Brookside BI Agents
- @build-architect: Overall architecture and orchestration
- @code-generator: TypeScript/React/NestJS code generation
- @database-architect: Prisma schema and query optimization
- @deployment-orchestrator: Azure infrastructure and deployment
- @integration-specialist: ADP/Paycom integration (real + mock)
- @markdown-expert: Documentation generation
- @notion-mcp-specialist: Notion API operations and sync

---

## 🎯 Custom Slash Commands

### /dsp:demo-prep
Orchestrate complete demo environment setup:
1. Seed Sacramento dummy data
2. Create demo user accounts
3. Deploy to Azure demo environment
4. Generate mobile app QR codes
5. Update Notion DSP Command Center
6. Sync documentation to GitHub

### /dsp:sync-notion
Bidirectional Notion-GitHub documentation sync:
- Source: `dsp-command-central/docs/`
- Target: https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8
- Maintains page hierarchy and relations

### /dsp:deploy-demo
One-command Azure demo deployment:
1. Build all applications
2. Run tests
3. Deploy backend + web dashboard
4. Build mobile app (Expo EAS)
5. Seed database
6. Configure environment (DEMO_MODE=true)
7. Update Notion with deployment status

---

## 🔄 Notion-GitHub Sync Protocol

### Agent-Driven Bidirectional Sync

**GitHub → Notion** (During Development):
```
Agent completes work
→ Updates GitHub docs
→ Agent immediately syncs to Notion
→ Logs activity to Agent Activity Hub
```

**Notion → GitHub** (During Planning):
```
User updates Notion
→ Agent reads changes
→ Agent syncs to GitHub docs
→ Commits with Brookside BI brand voice
```

### Sync Mapping

| GitHub Docs | Notion Pages |
|-------------|--------------|
| README.md | DSP Command Center (main) |
| docs/ARCHITECTURE.md | Technical Architecture (sub-page) |
| docs/API.md | API Documentation (sub-page) |
| docs/DEMO_MODE.md | Demo Strategy (sub-page) |
| docs/features/*.md | Features database entries |
| docs/integrations/*.md | Integration Registry entries |

### Notion Update Pattern

```typescript
// All agents use this pattern
async function syncToNotion(githubFile: string, content: string) {
  // 1. Search for existing page
  const existing = await mcp__notion__notion-search({
    query: githubFile,
    page_url: "DSP-Command-Center-URL"
  });

  // 2. Convert to Notion markdown
  const notionContent = convertToNotionMarkdown(content);

  // 3. Update or create
  if (existing) {
    await mcp__notion__notion-update-page({ ...});
  } else {
    await mcp__notion__notion-create-pages({ ...});
  }

  // 4. Log activity
  await logAgentActivity({ agent, action, details });
}
```

---

## 📋 Development Patterns

### Plan-then-Execute (P-t-E) Primary Pattern

**Why P-t-E for DSP Command**:
- Complex multi-component system
- Security-critical (credentials, data privacy)
- Predictable execution for demo readiness
- Cost-efficient (limit expensive planner calls)

**Workflow**:
```
1. PLAN (@build-architect): Decompose epic into structured tasks
2. VALIDATE (@architect-supreme): Review for soundness, security
3. EXECUTE (Specialist agents): Implement with logging
4. VERIFY (@build-architect): Test, confirm Notion sync
```

### ReAct Pattern (Exploratory Tasks)

**Use When**: Investigating Cortex UI, testing integrations, exploring unknowns

### Supervisor Pattern (Multi-Agent Orchestration)

**Use When**: Complex deployments, demo preparation, parallel initialization

---

## ✅ Quality Standards

### Code Quality
- ✅ TypeScript strict mode enabled
- ✅ ESLint + Prettier configured
- ✅ Test coverage >80% (unit + integration)
- ✅ No hardcoded credentials (use Azure Key Vault references)
- ✅ All dummy data marked with `_isDummyData: true`

### Documentation Quality
- ✅ Lead with business value, then technical details
- ✅ Brookside BI brand voice: "Establish...", "Streamline...", "Drive measurable outcomes..."
- ✅ AI-agent executable (explicit, idempotent, no ambiguity)
- ✅ No timeline language (status-driven, not deadline-driven)
- ✅ Clear DEMO MODE vs PRODUCTION MODE sections

### Notion Standards
- ✅ All entries linked properly (Ideas → Research → Builds → Software)
- ✅ Cost rollups calculate correctly
- ✅ Status fields consistently updated
- ✅ Agent activity logged to Agent Activity Hub

### Security Standards
- ✅ No credentials in code or documentation
- ✅ Azure Key Vault for all secrets
- ✅ Environment-based configuration
- ✅ CORS configured properly for demo environment
- ✅ JWT authentication on all API endpoints

---

## 🚨 Critical Rules

### ❌ NEVER
- Store credentials in code or git
- Use timeline language in docs ("Week 1", "by Friday")
- Skip Notion-GitHub sync after documentation updates
- Deploy without DEMO MODE indicators in demo environment
- Create production integrations without mock equivalent first

### ✅ ALWAYS
- Mark all dummy data with `_isDummyData: true` and "(DUMMY)" suffix
- Use Sacramento geographic coordinates (Elk Grove, Rancho, Galt)
- Log agent activity to https://www.notion.so/72b879f213bd4edb9c59b43089dbef21
- Sync documentation bidirectionally (Notion ↔ GitHub)
- Apply Brookside BI brand voice to all outputs
- Follow Plan-then-Execute pattern for complex features
- Link all Azure resources in Software & Cost Tracker

---

## 📊 Success Metrics

### Demo Phase
- ✅ Real-time route dashboard operational (30-second refresh)
- ✅ VTO workflow complete (offer → accept → replacement)
- ✅ Driver mobile app functional (iOS + Android)
- ✅ Sacramento dummy data realistic and comprehensive
- ✅ All DEMO MODE indicators visible
- ✅ Notion-GitHub docs 100% in sync

### Production Phase
- ✅ Desktop app: Cortex scraping <5% error rate
- ✅ ADP/Paycom integration: 99%+ sync accuracy
- ✅ Real-time updates: <2 second latency
- ✅ System uptime: 99.5%+
- ✅ Mobile app: 4.5+ star rating

---

## 🔗 Key Links

**Notion**:
- DSP Command Center: https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8
- Brookside BI Home: https://www.notion.so/Brookside-BI-Home-29386779099a803eb71fcf3ef3bc4f77
- Agent Activity Hub: https://www.notion.so/72b879f213bd4edb9c59b43089dbef21
- Expert Knowledge: https://www.notion.so/DSP-Product-Need-Unified-Scheduling-and-On-Road-App-ADP-Cortex-Integration-Platform-29686779099a80eca1bdcc0b9778395a

**GitHub**:
- Repository: (to be created)

**Azure**:
- Demo Environment: (to be provisioned)

---

## 🎯 Agent Activity Logging

**All agents MUST log activity** to Agent Activity Hub after completing work:

```typescript
await logAgentActivity({
  agent: "@agent-name",
  status: "Completed",
  workDescription: "Clear description of work completed",
  filesChanged: ["path/to/file.ts"],
  notionUpdates: ["DSP Command Center - Feature X"],
  githubCommits: ["feat: Establish feature X for operational visibility"],
  nextSteps: ["Coordinate with @other-agent", "Test integration"]
});
```

---

## 📞 Contact & Support

**Team Lead**: Markus Ahling (Engineering, Operations, AI, Infrastructure)
**Business Lead**: Brad Wright (Sales, Finance, Marketing)
**Operations Lead**: Stephan Densby (Continuous Improvement, Research)
**DevOps Lead**: Alec Fielding (Security, Integrations, R&D)
**Data Lead**: Mitch Bisbee (ML, Master Data, Quality)

**Brookside BI Contact**:
- Email: Consultations@BrooksideBI.com
- Phone: +1 209 487 2047

---

**Last Updated**: 2025-10-24
**Status**: Active Development (Demo Phase)
