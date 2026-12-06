targetScope = 'resourceGroup'

@description('Deployment environment name (e.g., dev, staging, prod)')
param environment string = 'dev'

@description('Azure region for all resources')
param location string = resourceGroup().location

@description('Azure region for Cosmos DB specifically - override if the main region is at capacity for new Cosmos accounts (Cosmos is a global service, so this can safely differ from `location`)')
param cosmosLocation string = location

@description('Use a self-hosted MongoDB Container App instead of managed Cosmos DB for MongoDB. For dev/testing - cheaper, side-steps Cosmos DB regional capacity/quota issues, matches the existing self-hosted vectordb pattern. Not recommended for production (no managed backups/HA).')
param useSelfHostedMongo bool = false

@description('Container image for self-hosted MongoDB (only used when useSelfHostedMongo is true)')
param mongoImage string = 'mongo:7'

@description('Container image for KendraChat (built from Dockerfile.multi)')
param kendraChatImage string

@description('Container image for LibreChat RAG API')
param ragApiImage string = 'registry.librechat.ai/librechat-ai/librechat-rag-api-dev-lite:latest'

@description('Container image for pgvector database')
param vectorDbImage string = 'pgvector/pgvector:0.8.0-pg15-trixie'

@description('Container image for Meilisearch')
param meilisearchImage string = 'getmeili/meilisearch:v1.12.3'

@description('Public application title')
param appTitle string = 'KendraChat'

@description('Kendra AI Gateway OpenAI-compatible base URL')
param kendraGatewayUrl string = ''

@secure()
@description('Kendra AI Gateway API key')
param kendraGatewayApiKey string = ''

@description('Kendra Fabric KMCP endpoint URL')
param kmcpUrl string = ''

@secure()
@description('JWT secret (min 32 chars)')
param jwtSecret string

@secure()
@description('JWT refresh secret (min 32 chars)')
param jwtRefreshSecret string

@secure()
@description('Credentials encryption key (64 hex chars)')
param credsKey string

@secure()
@description('Credentials encryption IV (32 hex chars)')
param credsIv string

@secure()
@description('Meilisearch master key')
param meiliMasterKey string

@secure()
@description('Postgres password for pgvector')
param postgresPassword string

var prefix = 'kendrachat-${environment}'
var uniqueSuffix = uniqueString(resourceGroup().id, environment)
var acrName = toLower(replace('kc${environment}${uniqueSuffix}', '-', ''))
var storageName = toLower(take(replace('kcst${environment}${uniqueSuffix}', '-', ''), 24))

resource logAnalytics 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '${prefix}-logs'
  location: location
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: 30
  }
}

resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: take(acrName, 50)
  location: location
  sku: {
    name: 'Standard'
  }
  properties: {
    adminUserEnabled: false
  }
}

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageName
  location: location
  sku: {
    name: 'Standard_LRS'
  }
  kind: 'StorageV2'
  properties: {
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
  }
}

resource fileService 'Microsoft.Storage/storageAccounts/fileServices@2023-05-01' = {
  parent: storage
  name: 'default'
}

resource uploadsShare 'Microsoft.Storage/storageAccounts/fileServices/shares@2023-05-01' = {
  parent: fileService
  name: 'uploads'
  properties: {
    shareQuota: 100
  }
}

resource meiliShare 'Microsoft.Storage/storageAccounts/fileServices/shares@2023-05-01' = {
  parent: fileService
  name: 'meilisearch'
  properties: {
    shareQuota: 50
  }
}

resource pgdataShare 'Microsoft.Storage/storageAccounts/fileServices/shares@2023-05-01' = {
  parent: fileService
  name: 'pgdata'
  properties: {
    shareQuota: 100
  }
}

resource mongodataShare 'Microsoft.Storage/storageAccounts/fileServices/shares@2023-05-01' = if (useSelfHostedMongo) {
  parent: fileService
  name: 'mongodata'
  properties: {
    shareQuota: 100
  }
}

