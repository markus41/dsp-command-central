# DSP Command Central - Azure Infrastructure

Establish scalable cloud infrastructure to support DSP operations platform with PostgreSQL, Redis, and App Services for backend/frontend deployment.

**Best for**: Production-ready infrastructure with automatic backups, monitoring, and managed identity security.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      Azure Subscription                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐  │
│  │  Backend API │────▶│ PostgreSQL   │     │  Redis Cache │  │
│  │  App Service │     │  Flexible    │────▶│  (Session)   │  │
│  └──────┬───────┘     └──────────────┘     └──────────────┘  │
│         │                                                      │
│         │ WebSocket                                           │
│         │                                                      │
│  ┌──────▼───────┐     ┌──────────────┐     ┌──────────────┐  │
│  │ Web Dashboard│────▶│  Key Vault   │────▶│  App Insights│  │
│  │  App Service │     │  (Secrets)   │     │  (Monitoring)│  │
│  └──────────────┘     └──────────────┘     └──────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Resource Components

### Compute
- **App Service Plan**: Shared hosting plan for backend and web applications
  - **Dev**: B1 (1 core, 1.75 GB RAM) - ~$13/month
  - **Staging**: P1v3 (2 cores, 8 GB RAM) - ~$146/month
  - **Prod**: P2v3 (4 cores, 16 GB RAM) - ~$292/month

- **Backend App Service**: NestJS API with WebSocket support
  - Node.js 20 LTS runtime
  - Managed Identity enabled
  - Health check endpoint: `/api/health`

- **Web Dashboard App Service**: Next.js 14 application
  - Node.js 20 LTS runtime
  - Managed Identity enabled
  - Server-side rendering with App Router

### Data Layer
- **PostgreSQL Flexible Server**: Primary application database
  - **Dev**: Standard_B1ms (1 vCore, 2 GB RAM) - ~$12/month
  - **Staging**: Standard_D2s_v3 (2 vCores, 8 GB RAM) - ~$73/month
  - **Prod**: Standard_D4s_v3 (4 vCores, 16 GB RAM) - ~$146/month
  - Version: PostgreSQL 15
  - Backup retention: 7 days (dev), 35 days (prod)
  - Geo-redundancy: Disabled (dev), Enabled (prod)

- **Azure Cache for Redis**: Session storage and caching
  - **Dev**: Basic C0 (250 MB) - ~$17/month
  - **Staging**: Standard C1 (1 GB) - ~$74/month
  - **Prod**: Premium P1 (6 GB) - ~$292/month
  - TLS 1.2 enforced, non-SSL port disabled
  - Max memory policy: allkeys-lru

### Security & Monitoring
- **Key Vault**: Centralized secrets management
  - Standard SKU with RBAC authorization
  - Soft delete enabled (7 days dev, 90 days prod)
  - Purge protection enabled in production

- **Application Insights**: Real-time monitoring
  - Workspace-based ingestion via Log Analytics
  - 30-day retention (dev), 90-day retention (prod)
  - Performance tracking, failure detection, usage analytics

- **Log Analytics Workspace**: Centralized logging
  - PerGB2018 pricing tier
  - Integrated with Application Insights

---

## Cost Optimization

### Environment-Based SKUs

| Environment | Monthly Cost | Annual Cost | Use Case |
|-------------|-------------|-------------|----------|
| **Dev** | ~$60 | ~$720 | Development and testing |
| **Staging** | ~$367 | ~$4,404 | Pre-production validation |
| **Prod** | ~$746 | ~$8,952 | Production workloads |

**Cost Breakdown (Dev)**:
- App Service Plan B1: $13
- PostgreSQL Standard_B1ms: $12
- Redis Basic C0: $17
- Key Vault: $0.03 per 10,000 operations
- Application Insights: $2.30 per GB ingested
- Storage & Networking: ~$5-10

**Savings Strategy**:
- 87% cost reduction (dev vs prod) through SKU selection
- Shared App Service Plan (2 apps on 1 plan)
- Burstable database tier for dev environments
- 7-day backup retention vs 35-day in production

---

## Deployment

### Prerequisites

```powershell
# 1. Azure CLI installed
az --version

# 2. Authenticated to Azure
az login
az account set --subscription cfacbbe8-a2a3-445f-a188-68b3b35f0c84

# 3. Store database password in Key Vault
az keyvault secret set `
  --vault-name kv-brookside-secrets `
  --name dsp-postgres-password `
  --value "<SECURE_PASSWORD>"
```

### Deploy Infrastructure

```powershell
# Development environment
.\infra\deploy.ps1 -Environment dev

# Preview changes without deploying (what-if mode)
.\infra\deploy.ps1 -Environment prod -WhatIf

# Production deployment
.\infra\deploy.ps1 -Environment prod
```

### Manual Deployment (Alternative)

```powershell
# Validate template
az deployment sub validate `
  --location westus2 `
  --template-file infra/main.bicep `
  --parameters infra/parameters.dev.json

# Deploy to subscription scope
az deployment sub create `
  --location westus2 `
  --name "dsp-command-$(Get-Date -Format 'yyyyMMdd-HHmmss')" `
  --template-file infra/main.bicep `
  --parameters infra/parameters.dev.json
```

---

## Post-Deployment Configuration

### 1. Store Application Secrets

```powershell
# JWT secret for backend authentication
az keyvault secret set `
  --vault-name kv-dsp-dev-<suffix> `
  --name jwt-secret `
  --value "$(openssl rand -base64 32)"

# NextAuth secret for web dashboard
az keyvault secret set `
  --vault-name kv-dsp-dev-<suffix> `
  --name nextauth-secret `
  --value "$(openssl rand -base64 32)"
```

