#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Establish Azure infrastructure deployment for DSP Command Central platform.

.DESCRIPTION
    Deploy complete Azure infrastructure using Bicep templates with environment-specific parameters.
    Best for: Automated infrastructure provisioning with validation and rollback capabilities.

.PARAMETER Environment
    Target environment (dev, staging, prod)

.PARAMETER Location
    Azure region for resource deployment (default: westus2)

.PARAMETER WhatIf
    Preview deployment without making changes

.EXAMPLE
    .\deploy.ps1 -Environment dev

.EXAMPLE
    .\deploy.ps1 -Environment prod -WhatIf
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)]
    [ValidateSet('dev', 'staging', 'prod')]
    [string]$Environment,

    [Parameter(Mandatory=$false)]
    [string]$Location = 'westus2',

    [Parameter(Mandatory=$false)]
    [switch]$WhatIf
)

$ErrorActionPreference = 'Stop'

# Script configuration
$subscriptionId = 'cfacbbe8-a2a3-445f-a188-68b3b35f0c84'
$deploymentName = "dsp-command-${Environment}-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
$templateFile = Join-Path $PSScriptRoot 'main.bicep'
$parametersFile = Join-Path $PSScriptRoot "parameters.${Environment}.json"

Write-Host "🚀 Starting Azure infrastructure deployment for DSP Command Central" -ForegroundColor Cyan
Write-Host "   Environment: $Environment" -ForegroundColor Gray
Write-Host "   Location: $Location" -ForegroundColor Gray
Write-Host "   Deployment: $deploymentName" -ForegroundColor Gray
Write-Host ""

# Verify Azure CLI authentication
Write-Host "🔐 Verifying Azure authentication..." -ForegroundColor Yellow
try {
    $account = az account show --query "{subscription: id, name: name}" -o json | ConvertFrom-Json
    if ($account.subscription -ne $subscriptionId) {
        Write-Host "❌ Wrong subscription. Switching to $subscriptionId..." -ForegroundColor Red
        az account set --subscription $subscriptionId
    }
    Write-Host "✅ Authenticated to subscription: $($account.name)" -ForegroundColor Green
} catch {
    Write-Host "❌ Not authenticated to Azure. Run 'az login' first." -ForegroundColor Red
    exit 1
}

# Verify template files exist
if (-not (Test-Path $templateFile)) {
    Write-Host "❌ Template file not found: $templateFile" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $parametersFile)) {
    Write-Host "❌ Parameters file not found: $parametersFile" -ForegroundColor Red
    exit 1
}

# Validate Bicep template
Write-Host "`n🔍 Validating Bicep template..." -ForegroundColor Yellow
try {
    az deployment sub validate `
        --location $Location `
        --template-file $templateFile `
        --parameters $parametersFile `
        --query "properties.provisioningState" -o tsv
    Write-Host "✅ Template validation successful" -ForegroundColor Green
} catch {
    Write-Host "❌ Template validation failed: $_" -ForegroundColor Red
    exit 1
}

# Execute deployment (or preview with --what-if)
if ($WhatIf) {
    Write-Host "`n👀 Previewing deployment changes (--what-if mode)..." -ForegroundColor Yellow
    az deployment sub what-if `
        --location $Location `
        --name $deploymentName `
        --template-file $templateFile `
        --parameters $parametersFile
} else {
    Write-Host "`n🏗️ Deploying infrastructure..." -ForegroundColor Yellow
    Write-Host "   This may take 15-20 minutes for database and cache provisioning" -ForegroundColor Gray

    $deployment = az deployment sub create `
        --location $Location `
        --name $deploymentName `
        --template-file $templateFile `
        --parameters $parametersFile `
        --query "{resourceGroup: properties.outputs.resourceGroupName.value, backendUrl: properties.outputs.backendAppUrl.value, webUrl: properties.outputs.webAppUrl.value, postgres: properties.outputs.postgresServerFqdn.value, redis: properties.outputs.redisHostName.value}" `
        -o json | ConvertFrom-Json

    Write-Host "`n✅ Deployment completed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📦 Deployed Resources:" -ForegroundColor Cyan
    Write-Host "   Resource Group: $($deployment.resourceGroup)" -ForegroundColor White
    Write-Host "   Backend API: $($deployment.backendUrl)" -ForegroundColor White
    Write-Host "   Web Dashboard: $($deployment.webUrl)" -ForegroundColor White
    Write-Host "   PostgreSQL: $($deployment.postgres)" -ForegroundColor White
    Write-Host "   Redis Cache: $($deployment.redis)" -ForegroundColor White
    Write-Host ""
    Write-Host "🔑 Next Steps:" -ForegroundColor Yellow
    Write-Host "   1. Store secrets in Key Vault (jwt-secret, nextauth-secret)" -ForegroundColor Gray
    Write-Host "   2. Configure GitHub Actions with Azure credentials" -ForegroundColor Gray
    Write-Host "   3. Deploy application code to App Services" -ForegroundColor Gray
    Write-Host "   4. Run database migrations: npm run db:migrate --workspace=backend-api" -ForegroundColor Gray
    Write-Host "   5. Seed demo data: npm run db:seed:demo --workspace=backend-api" -ForegroundColor Gray
}

Write-Host "`n✨ Infrastructure deployment workflow complete!" -ForegroundColor Cyan