resource cosmosMongo 'Microsoft.DocumentDB/databaseAccounts@2024-05-15' = if (!useSelfHostedMongo) {
  name: '${prefix}-mongo-${take(uniqueSuffix, 6)}'
  location: cosmosLocation
  kind: 'MongoDB'
  properties: {
    databaseAccountOfferType: 'Standard'
    apiProperties: {
      serverVersion: '7.0'
    }
    capabilities: [
      {
        name: 'EnableMongo'
      }
      {
        name: 'EnableServerless'
      }
    ]
    locations: [
      {
        locationName: cosmosLocation
        failoverPriority: 0
        isZoneRedundant: false
      }
    ]
  }
}

resource redis 'Microsoft.Cache/redis@2024-03-01' = {
  name: '${prefix}-redis-${take(uniqueSuffix, 6)}'
  location: location
  properties: {
    sku: {
      name: 'Basic'
      family: 'C'
      capacity: 1
    }
    enableNonSslPort: false
    minimumTlsVersion: '1.2'
  }
}

resource acaEnv 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: '${prefix}-env'
  location: location
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logAnalytics.properties.customerId
        sharedKey: logAnalytics.listKeys().primarySharedKey
      }
    }
  }
}

resource envUploadsStorage 'Microsoft.App/managedEnvironments/storages@2024-03-01' = {
  parent: acaEnv
  name: 'uploads'
  properties: {
    azureFile: {
      accountName: storage.name
      accountKey: storage.listKeys().keys[0].value
      shareName: uploadsShare.name
      accessMode: 'ReadWrite'
    }
  }
}

resource envMeiliStorage 'Microsoft.App/managedEnvironments/storages@2024-03-01' = {
  parent: acaEnv
  name: 'meilisearch'
  properties: {
    azureFile: {
      accountName: storage.name
      accountKey: storage.listKeys().keys[0].value
      shareName: meiliShare.name
      accessMode: 'ReadWrite'
    }
  }
}

resource envPgStorage 'Microsoft.App/managedEnvironments/storages@2024-03-01' = {
  parent: acaEnv
  name: 'pgdata'
  properties: {
    azureFile: {
      accountName: storage.name
      accountKey: storage.listKeys().keys[0].value
      shareName: pgdataShare.name
      accessMode: 'ReadWrite'
    }
  }
}

resource envMongoStorage 'Microsoft.App/managedEnvironments/storages@2024-03-01' = if (useSelfHostedMongo) {
  parent: acaEnv
  name: 'mongodata'
  properties: {
    azureFile: {
      accountName: storage.name
      accountKey: storage.listKeys().keys[0].value
      shareName: mongodataShare.name
      accessMode: 'ReadWrite'
    }
  }
}

