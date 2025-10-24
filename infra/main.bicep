/**
 * Establish Azure infrastructure to support DSP Command Central operations platform.
 * Best for: Production deployment with PostgreSQL, Redis, and App Services for backend/frontend.
 */

targetScope = 'subscription'

// Parameters
@description('Environment name (dev, staging, prod)')
@allowed(['dev', 'staging', 'prod'])
param environmentName string = 'dev'

@description('Azure region for resource deployment')
param location string = 'westus2'

@description('Unique project suffix for resource naming')
param projectSuffix string = uniqueString(subscription().subscriptionId, resourceGroup().name)

@description('Database administrator password')
@secure()
param databasePassword string

// Variables
var resourceGroupName = 'rg-dsp-command-${environmentName}'
var appServicePlanName = 'asp-dsp-command-${environmentName}'
var backendAppName = 'app-dsp-backend-${environmentName}-${projectSuffix}'
var webAppName = 'app-dsp-web-${environmentName}-${projectSuffix}'
var postgresServerName = 'psql-dsp-${environmentName}-${projectSuffix}'
var redisName = 'redis-dsp-${environmentName}-${projectSuffix}'
var keyVaultName = 'kv-dsp-${environmentName}-${take(projectSuffix, 6)}'
var logAnalyticsName = 'log-dsp-${environmentName}'
var appInsightsName = 'appi-dsp-${environmentName}'

// SKU configurations by environment
var skuConfig = {
  dev: {
    appServicePlan: 'B1'
    postgres: 'Standard_B1ms'
    redis: 'Basic'
    redisCacheSize: 0 // C0 = 250 MB
  }
  staging: {
    appServicePlan: 'P1v3'
    postgres: 'Standard_D2s_v3'
    redis: 'Standard'
    redisCacheSize: 1 // C1 = 1 GB
  }
  prod: {
    appServicePlan: 'P2v3'
    postgres: 'Standard_D4s_v3'
    redis: 'Premium'
    redisCacheSize: 1 // P1 = 6 GB
  }
}

// Resource Group
resource resourceGroup 'Microsoft.Resources/resourceGroups@2021-04-01' = {
  name: resourceGroupName
  location: location
  tags: {
    Environment: environmentName
    Project: 'DSP-Command-Central'
    ManagedBy: 'Bicep'
  }
}

// Log Analytics Workspace
module logAnalytics 'modules/log-analytics.bicep' = {
  scope: resourceGroup
  name: 'log-analytics-deployment'
  params: {
    location: location
    logAnalyticsName: logAnalyticsName
    environmentName: environmentName
  }
}

// Application Insights
module appInsights 'modules/app-insights.bicep' = {
  scope: resourceGroup
  name: 'app-insights-deployment'
  params: {
    location: location
    appInsightsName: appInsightsName
    logAnalyticsWorkspaceId: logAnalytics.outputs.workspaceId
    environmentName: environmentName
  }
}

// Key Vault
module keyVault 'modules/key-vault.bicep' = {
  scope: resourceGroup
  name: 'key-vault-deployment'
  params: {
    location: location
    keyVaultName: keyVaultName
    environmentName: environmentName
    tenantId: subscription().tenantId
  }
}

// PostgreSQL Flexible Server
module postgres 'modules/postgres.bicep' = {
  scope: resourceGroup
  name: 'postgres-deployment'
  params: {
    location: location
    serverName: postgresServerName
    administratorLogin: 'dspadmin'
    administratorPassword: databasePassword
    skuName: skuConfig[environmentName].postgres
    storageSizeGB: environmentName == 'prod' ? 256 : 128
    environmentName: environmentName
  }
}

// Azure Cache for Redis
module redis 'modules/redis.bicep' = {
  scope: resourceGroup
  name: 'redis-deployment'
  params: {
    location: location
    redisName: redisName
    skuFamily: skuConfig[environmentName].redis == 'Premium' ? 'P' : skuConfig[environmentName].redis == 'Standard' ? 'C' : 'C'
    skuName: skuConfig[environmentName].redis
    skuCapacity: skuConfig[environmentName].redisCacheSize
    environmentName: environmentName
  }
}

// App Service Plan
module appServicePlan 'modules/app-service-plan.bicep' = {
  scope: resourceGroup
  name: 'app-service-plan-deployment'
  params: {
    location: location
    appServicePlanName: appServicePlanName
    skuName: skuConfig[environmentName].appServicePlan
    environmentName: environmentName
  }
}

// Backend App Service
module backendApp 'modules/app-service.bicep' = {
  scope: resourceGroup
  name: 'backend-app-deployment'
  params: {
    location: location
    appName: backendAppName
    appServicePlanId: appServicePlan.outputs.appServicePlanId
    appInsightsConnectionString: appInsights.outputs.connectionString
    appInsightsInstrumentationKey: appInsights.outputs.instrumentationKey
    keyVaultName: keyVaultName
    environmentName: environmentName
    appSettings: [
      { name: 'NODE_ENV', value: environmentName }
      { name: 'PORT', value: '3000' }
      { name: 'DATABASE_URL', value: 'postgresql://dspadmin:${databasePassword}@${postgres.outputs.fqdn}:5432/dsp_command?sslmode=require' }
      { name: 'REDIS_URL', value: 'rediss://:${redis.outputs.primaryKey}@${redis.outputs.hostName}:${redis.outputs.sslPort}' }
      { name: 'JWT_SECRET', value: '@Microsoft.KeyVault(SecretUri=${keyVault.outputs.vaultUri}secrets/jwt-secret/)' }
      { name: 'CORS_ORIGIN', value: 'https://${webAppName}.azurewebsites.net' }
      { name: 'WEBSOCKET_PORT', value: '3001' }
    ]
  }
  dependsOn: [
    keyVault
    postgres
    redis
  ]
}

// Web Dashboard App Service
module webApp 'modules/app-service.bicep' = {
  scope: resourceGroup
  name: 'web-app-deployment'
  params: {
    location: location
    appName: webAppName
    appServicePlanId: appServicePlan.outputs.appServicePlanId
    appInsightsConnectionString: appInsights.outputs.connectionString
    appInsightsInstrumentationKey: appInsights.outputs.instrumentationKey
    keyVaultName: keyVaultName
    environmentName: environmentName
    appSettings: [
      { name: 'NODE_ENV', value: environmentName }
      { name: 'NEXT_PUBLIC_API_URL', value: 'https://${backendAppName}.azurewebsites.net' }
      { name: 'NEXT_PUBLIC_WS_URL', value: 'wss://${backendAppName}.azurewebsites.net' }
      { name: 'NEXTAUTH_URL', value: 'https://${webAppName}.azurewebsites.net' }
      { name: 'NEXTAUTH_SECRET', value: '@Microsoft.KeyVault(SecretUri=${keyVault.outputs.vaultUri}secrets/nextauth-secret/)' }
    ]
  }
  dependsOn: [
    keyVault
    backendApp
  ]
}

// Outputs
output resourceGroupName string = resourceGroupName
output backendAppUrl string = backendApp.outputs.appUrl
output webAppUrl string = webApp.outputs.appUrl
output postgresServerFqdn string = postgres.outputs.fqdn
output redisHostName string = redis.outputs.hostName
output keyVaultUri string = keyVault.outputs.vaultUri
output appInsightsInstrumentationKey string = appInsights.outputs.instrumentationKey
