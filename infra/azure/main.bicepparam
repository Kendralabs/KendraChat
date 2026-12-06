using './main.bicep'

param environment = 'dev'
param appTitle = 'KendraChat'
param kendraChatImage = '<acr-name>.azurecr.io/kendrachat:latest'
param kendraGatewayUrl = 'https://gateway.kendra.internal/v1'
param kmcpUrl = 'https://kmcp.kendra.internal/mcp'

// Supply secrets at deploy time via CLI/Key Vault:
//   --parameters jwtSecret=... jwtRefreshSecret=... credsKey=... credsIv=... meiliMasterKey=... postgresPassword=... kendraGatewayApiKey=...
