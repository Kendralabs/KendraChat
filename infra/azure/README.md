# KendraChat Azure Deployment

Deploys the full KendraChat stack to **Azure Container Apps**:
- KendraChat API + Frontend (`main.bicep` `kendraChat`)
- Azure Cosmos DB for MongoDB (7.0, serverless) **or** a self-hosted
  `mongod --noauth` Container App (`useSelfHostedMongo=true` — cheaper,
  recommended for dev/testing; see `docs/runbooks/azure/01-full-stack-deployment.md`)
- Azure Cache for Redis
- Meilisearch (internal Container App + Azure Files persistence)
- RAG API + pgvector (internal Container Apps + Azure Files persistence)
- Azure Container Registry + Log Analytics Workspace

See `docs/runbooks/azure/01-full-stack-deployment.md` for the full runbook
(what gets created, shutting it down, monitoring, known gotchas) and
`docs/runbooks/azure/02-jenkins-pipeline.md` for the CI/CD pipeline.

## Deploy

Pass every parameter via `--parameters key=value` directly — don't combine
`main.bicepparam` with CLI overrides for the secure params below; Azure CLI
validates the bicepparam file's own `using` declarations before your CLI
overrides apply, and fails (`BCP258`) since the secrets aren't assigned
there. Found live, 2026-12-06.

```bash
az group create --name rg-kendrachat-dev --location eastus

az deployment group create \
  --resource-group rg-kendrachat-dev \
  --template-file infra/azure/main.bicep \
  --parameters \
    environment=dev \
    appTitle="KendraChat" \
    kendraChatImage="<acr>.azurecr.io/kendrachat:latest" \
    useSelfHostedMongo=true \
    jwtSecret="<32+ char secret>" \
    jwtRefreshSecret="<32+ char secret>" \
    credsKey="<64 hex chars>" \
    credsIv="<32 hex chars>" \
    meiliMasterKey="<meili-key>" \
    postgresPassword="<pg-password>" \
    kendraGatewayApiKey="<gateway-key>"
```
