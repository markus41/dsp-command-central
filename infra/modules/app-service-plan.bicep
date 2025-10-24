/**
 * Establish Azure App Service Plan to support scalable web application hosting.
 * Best for: Cost-effective compute resource sharing across multiple applications.
 */

param location string
param appServicePlanName string
param skuName string
param environmentName string

resource appServicePlan 'Microsoft.Web/serverfarms@2022-09-01' = {
  name: appServicePlanName
  location: location
  kind: 'linux'
  sku: {
    name: skuName
  }
  properties: {
    reserved: true // Required for Linux
    zoneRedundant: environmentName == 'prod' ? true : false
  }
  tags: {
    Environment: environmentName
    Purpose: 'Application Hosting'
  }
}

output appServicePlanId string = appServicePlan.id
output appServicePlanName string = appServicePlan.name
