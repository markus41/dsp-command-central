# /dsp:demo-prep

Orchestrate complete DSP Command Central demo environment preparation through coordinated multi-agent execution establishing production-ready demonstration capabilities.

---

## Purpose

Automate full demo environment setup including Sacramento dummy data seeding, Azure deployment, mobile app builds, Notion synchronization, and documentation updates in a single orchestrated workflow.

**Best for**: Rapid demo environment preparation before stakeholder presentations or investor showcases.

---

## Usage

```bash
/dsp:demo-prep [--skip-azure] [--skip-mobile] [--skip-notion]
```

### Options

- `--skip-azure`: Skip Azure infrastructure provisioning and deployment
- `--skip-mobile`: Skip mobile app build (Expo EAS)
- `--skip-notion`: Skip Notion documentation sync

---

## Execution Flow

### Phase 1: Data Preparation (5-10 minutes)

1. **Generate Sacramento Dummy Data**
   - Invoke `@sacramento-data-specialist` to create:
     - 30 driver profiles (ethnic diversity, performance tiers)
     - 28 daily routes (Elk Grove, Rancho Cordova, Galt)
     - 500+ realistic Sacramento addresses
     - VTO and rescue scenarios

2. **Seed Database**
   - Execute Prisma seed script: `npm run seed:demo`
   - Verify data integrity with test queries
   - Confirm all records marked `_isDummyData: true`

### Phase 2: Application Builds (10-15 minutes)

3. **Build Backend API**
   - Install dependencies: `npm install`
   - Run type checking: `npm run type-check`
   - Execute tests: `npm run test`
   - Build production bundle: `npm run build`

4. **Build Web Dashboard**
   - Install dependencies in web-dashboard workspace
   - Run Tailwind CSS build
   - Execute Next.js production build
   - Generate static assets

5. **Build Mobile App** (unless `--skip-mobile`)
   - Invoke `@build-architect` to trigger Expo EAS build
   - Build iOS and Android variants
   - Generate QR codes for demo testing
   - Upload to internal distribution

### Phase 3: Azure Deployment (15-20 minutes, unless `--skip-azure`)

6. **Provision Azure Infrastructure**
   - Invoke `@deployment-orchestrator`
   - Deploy Bicep templates:
     - Azure App Service (backend API)
     - Azure Database for PostgreSQL
     - Azure Cache for Redis
     - Azure App Service (web dashboard)
   - Configure environment variables:
     - `DEMO_MODE=true`
     - `DATABASE_URL` (PostgreSQL connection)
     - `REDIS_URL` (Redis connection)

7. **Deploy Applications**
   - Deploy backend API to Azure App Service
   - Deploy web dashboard to Azure App Service
   - Run database migrations: `npm run migrate:deploy`
   - Seed demo data on production database
   - Verify deployments with smoke tests

### Phase 4: Documentation Sync (5 minutes, unless `--skip-notion`)

8. **Sync to Notion DSP Command Center**
   - Invoke `@notion-mcp-specialist`
   - Update Notion pages:
     - DSP Command Center (main): https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8
     - Brookside BI Home: https://www.notion.so/Brookside-BI-Home-29386779099a803eb71fcf3ef3bc4f77
   - Create/update deployment status page
   - Link to Azure resources
   - Document mobile app QR codes

9. **Sync GitHub Documentation**
   - Update README.md with deployment URLs
   - Update docs/DEPLOYMENT.md with Azure resource IDs
   - Commit changes: "docs: Update demo environment deployment status 🤖"
   - Push to GitHub

### Phase 5: Verification & Reporting (5 minutes)

10. **Run End-to-End Tests**
    - Web dashboard: Load route dashboard, verify WebSocket updates
    - Mobile app: Test time clock, DVIC, VTO acceptance
    - Backend API: Health check endpoints, database connectivity

11. **Generate Demo Report**
    - Create summary document with:
      - Deployment URLs (web dashboard, API endpoints)
      - Mobile app QR codes (iOS, Android)
      - Test credentials (demo users)
      - Known limitations (dummy data notice)
      - Next steps (integration timeline)

12. **Log Activity**
    - Update Agent Activity Hub: https://www.notion.so/72b879f213bd4edb9c59b43089dbef21
    - Record demo prep completion timestamp
    - Document any errors encountered
    - Link to deployed resources

---

## Success Criteria

✅ **Data Quality**:
- 30 driver profiles generated with realistic performance distribution
- 28 routes assigned to Sacramento areas (Elk Grove, Rancho, Galt)
- All dummy data marked `_isDummyData: true` and names suffixed "(DUMMY)"

✅ **Application Builds**:
- Backend API tests pass (>80% coverage)
- Web dashboard builds without errors
- Mobile app successfully builds for iOS and Android

✅ **Azure Deployment**:
- All Azure resources provisioned successfully
- Applications deployed and accessible via URLs
- Database migrations complete
- Environment variables configured correctly

✅ **Documentation**:
- Notion DSP Command Center updated with deployment status
- GitHub README.md reflects current deployment URLs
- Mobile app QR codes documented and accessible

