# /dsp:deploy-demo

Execute one-command Azure deployment for DSP Command Central demo environment, provisioning infrastructure, deploying applications, seeding data, and configuring environments through automated orchestration.

---

## Purpose

Streamline demo environment deployment to Azure by consolidating infrastructure provisioning, application builds, database setup, and environment configuration into a single automated workflow.

**Best for**: Rapid demo environment creation, disaster recovery, or blue-green deployment testing.

---

## Usage

```bash
/dsp:deploy-demo [environment] [--skip-tests] [--skip-seed] [--fresh]
```

### Parameters

- `environment`: Target deployment environment
  - `demo` (default): Demo environment with `DEMO_MODE=true`
  - `staging`: Staging environment for pre-production testing
  - `production`: Production environment (requires confirmation)

### Options

- `--skip-tests`: Skip test execution before deployment (not recommended)
- `--skip-seed`: Skip database seeding (use existing data)
- `--fresh`: Destroy existing infrastructure and redeploy from scratch

---

## Deployment Architecture

### Azure Resources Provisioned

```
Resource Group: rg-dsp-command-demo
├── App Service Plan: asp-dsp-command-demo (B1 tier)
├── App Service (Backend): app-dsp-api-demo
├── App Service (Frontend): app-dsp-web-demo
├── Azure Database for PostgreSQL: psql-dsp-demo
├── Azure Cache for Redis: redis-dsp-demo
├── Application Insights: appi-dsp-demo
└── Key Vault: kv-dsp-secrets-demo
```

**Estimated Monthly Cost** (Demo Tier):
- App Service Plan (B1): $13.14/month
- PostgreSQL (B_Gen5_1): $24.82/month
- Redis (C0): $16.06/month
- App Insights: $0 (pay-as-you-go)
- **Total**: ~$54/month

---

## Execution Flow

### Phase 1: Pre-Deployment Validation (2-3 minutes)

1. **Verify Azure Authentication**
   ```bash
   az account show
   az account set --subscription "Brookside BI Subscription"
   ```

2. **Run Application Tests** (unless `--skip-tests`)
   - Backend API: `npm run test`
   - Web Dashboard: `npm run test:e2e`
   - Mobile App: `npm run test:integration`
   - Coverage threshold: >80%

3. **Build Applications**
   - Backend: `npm run build --workspace=backend-api`
   - Web Dashboard: `npm run build --workspace=web-dashboard`
   - Verify build artifacts generated

4. **Validate Bicep Templates**
   ```bash
   az bicep build --file infrastructure/azure/main.bicep
   az deployment group validate \
     --resource-group rg-dsp-command-demo \
     --template-file infrastructure/azure/main.bicep
   ```

### Phase 2: Infrastructure Provisioning (10-15 minutes)

5. **Create Resource Group** (if not exists)
   ```bash
   az group create \
     --name rg-dsp-command-demo \
     --location westus2 \
     --tags Environment=Demo Project=DSP-Command-Central
   ```

6. **Deploy Bicep Templates**
   - Invoke `@deployment-orchestrator`
   - Execute deployment:
     ```bash
     az deployment group create \
       --resource-group rg-dsp-command-demo \
       --template-file infrastructure/azure/main.bicep \
       --parameters @infrastructure/azure/demo.parameters.json
     ```
   - Monitor deployment progress
   - Capture resource IDs for next steps

7. **Configure Key Vault Secrets**
   ```bash
   # Database connection string
   az keyvault secret set \
     --vault-name kv-dsp-secrets-demo \
     --name DATABASE-URL \
     --value "postgresql://..."

   # Redis connection string
   az keyvault secret set \
     --vault-name kv-dsp-secrets-demo \
     --name REDIS-URL \
     --value "redis://..."

   # JWT secret
   az keyvault secret set \
     --vault-name kv-dsp-secrets-demo \
     --name JWT-SECRET \
     --value "$(openssl rand -base64 32)"
   ```

### Phase 3: Database Setup (5 minutes)

8. **Run Database Migrations**
   ```bash
   # Set DATABASE_URL from Key Vault
   export DATABASE_URL=$(az keyvault secret show \
     --vault-name kv-dsp-secrets-demo \
     --name DATABASE-URL \
     --query value -o tsv)

   # Execute Prisma migrations
   npm run migrate:deploy
   ```

