# KendraChat Azure Deployment

Deploys the full KendraChat stack to **Azure Container Apps**:
- KendraChat API + Frontend (`main.bicep` `kendraChat`)
- Azure Cosmos DB for MongoDB (7.0, serverless)
- Azure Cache for Redis
- Meilisearch (internal Container App + Azure Files persistence)
- RAG API + pgvector (internal Container Apps + Azure Files persistence)
- Azure Container Registry + Log Analytics Workspace

## Deploy

```bash
az group create --name rg-kendrachat-dev --location eastus

az deployment group create \
  --resource-group rg-kendrachat-dev \
  --template-file infra/azure/main.bicep \
  --parameters infra/azure/main.bicepparam \
  --parameters \
    kendraChatImage="<acr>.azurecr.io/kendrachat:latest" \
    jwtSecret="<32+ char secret>" \
    jwtRefreshSecret="<32+ char secret>" \
    credsKey="<64 hex chars>" \
    credsIv="<32 hex chars>" \
    meiliMasterKey="<meili-key>" \
    postgresPassword="<pg-password>" \
    kendraGatewayApiKey="<gateway-key>"
```