### 2. Configure GitHub Actions

```yaml
# .github/workflows/deploy.yml
env:
  AZURE_SUBSCRIPTION_ID: cfacbbe8-a2a3-445f-a188-68b3b35f0c84
  BACKEND_APP_NAME: app-dsp-backend-dev-<suffix>
  WEB_APP_NAME: app-dsp-web-dev-<suffix>
```

### 3. Deploy Application Code

```powershell
# Backend API deployment
cd apps/backend-api
npm run build
az webapp deployment source config-zip `
  --resource-group rg-dsp-command-dev `
  --name app-dsp-backend-dev-<suffix> `
  --src dist.zip

# Web Dashboard deployment
cd apps/web-dashboard
npm run build
az webapp deployment source config-zip `
  --resource-group rg-dsp-command-dev `
  --name app-dsp-web-dev-<suffix> `
  --src .next.zip
```

### 4. Initialize Database

```powershell
# Run Prisma migrations
npm run db:migrate --workspace=backend-api

# Seed demo data
npm run db:seed:demo --workspace=backend-api
```

---

## Monitoring & Operations

### Health Checks

```powershell
# Backend API health
curl https://app-dsp-backend-dev-<suffix>.azurewebsites.net/api/health

# Web Dashboard health
curl https://app-dsp-web-dev-<suffix>.azurewebsites.net/api/health
```

### Application Insights Queries

```kusto
// Failed requests in last hour
requests
| where timestamp > ago(1h)
| where success == false
| summarize count() by name, resultCode

// Average response time by endpoint
requests
| where timestamp > ago(24h)
| summarize avg(duration) by name
| order by avg_duration desc

// WebSocket connection issues
traces
| where message contains "WebSocket"
| where severityLevel >= 2
| project timestamp, message, severityLevel
```

### Database Monitoring

```powershell
# Connect to PostgreSQL
psql "host=psql-dsp-dev-<suffix>.postgres.database.azure.com port=5432 dbname=dsp_command user=dspadmin@psql-dsp-dev-<suffix> sslmode=require"

# Query active connections
SELECT count(*) FROM pg_stat_activity;

# Check database size
SELECT pg_size_pretty(pg_database_size('dsp_command'));
```

---

## Security Best Practices

### Implemented
✅ **Managed Identity**: App Services access Key Vault without passwords
✅ **HTTPS Only**: TLS 1.2 minimum, HTTP redirects to HTTPS
✅ **Secrets in Key Vault**: No hardcoded credentials
✅ **RBAC Authorization**: Key Vault uses role-based access control
✅ **Firewall Rules**: PostgreSQL allows Azure services only
✅ **Soft Delete**: 7-day (dev) / 90-day (prod) Key Vault soft delete
✅ **Backup Automation**: Daily PostgreSQL backups with geo-redundancy (prod)

### Recommended Next Steps
- [ ] Enable Azure Front Door for CDN and WAF
- [ ] Configure Private Endpoints for PostgreSQL and Redis
- [ ] Implement Azure AD authentication for PostgreSQL
- [ ] Set up Azure Monitor alerts for critical metrics
- [ ] Enable Defender for Cloud for security posture management

---

## Troubleshooting

### Issue: App Service can't access Key Vault

**Solution**: Verify managed identity has Key Vault Secrets User role

```powershell
$principalId = az webapp identity show `
  --name app-dsp-backend-dev-<suffix> `
  --resource-group rg-dsp-command-dev `
  --query principalId -o tsv

az role assignment create `
  --role "Key Vault Secrets User" `
  --assignee $principalId `
  --scope /subscriptions/cfacbbe8-a2a3-445f-a188-68b3b35f0c84/resourceGroups/rg-dsp-command-dev/providers/Microsoft.KeyVault/vaults/kv-dsp-dev-<suffix>
```

### Issue: Database connection timeout

**Solution**: Verify firewall rules and connection string

```powershell
# Check firewall rules
az postgres flexible-server firewall-rule list `
  --resource-group rg-dsp-command-dev `
  --name psql-dsp-dev-<suffix>

# Test connection
psql "postgresql://dspadmin:<password>@psql-dsp-dev-<suffix>.postgres.database.azure.com:5432/dsp_command?sslmode=require"
```

### Issue: Redis connection refused

**Solution**: Verify TLS configuration and access keys

```powershell
# Get Redis connection details
az redis show `
  --name redis-dsp-dev-<suffix> `
  --resource-group rg-dsp-command-dev `
  --query "{hostName: hostName, sslPort: sslPort, enableNonSslPort: enableNonSslPort}"

# Test connection (requires redis-cli)
redis-cli -h redis-dsp-dev-<suffix>.redis.cache.windows.net -p 6380 --tls --askpass
```

---

## Cleanup

### Delete Infrastructure (DANGER)

```powershell
# Delete entire resource group (IRREVERSIBLE)
az group delete --name rg-dsp-command-dev --yes --no-wait

# Purge soft-deleted Key Vault (if purge protection disabled)
az keyvault purge --name kv-dsp-dev-<suffix>
```

---

## References

- [Azure App Service Documentation](https://learn.microsoft.com/en-us/azure/app-service/)
- [PostgreSQL Flexible Server Documentation](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/)
- [Azure Cache for Redis Documentation](https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/)
- [Azure Key Vault Documentation](https://learn.microsoft.com/en-us/azure/key-vault/)
- [Bicep Template Reference](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/)

---

**Brookside BI Innovation Nexus** - Sustainable cloud infrastructure built for scale.