9. **Seed Demo Data** (unless `--skip-seed`)
   - Invoke `@sacramento-data-specialist`
   - Generate 30 driver profiles, 28 routes, 500+ addresses
   - Execute seed script: `npm run seed:demo`
   - Verify data integrity:
     ```sql
     SELECT COUNT(*) FROM drivers WHERE "_isDummyData" = true;
     SELECT COUNT(*) FROM routes WHERE "_isDummyData" = true;
     ```

### Phase 4: Application Deployment (10-15 minutes)

10. **Deploy Backend API**
    ```bash
    # Create deployment package
    cd apps/backend-api
    npm run build
    zip -r deploy.zip dist/ node_modules/ package.json

    # Deploy to Azure App Service
    az webapp deployment source config-zip \
      --resource-group rg-dsp-command-demo \
      --name app-dsp-api-demo \
      --src deploy.zip
    ```

11. **Configure Backend Environment Variables**
    ```bash
    az webapp config appsettings set \
      --resource-group rg-dsp-command-demo \
      --name app-dsp-api-demo \
      --settings \
        DEMO_MODE=true \
        DATABASE_URL="@Microsoft.KeyVault(SecretUri=...)" \
        REDIS_URL="@Microsoft.KeyVault(SecretUri=...)" \
        JWT_SECRET="@Microsoft.KeyVault(SecretUri=...)" \
        NODE_ENV=production
    ```

12. **Deploy Web Dashboard**
    ```bash
    # Build Next.js app
    cd apps/web-dashboard
    npm run build

    # Deploy to Azure App Service
    az webapp deployment source config-zip \
      --resource-group rg-dsp-command-demo \
      --name app-dsp-web-demo \
      --src deploy.zip
    ```

13. **Configure Web Dashboard Environment**
    ```bash
    az webapp config appsettings set \
      --resource-group rg-dsp-command-demo \
      --name app-dsp-web-demo \
      --settings \
        NEXT_PUBLIC_API_URL="https://app-dsp-api-demo.azurewebsites.net" \
        NEXT_PUBLIC_DEMO_MODE=true
    ```

### Phase 5: Deployment Verification (5 minutes)

14. **Health Check Endpoints**
    ```bash
    # Backend API health
    curl https://app-dsp-api-demo.azurewebsites.net/health

    # Web dashboard health
    curl https://app-dsp-web-demo.azurewebsites.net/api/health

    # Database connectivity
    curl https://app-dsp-api-demo.azurewebsites.net/health/database

    # Redis connectivity
    curl https://app-dsp-api-demo.azurewebsites.net/health/redis
    ```

15. **Smoke Tests**
    - Load web dashboard: Verify route grid displays
    - Test WebSocket connection: Confirm 30-second updates
    - API endpoint test: `GET /api/v1/routes`
    - Authentication test: JWT token generation

16. **Application Insights Verification**
    - Confirm telemetry flowing to App Insights
    - Check for deployment errors in logs
    - Verify performance metrics baseline

### Phase 6: Documentation & Reporting (3 minutes)

17. **Update Notion DSP Command Center**
    - Create deployment entry with resource IDs
    - Link to Azure Portal resources
    - Document deployment URLs
    - Record deployment timestamp

18. **Update GitHub Documentation**
    - Update `docs/DEPLOYMENT.md` with:
      - Resource group details
      - Application URLs
      - Database connection instructions
      - Environment variables reference
    - Commit: "docs: Update demo deployment configuration 🤖"

19. **Generate Deployment Report**
    - Create summary with all URLs and credentials
    - Include smoke test results
    - Document any warnings or errors
    - Provide rollback instructions

20. **Log Activity**
    - Update Agent Activity Hub: https://www.notion.so/72b879f213bd4edb9c59b43089dbef21
    - Record deployment completion
    - Link to Azure resources
    - Document next steps

---

## Success Criteria

✅ **Infrastructure**:
- All Azure resources provisioned successfully
- Resource group contains expected resources
- Key Vault secrets configured
- Application Insights telemetry flowing

✅ **Database**:
- Migrations executed successfully
- Demo data seeded (30 drivers, 28 routes)
- Connection pooling configured
- Backup policy enabled

✅ **Applications**:
- Backend API deployed and accessible
- Web dashboard deployed and accessible
- Environment variables configured correctly
- HTTPS enabled on all endpoints