✅ **Verification**:
- Web dashboard displays real-time route data
- Mobile app connects to backend API
- WebSocket updates functioning (30-second refresh)
- All demo features operational

---

## Output Example

```markdown
# DSP Command Central Demo Environment - Preparation Complete ✅

**Preparation Time**: 35 minutes
**Status**: Ready for Demo

---

## Deployment URLs

**Web Dashboard (Owner/Dispatcher)**:
https://dsp-command-web.azurewebsites.net

**Backend API**:
https://dsp-command-api.azurewebsites.net

**API Health Check**:
https://dsp-command-api.azurewebsites.net/health
Status: ✅ Healthy

---

## Mobile App Access

**iOS (TestFlight)**:
QR Code: [Generated QR Code Image]
URL: https://testflight.apple.com/join/XXXXXXXX

**Android (Internal Testing)**:
QR Code: [Generated QR Code Image]
URL: https://play.google.com/apps/internaltest/XXXXXXXX

---

## Demo Accounts

**Dispatcher Account**:
- Email: dispatcher@dummydsp.com
- Password: Demo2025!

**Driver Accounts** (30 total, select examples):
- Carlos Rodriguez (DUMMY): carlos.rodriguez@dummydsp.com / Demo2025!
- Maria Gonzalez (DUMMY): maria.gonzalez@dummydsp.com / Demo2025!
- John Anderson (DUMMY): john.anderson@dummydsp.com / Demo2025!

---

## Demo Data Summary

**Routes**: 28 active routes (Elk Grove, Rancho Cordova, Galt)
**Drivers**: 30 driver profiles (20% top, 50% average, 30% struggling)
**Addresses**: 500+ Sacramento delivery locations
**Status Distribution**:
- Green (On Track): 15 routes
- Yellow (At Risk): 8 routes
- Red (Critical): 5 routes

---

## Key Features Demonstrated

✅ Real-time route dashboard with color-coded status
✅ VTO workflow (offer → acceptance → replacement)
✅ Rescue operations (automatic assignment when 6+ behind)
✅ Driver mobile app (time clock, DVIC, schedule)
✅ WebSocket real-time updates (30-second refresh)
✅ Sacramento geographic visualization

---

## Known Limitations (Demo Mode)

⚠️ **All data is simulated**: Banner displayed "🎭 DEMO MODE"
⚠️ **No real Cortex integration**: Using CortexMockService
⚠️ **No real ADP integration**: Using ADPMockService
⚠️ **Driver names marked as dummy**: "(DUMMY)" suffix on all names
⚠️ **Simulated notifications**: No actual SMS/push sent

---

## Next Steps for Production

1. **Cortex Integration**: Build desktop app with Puppeteer scraping
2. **ADP Integration**: Implement real ADP Workforce API
3. **Remove Demo Mode**: Set `DEMO_MODE=false` environment variable
4. **Real Driver Data**: Import actual driver roster from DSP
5. **Security Review**: Penetration testing, credential management audit

---

## Resources

**Notion Documentation**: https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8
**GitHub Repository**: [Link when created]
**Agent Activity Log**: https://www.notion.so/72b879f213bd4edb9c59b43089dbef21

---

**Demo Prepared By**: @build-architect, @deployment-orchestrator, @sacramento-data-specialist, @notion-mcp-specialist
**Preparation Date**: 2025-10-24
**Next Demo Review**: Schedule with stakeholders

🎉 **Demo environment is ready for stakeholder presentation!**
```

---

## Error Handling

**If Azure Deployment Fails**:
1. Check Azure CLI authentication: `az account show`
2. Verify subscription access: `az account list`
3. Review Bicep template syntax errors
4. Retry deployment: `npm run deploy:demo -- --retry`

**If Mobile App Build Fails**:
1. Verify Expo EAS credentials configured
2. Check app.json configuration
3. Review build logs in Expo dashboard
4. Retry build: `eas build --platform all`

**If Database Seed Fails**:
1. Verify PostgreSQL connection: `npm run db:test-connection`
2. Check Prisma schema migrations: `npm run migrate:status`
3. Clear database and retry: `npm run db:reset && npm run seed:demo`

**If Notion Sync Fails**:
1. Verify Notion MCP connection: `claude mcp list`
2. Check Notion API token validity
3. Retry sync: `/dsp:sync-notion --force`

---

## Performance Optimization

**Parallel Execution**:
- Run Phase 2 (Application Builds) in parallel using Turborepo caching
- Execute Azure resource provisioning concurrently (App Service + Database + Redis)
- Build iOS and Android mobile apps simultaneously

**Caching Strategy**:
- Use Turborepo remote cache for faster subsequent builds
- Cache npm dependencies with `npm ci`
- Reuse Docker layers for Azure App Service deployments

**Estimated Total Time**:
- **Full Execution**: 35-45 minutes
- **Cached Builds**: 20-25 minutes
- **Skip Azure**: 15-20 minutes
- **Skip Mobile**: 25-30 minutes

---

**Command Ready**: /dsp:demo-prep initialized for orchestrated demo environment preparation
