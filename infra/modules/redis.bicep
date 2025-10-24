/**
 * Establish Azure Cache for Redis to support high-performance caching and session management.
 * Best for: Real-time data caching, WebSocket session storage, and rate limiting.
 */

param location string
param redisName string
param skuFamily string
param skuName string
param skuCapacity int
param environmentName string

resource redisCache 'Microsoft.Cache/redis@2023-08-01' = {
  name: redisName
  location: location
  properties: {
    sku: {
      name: skuName
      family: skuFamily
      capacity: skuCapacity
    }
    enableNonSslPort: false
    minimumTlsVersion: '1.2'
    publicNetworkAccess: 'Enabled'
    redisConfiguration: {
      'maxmemory-policy': 'allkeys-lru'
    }
  }
  tags: {
    Environment: environmentName
    Purpose: 'Caching and Session Storage'
  }
}

output hostName string = redisCache.properties.hostName
output sslPort int = redisCache.properties.sslPort
output primaryKey string = redisCache.listKeys().primaryKey
output redisId string = redisCache.id