✅ **Verification**:
- Health checks return 200 OK
- Web dashboard displays route data
- WebSocket real-time updates functional
- No critical errors in Application Insights

---

## Output Example

```markdown
# DSP Command Central Demo Deployment - Complete ✅

**Deployment Time**: 28 minutes
**Environment**: Demo (DEMO_MODE=true)
**Azure Region**: West US 2
**Deployment ID**: dsp-demo-20251024-103000

---

## Deployment Summary

**Resource Group**: rg-dsp-command-demo
**Subscription**: Brookside BI Subscription (cfacbbe8-a2a3-445f-a188-68b3b35f0c84)
**Deployment Status**: ✅ Success

---

## Application URLs

**Web Dashboard (Owner/Dispatcher)**:
https://app-dsp-web-demo.azurewebsites.net

**Backend API**:
https://app-dsp-api-demo.azurewebsites.net

**API Documentation**:
https://app-dsp-api-demo.azurewebsites.net/api-docs

**Health Check**:
https://app-dsp-api-demo.azurewebsites.net/health
Status: ✅ Healthy (200 OK)

---

## Azure Resources

| Resource Type | Resource Name | Resource ID |
|---------------|---------------|-------------|
| App Service Plan | asp-dsp-command-demo | /subscriptions/.../asp-dsp-command-demo |
| App Service (API) | app-dsp-api-demo | /subscriptions/.../app-dsp-api-demo |
| App Service (Web) | app-dsp-web-demo | /subscriptions/.../app-dsp-web-demo |
| PostgreSQL Server | psql-dsp-demo | /subscriptions/.../psql-dsp-demo |
| Redis Cache | redis-dsp-demo | /subscriptions/.../redis-dsp-demo |
| Application Insights | appi-dsp-demo | /subscriptions/.../appi-dsp-demo |
| Key Vault | kv-dsp-secrets-demo | /subscriptions/.../kv-dsp-secrets-demo |

**Azure Portal**:
https://portal.azure.com/#@brooksidebi.com/resource/subscriptions/cfacbbe8-a2a3-445f-a188-68b3b35f0c84/resourceGroups/rg-dsp-command-demo

---

## Database Configuration

**Server**: psql-dsp-demo.postgres.database.azure.com
**Database**: dsp_command_demo
**SSL**: Required
**Connection Pooling**: Enabled (max 100 connections)

**Migration Status**: ✅ All migrations applied (12 total)
**Seed Status**: ✅ Demo data loaded
- Drivers: 30 profiles
- Routes: 28 active routes
- Addresses: 512 Sacramento locations

---

## Environment Variables

**Backend API**:
- DEMO_MODE: `true`
- NODE_ENV: `production`
- DATABASE_URL: [Key Vault Reference]
- REDIS_URL: [Key Vault Reference]
- JWT_SECRET: [Key Vault Reference]

**Web Dashboard**:
- NEXT_PUBLIC_API_URL: `https://app-dsp-api-demo.azurewebsites.net`
- NEXT_PUBLIC_DEMO_MODE: `true`

---

## Smoke Test Results

✅ **Backend API Health**: 200 OK
✅ **Web Dashboard Load**: 200 OK
✅ **Database Connectivity**: ✅ Connected
✅ **Redis Connectivity**: ✅ Connected
✅ **WebSocket Connection**: ✅ Real-time updates working
✅ **Authentication**: ✅ JWT tokens generated successfully
✅ **Route Data**: ✅ 28 routes displayed in dashboard
✅ **Application Insights**: ✅ Telemetry flowing

**Performance Metrics**:
- API Response Time: 85ms (p95)
- Web Dashboard Load Time: 1.2s
- WebSocket Update Latency: 150ms

---

## Cost Estimate

**Monthly Costs** (Demo Tier):
- App Service Plan (B1): $13.14/month
- PostgreSQL (B_Gen5_1): $24.82/month
- Redis (C0): $16.06/month
- Application Insights: ~$5/month (estimated)
- Data Transfer: ~$2/month (estimated)

**Total Estimated**: ~$61/month

**Cost Optimization Recommendations**:
- Upgrade to production tier when ready (higher performance)
- Enable auto-scaling for App Service Plan
- Configure Redis cache eviction policies
- Set up cost alerts via Azure Cost Management