resource vectordb 'Microsoft.App/containerApps@2024-03-01' = {
  name: '${prefix}-vectordb'
  location: location
  properties: {
    managedEnvironmentId: acaEnv.id
    configuration: {
      ingress: {
        external: false
        targetPort: 5432
        transport: 'tcp'
      }
      secrets: [
        {
          name: 'postgres-password'
          value: postgresPassword
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'vectordb'
          image: vectorDbImage
          env: [
            { name: 'POSTGRES_DB', value: 'mydatabase' }
            { name: 'POSTGRES_USER', value: 'myuser' }
            { name: 'POSTGRES_PASSWORD', secretRef: 'postgres-password' }
          ]
          volumeMounts: [
            {
              volumeName: 'pgdata'
              mountPath: '/var/lib/postgresql/data'
            }
          ]
          resources: {
            cpu: json('0.5')
            memory: '1Gi'
          }
        }
      ]
      volumes: [
        {
          name: 'pgdata'
          storageName: envPgStorage.name
          storageType: 'AzureFile'
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 1
      }
    }
  }
}

resource mongoSelfHosted 'Microsoft.App/containerApps@2024-03-01' = if (useSelfHostedMongo) {
  name: '${prefix}-mongo'
  location: location
  properties: {
    managedEnvironmentId: acaEnv.id
    configuration: {
      ingress: {
        external: false
        targetPort: 27017
        transport: 'tcp'
      }
    }
    template: {
      containers: [
        {
          name: 'mongodb'
          image: mongoImage
          // No auth, same as this repo's own docker-compose.yml mongodb
          // service (`mongod --noauth`) - safe here because this Container
          // App has no external ingress, only reachable from other apps in
          // the same managed environment's internal network.
          args: ['--noauth']
          volumeMounts: [
            {
              volumeName: 'mongodata'
              mountPath: '/data/db'
            }
          ]
          resources: {
            cpu: json('0.5')
            memory: '1Gi'
          }
        }
      ]
      volumes: [
        {
          name: 'mongodata'
          storageName: envMongoStorage.name
          storageType: 'AzureFile'
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 1
      }
    }
  }
}

resource meilisearch 'Microsoft.App/containerApps@2024-03-01' = {
  name: '${prefix}-meili'
  location: location
  properties: {
    managedEnvironmentId: acaEnv.id
    configuration: {
      ingress: {
        external: false
        targetPort: 7700
        transport: 'http'
      }
      secrets: [
        {
          name: 'meili-master-key'
          value: meiliMasterKey
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'meilisearch'
          image: meilisearchImage
          env: [
            { name: 'MEILI_NO_ANALYTICS', value: 'true' }
            { name: 'MEILI_MASTER_KEY', secretRef: 'meili-master-key' }
          ]
          volumeMounts: [
            {
              volumeName: 'meili-data'
              mountPath: '/meili_data'
            }
          ]
          resources: {
            cpu: json('0.5')
            memory: '1Gi'
          }
        }
      ]
      volumes: [
        {
          name: 'meili-data'
          storageName: envMeiliStorage.name
          storageType: 'AzureFile'
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 1
      }
    }
  }
}

resource ragApi 'Microsoft.App/containerApps@2024-03-01' = {
  name: '${prefix}-rag'
  location: location
  properties: {
    managedEnvironmentId: acaEnv.id
    configuration: {
      ingress: {
        external: false
        targetPort: 8000
        transport: 'http'
      }
      secrets: [
        {
          name: 'postgres-password'
          value: postgresPassword
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'rag-api'
          image: ragApiImage
          env: [
            { name: 'DB_HOST', value: vectordb.name }
            { name: 'POSTGRES_DB', value: 'mydatabase' }
            { name: 'POSTGRES_USER', value: 'myuser' }
            { name: 'POSTGRES_PASSWORD', secretRef: 'postgres-password' }
            { name: 'RAG_PORT', value: '8000' }
          ]
          resources: {
            cpu: json('0.5')
            memory: '1Gi'
          }
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 2
      }
    }
  }
}

resource kendraChat 'Microsoft.App/containerApps@2024-03-01' = {
  name: '${prefix}-app'
  location: location
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    managedEnvironmentId: acaEnv.id
    configuration: {
      ingress: {
        external: true
        targetPort: 3080
        transport: 'http'
        allowInsecure: false
      }
      registries: [
        {
          server: acr.properties.loginServer
          identity: 'system'
        }
      ]
      secrets: [
        {
          name: 'mongo-uri'
          value: useSelfHostedMongo
            ? 'mongodb://${mongoSelfHosted.name}:27017/LibreChat'
            : cosmosMongo.listConnectionStrings().connectionStrings[0].connectionString
        }
        {
          name: 'redis-uri'
          value: 'rediss://:${redis.listKeys().primaryKey}@${redis.properties.hostName}:${redis.properties.sslPort}'
        }
        {
          name: 'jwt-secret'
          value: jwtSecret
        }
        {
          name: 'jwt-refresh-secret'
          value: jwtRefreshSecret
        }
        {
          name: 'creds-key'
          value: credsKey
        }
        {
          name: 'creds-iv'
          value: credsIv
        }
        {
          name: 'meili-master-key'
          value: meiliMasterKey
        }
        {
          name: 'kendra-gateway-api-key'
          value: kendraGatewayApiKey
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'kendrachat'
          image: kendraChatImage
          env: [
            { name: 'HOST', value: '0.0.0.0' }
            { name: 'PORT', value: '3080' }
            { name: 'NODE_ENV', value: 'production' }
            { name: 'TRUST_PROXY', value: '1' }
            { name: 'APP_TITLE', value: appTitle }
            { name: 'MONGO_URI', secretRef: 'mongo-uri' }
            { name: 'REDIS_URI', secretRef: 'redis-uri' }
            { name: 'USE_REDIS', value: 'true' }
            { name: 'MEILI_HOST', value: 'http://${meilisearch.name}:7700' }
            { name: 'MEILI_MASTER_KEY', secretRef: 'meili-master-key' }
            { name: 'RAG_API_URL', value: 'http://${ragApi.name}:8000' }
            { name: 'JWT_SECRET', secretRef: 'jwt-secret' }
            { name: 'JWT_REFRESH_SECRET', secretRef: 'jwt-refresh-secret' }
            { name: 'CREDS_KEY', secretRef: 'creds-key' }
            { name: 'CREDS_IV', secretRef: 'creds-iv' }
            { name: 'KENDRA_GATEWAY_URL', value: kendraGatewayUrl }
            { name: 'KENDRA_GATEWAY_API_KEY', secretRef: 'kendra-gateway-api-key' }
            { name: 'KMCP_URL', value: kmcpUrl }
            // SigNoz monitoring - same public OTLP ingest hostname used by
            // kendra-dev-aks's own otel-agent for cross-region telemetry
            // (this stack isn't on any Kendra Platform VNet, so it needs the
            // public ingest path, not cluster-internal DNS). See
            // docs/azure-platform-URLs.md in kendrainfra.
            { name: 'OTEL_SDK_DISABLED', value: 'false' }
            { name: 'OTEL_TRACING_ENABLED', value: 'true' }
            { name: 'OTEL_LOGS_ENABLED', value: 'true' }
            { name: 'OTEL_SERVICE_NAME', value: 'kendrachat-${environment}' }
            { name: 'OTEL_EXPORTER_OTLP_ENDPOINT', value: 'https://6g2nf0d0.kendralabs.com' }
            { name: 'OTEL_EXPORTER_OTLP_PROTOCOL', value: 'http/protobuf' }
            { name: 'OTEL_TRACES_EXPORTER', value: 'otlp' }
            { name: 'OTEL_LOGS_EXPORTER', value: 'otlp' }
          ]
          volumeMounts: [
            {
              volumeName: 'uploads'
              mountPath: '/app/uploads'
            }
          ]
          resources: {
            cpu: json('1.0')
            memory: '2Gi'
          }
        }
      ]
      volumes: [
        {
          name: 'uploads'
          storageName: envUploadsStorage.name
          storageType: 'AzureFile'
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 5
      }
    }
  }
}

var acrPullRoleId = subscriptionResourceId('Microsoft.Authorization/roleDefinitions', '7f951dda-4ed3-4680-a7ca-43fe172d538d')

resource acrPullRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  scope: acr
  name: guid(acr.id, kendraChat.id, acrPullRoleId)
  properties: {
    roleDefinitionId: acrPullRoleId
    principalId: kendraChat.identity.principalId
    principalType: 'ServicePrincipal'
  }
}

output appUrl string = 'https://${kendraChat.properties.configuration.ingress.fqdn}'
output acrLoginServer string = acr.properties.loginServer
output mongoBackend string = useSelfHostedMongo ? 'self-hosted (${mongoSelfHosted.name})' : cosmosMongo.name
output redisHostName string = redis.properties.hostName
