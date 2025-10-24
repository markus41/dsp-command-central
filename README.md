# DSP Command Central

**Unified operations platform for Amazon Delivery Service Partners** - Establish streamlined scheduling, payroll, and on-road tracking through a single integrated ecosystem, driving measurable operational efficiency and visibility.

---

## 🎯 Mission

Consolidate fragmented DSP workflows (Cortex monitoring, ADP payroll, driver scheduling, VTO management, rescue operations) into one cohesive platform, eliminating manual processes and reducing operational overhead by 15-20 hours weekly.

**Best for**: Amazon DSP owners and dispatchers managing 25-35 routes daily across residential and rural delivery areas.

---

## 📋 Key Features

### Real-Time Route Dashboard
- Live driver status monitoring with color-coded performance indicators
- WebSocket updates every 30 seconds
- Sacramento geographic visualization (Elk Grove, Rancho Cordova, Galt)
- Rescue operation triggers when drivers fall 6+ stops behind

### VTO (Voluntary Time Off) Automation
- Automated VTO offer workflow with 30-minute acceptance window
- Intelligent replacement driver assignment (proximity + performance scoring)
- Automatic ADP/Paycom time entry logging
- Real-time notification via SMS, push, and in-app

### Driver Mobile App (React Native)
- Time clock with geofencing (must be at station)
- Digital Vehicle Inspection Checklist (DVIC) with photo upload
- VTO acceptance interface
- Route schedule and performance tracking

### Owner/Dispatcher Web Dashboard (Next.js)
- Route assignment and management
- Driver performance analytics (stops/hour, completion rate)
- Rescue coordination interface
- Financial analytics and cost tracking

---

## 🏗️ Architecture

### Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | Next.js 14 (App Router) | Owner/dispatcher web dashboard |
| **Mobile** | React Native (Expo) | Driver mobile app (iOS + Android) |
| **Backend** | NestJS + Prisma | RESTful API and business logic |
| **Database** | PostgreSQL | Relational data (drivers, routes, schedules) |
| **Cache** | Redis | WebSocket pub/sub and session management |
| **Real-time** | Socket.io | Live route updates and notifications |
| **Infrastructure** | Azure | App Services, PostgreSQL, Redis |
| **IaC** | Bicep | Infrastructure as Code templates |
| **CI/CD** | GitHub Actions | Automated testing and deployment |

### Monorepo Structure

```
dsp-command-central/
├── apps/
│   ├── backend-api/          # NestJS backend
│   ├── web-dashboard/        # Next.js owner/dispatcher UI
│   ├── mobile-app/           # React Native driver app
│   └── desktop-app/          # Electron (post-demo, Cortex scraping)
├── packages/
│   ├── mock-services/        # Demo phase mocks
│   │   ├── cortex-mock/      # Simulated Cortex API
│   │   ├── adp-mock/         # Simulated ADP Workforce
│   │   └── sacramento-data/  # Sacramento dummy data generation
│   ├── shared-types/         # TypeScript interfaces and types
│   └── ui-components/        # Shared React components
├── docs/                     # Documentation (syncs to Notion)
├── infrastructure/azure/     # Bicep templates
└── .claude/                  # Project-specific AI agent configuration
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ LTS
- npm 10+
- PostgreSQL 15+
- Redis 7+
- Azure CLI (for deployment)
- Expo CLI (for mobile app)

### Installation

```bash
# Clone repository
git clone https://github.com/brookside-bi/dsp-command-central.git
cd dsp-command-central

# Install dependencies (all workspaces)
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
npm run db:migrate

# Seed demo data (Sacramento-specific)
npm run db:seed:demo
```

### Development

```bash
# Run all applications in dev mode
npm run dev

# Individual workspaces:
npm run dev --workspace=backend-api
npm run dev --workspace=web-dashboard
npm run dev --workspace=mobile-app
```

### Testing

```bash
# Run all tests
npm test

# Type checking
npm run type-check

# Linting
npm run lint
npm run lint:fix
```

### Deployment

```bash
# Demo environment (DEMO_MODE=true)
/dsp:deploy-demo demo

# Staging environment
npm run deploy:staging

# Production environment (requires confirmation)
npm run deploy:production
```

---

## 🎭 Demo Mode

Demo environment showcases full functionality with realistic Sacramento-specific dummy data:

**Data Characteristics**:
- ✅ All dummy data marked with `_isDummyData: true`
- ✅ Driver names suffixed with "(DUMMY)"
- ✅ Sacramento geographic coordinates (Elk Grove, Rancho Cordova, Galt)
- ✅ Realistic performance distributions (20% top, 50% average, 30% struggling)
- ✅ Banner displayed: "🎭 DEMO MODE - Using Simulated Sacramento Data"

**Mock Integrations**:
- Cortex API: `CortexMockService` (no real Amazon API calls)
- ADP Workforce: `ADPMockService` (no real payroll integration)
- Notifications: Simulated SMS/push (no actual delivery)

**Demo → Production Migration**:
Set `DEMO_MODE=false` and configure real integrations via desktop app (Cortex scraping) and ADP/Paycom API credentials.

---

## 📍 Sacramento Operational Context

**Station**: DSC5 (fictional Sacramento station code)
**Location**: Elk Grove, California

**Coverage Areas**:

| Area | Type | Avg Stops | Avg Packages | Stops/Hour |
|------|------|-----------|--------------|------------|
| Elk Grove | High-Density Residential | 180 | 245 | 20 |
| Rancho Cordova | Mixed Residential/Commercial | 160 | 210 | 18 |
| Galt | Rural Low-Density | 120 | 150 | 12 |

**Performance Benchmarks**:
- Green (On Track): 0-1 stops behind
- Yellow (At Risk): 2-5 stops behind
- Red (Critical): 6+ stops behind (triggers rescue)

---

## 🔗 Integration Points

### Amazon Cortex (Production)
- **Method**: Puppeteer web scraping via desktop app
- **Authentication**: Midway SSO (DSP-provided credentials)
- **Data**: Real-time route status, driver locations, package counts
- **Refresh**: 30-second intervals
- **Fallback**: Manual CSV import if scraping blocked

### ADP Workforce Now
- **Method**: REST API integration
- **Authentication**: OAuth 2.0
- **Use Cases**: VTO time logging, excused absences, payroll sync
- **Demo**: `ADPMockService` (simulated responses)

### Paycom (Alternative Payroll)
- **Method**: REST API integration
- **Use Cases**: Time tracking, payroll sync
- **Demo**: `PaycomMockService`

---

## 🛠️ Custom Slash Commands

Project-specific orchestration commands accelerate development:

```bash
# Orchestrate complete demo environment setup
/dsp:demo-prep [--skip-azure] [--skip-mobile]