---

## Rollback Instructions

If deployment needs to be rolled back:

```bash
# 1. Delete resource group
az group delete --name rg-dsp-command-demo --yes --no-wait

# 2. Redeploy from last known good commit
git checkout <previous-commit-sha>
/dsp:deploy-demo demo --fresh
```

**Last Known Good Deployment**: 2025-10-21 (commit: a1b2c3d4)

---

## Next Steps

1. **Mobile App Deployment**: Build and distribute iOS/Android apps via Expo EAS
2. **Domain Configuration**: Map custom domain to App Services
3. **SSL Certificate**: Upload SSL certificate for custom domain
4. **Monitoring Setup**: Configure Application Insights alerts
5. **Backup Verification**: Test PostgreSQL automated backups
6. **Load Testing**: Execute performance tests with JMeter
7. **Security Scan**: Run penetration testing and vulnerability scan

---

## Documentation Updated

**Notion**: https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8
**GitHub**: `docs/DEPLOYMENT.md`
**Agent Activity Log**: https://www.notion.so/72b879f213bd4edb9c59b43089dbef21

---

## Troubleshooting

**If backend API returns 500 errors**:
1. Check Application Insights logs: https://portal.azure.com/#@brooksidebi.com/resource/.../appi-dsp-demo
2. Verify Key Vault secrets are accessible
3. Check database connection string validity
4. Review environment variable configuration

**If web dashboard won't load**:
1. Verify API URL environment variable set correctly
2. Check CORS configuration in backend
3. Review browser console for errors
4. Confirm App Service is running (not stopped)

**If WebSocket updates aren't working**:
1. Verify WebSocket support enabled on App Service
2. Check Redis connection for pub/sub
3. Review Socket.io server configuration
4. Test WebSocket connection with wscat

---

**Deployment Completed By**: @deployment-orchestrator, @build-architect, @database-architect
**Deployment Date**: 2025-10-24 10:30:00 UTC
**Next Deployment**: Scheduled for staging environment

🚀 **Demo environment is live and ready for stakeholder access!**
```

---

## Production Deployment Considerations

### Differences from Demo Deployment

**When deploying to production**:
1. **Environment Variables**:
   - Set `DEMO_MODE=false`
   - Configure real Cortex credentials in Key Vault
   - Set up ADP/Paycom API credentials

2. **Infrastructure Tier**:
   - Upgrade App Service Plan: B1 → S1 (production tier)
   - Upgrade PostgreSQL: B_Gen5_1 → GP_Gen5_2 (general purpose)
   - Upgrade Redis: C0 → C1 (larger cache)

3. **Security Hardening**:
   - Enable Azure AD authentication for PostgreSQL
   - Configure App Service Managed Identity
   - Set up Azure Front Door for DDoS protection
   - Enable Web Application Firewall (WAF)

4. **Monitoring & Alerts**:
   - Configure Application Insights alerts:
     - API response time >500ms
     - Error rate >5%
     - Database CPU >80%
   - Set up Azure Monitor action groups
   - Configure PagerDuty integration

5. **Backup & DR**:
   - Enable PostgreSQL geo-redundant backups
   - Configure App Service backup policy
   - Set up disaster recovery plan with secondary region

6. **Data Migration**:
   - Remove dummy data: `DELETE FROM * WHERE "_isDummyData" = true`
   - Import real driver roster from DSP
   - Configure Cortex scraping in desktop app
   - Set up ADP/Paycom sync schedules

**Estimated Production Cost**: ~$250-300/month

---

## Error Handling

**If Bicep Deployment Fails**:
1. Review deployment error messages
2. Check Azure subscription quotas
3. Verify resource naming constraints
4. Retry with `--fresh` flag to start clean

**If Database Migration Fails**:
1. Check PostgreSQL firewall rules
2. Verify connection string in Key Vault
3. Manually connect and debug:
   ```bash
   psql "postgresql://..."
   ```
4. Rollback migrations if needed: `npm run migrate:rollback`

**If App Service Deployment Fails**:
1. Check deployment logs in Azure Portal
2. Verify zip file integrity
3. Ensure App Service has sufficient disk space
4. Retry deployment with verbose logging

---

**Command Ready**: /dsp:deploy-demo initialized for automated Azure deployment