# Bidirectional Notion-GitHub documentation sync
/dsp:sync-notion [github-to-notion|notion-to-github|bidirectional]

# One-command Azure deployment
/dsp:deploy-demo [demo|staging|production] [--fresh]
```

---

## 🤖 Custom AI Agents

Project-level agents defined in `.claude/agents/`:

| Agent | Specialization | Triggers |
|-------|---------------|----------|
| `@cortex-integration-architect` | Cortex scraping, mock services | "Cortex", "web scraping", "route data" |
| `@dsp-workflow-orchestrator` | VTO, rescue operations | "VTO", "rescue", "workflow" |
| `@sacramento-data-specialist` | Sacramento dummy data | "dummy data", "Sacramento", "Elk Grove" |

---

## 📊 Success Metrics

**Demo Phase**:
- ✅ Real-time route dashboard operational (30-second refresh)
- ✅ VTO workflow complete (offer → accept → replacement)
- ✅ Driver mobile app functional (iOS + Android)
- ✅ Sacramento dummy data realistic and comprehensive
- ✅ All DEMO MODE indicators visible

**Production Phase**:
- ✅ Desktop app: Cortex scraping <5% error rate
- ✅ ADP/Paycom integration: 99%+ sync accuracy
- ✅ Real-time updates: <2 second latency
- ✅ System uptime: 99.5%+
- ✅ Mobile app: 4.5+ star rating
- ✅ Operational time savings: 15-20 hours/week

---

## 📝 Documentation

**Notion Hub**: [DSP Command Center](https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8)

**Documentation Structure** (synced bidirectionally with Notion):
- `docs/ARCHITECTURE.md` - Technical architecture deep dive
- `docs/API.md` - Backend API reference
- `docs/DEMO_MODE.md` - Demo strategy and migration path
- `docs/features/` - Feature specifications
- `docs/workflows/` - VTO and rescue operation workflows
- `docs/integrations/` - Cortex, ADP, Paycom integration guides
- `docs/data/` - Sacramento geographic and operational data

---

## 🧪 Testing Strategy

**Unit Tests**: >80% coverage (Jest + React Testing Library)
**Integration Tests**: API endpoints, database operations
**E2E Tests**: Critical user journeys (Playwright)
**Mobile Tests**: React Native Testing Library + Detox

---

## 🔐 Security & Compliance

**Credentials Management**:
- ✅ Azure Key Vault for all secrets
- ✅ No hardcoded credentials in code or documentation
- ✅ Environment-based configuration

**Data Privacy**:
- ✅ All demo data clearly marked as dummy
- ✅ No real PII in demo environment
- ✅ DSP-owned credentials for production (not stored externally)

**Web Scraping Legal Compliance**:
- ✅ DSP provides own Cortex credentials (authorized access)
- ✅ Read-only operations (never POST/PUT/DELETE)
- ✅ Rate limiting to mimic human behavior (1 request per 30 seconds)
- ✅ Fallback to manual CSV import if automated access blocked

---

## 💰 Estimated Costs

**Demo Environment** (Azure):
- App Service Plan (B1): $13/month
- PostgreSQL (B_Gen5_1): $25/month
- Redis (C0): $16/month
- **Total**: ~$54/month

**Production Environment** (Azure):
- App Service Plan (S1): $75/month
- PostgreSQL (GP_Gen5_2): $150/month
- Redis (C1): $55/month
- **Total**: ~$280/month

---

## 🤝 Contributing

**Team**:
- **Engineering Lead**: Markus Ahling
- **Business Lead**: Brad Wright
- **Operations Lead**: Stephan Densby
- **DevOps Lead**: Alec Fielding
- **Data Lead**: Mitch Bisbee

**Development Patterns**:
- Plan-then-Execute (P-t-E) for complex features
- ReAct for exploratory tasks
- Supervisor/Orchestrator for multi-agent coordination

**Brookside BI Brand Voice**:
All documentation, code comments, and commit messages follow Brookside BI brand guidelines emphasizing outcome-focused, solution-oriented language. See `CLAUDE.md` for full guidelines.

---

## 📞 Support & Contact

**Brookside BI**
Consultations@BrooksideBI.com
+1 209 487 2047

**Notion Documentation**: [DSP Command Center](https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8)
**GitHub Issues**: [Report Issues](https://github.com/brookside-bi/dsp-command-central/issues)

---

## 📜 License

UNLICENSED - Proprietary software for Amazon DSP operations.

---

**Built with** ❤️ **by Brookside BI** - *Driving measurable outcomes through structured innovation*

🤖 *Generated with Claude Code*
