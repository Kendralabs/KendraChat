# KendraChat full-stack deployment on Azure

Status: DRAFT, 2026-12-06. Deploys the whole stack (KendraChat API+Frontend,
Cosmos DB for MongoDB, Redis, Meilisearch, RAG API + pgvector) to **Azure
Container Apps** — a separate paradigm from the Kendra Platform's own
AKS/ArgoCD GitOps estate (`kendrainfra`). This stack is self-contained in
its own resource group; nothing here reuses `kendra-dev-pg`, `kendra-dev-kv`,
or any other Kendra Platform shared resource.

See `infra/azure/README.md` for the one-line deploy command and
`infra/azure/main.bicep` for the resource definitions.

## What gets created

| Resource | Purpose | Notes |
| :--- | :--- | :--- |
| Resource group `rg-kendrachat-<env>` | Container for everything below | One per environment (dev/staging/production) |
| ACR | Hosts the built `kendrachat` image | `admin` user disabled; Container App pulls via its own system-assigned identity + `AcrPull` role |
| Log Analytics workspace | Container Apps environment logs | 30-day retention |
| Container Apps environment | Hosts all 4 Container Apps | |
| Cosmos DB for MongoDB (serverless, 7.0) **or** self-hosted MongoDB | KendraChat's primary datastore | Cosmos by default (`useSelfHostedMongo=false`); pass `useSelfHostedMongo=true` to instead get a `kendrachat-<env>-mongo` Container App (`mongod --noauth`, internal only, same as this repo's own `docker-compose.yml`) — cheaper and side-steps Cosmos DB regional capacity/quota issues (hit live, 2026-12-06), but no managed backups/HA, so dev/testing only, not production. |
| Azure Cache for Redis (Basic C1) | Session/cache store | **Cannot be stopped** — only deleted. See "Shutting it down" below. |
| Storage account + Azure Files shares | `uploads`, `meilisearch`, `pgdata`, and `mongodata` (only if self-hosted Mongo) | Standard_LRS |
| Container App: `kendrachat-<env>-vectordb` | Postgres + pgvector (own instance, not `kendra-dev-pg`) | Internal only |
| Container App: `kendrachat-<env>-meili` | Meilisearch | Internal only |
| Container App: `kendrachat-<env>-rag` | RAG API | Internal only |
| Container App: `kendrachat-<env>-app` | KendraChat itself | Public ingress |

## Prerequisites before first deploy

1. **Image must exist in ACR first.** `kendraChatImage` has no default — the
   Bicep deploy fails without a real `<acr>.azurecr.io/kendrachat:<tag>`
   value. See `02-jenkins-pipeline.md` for how the image gets built/pushed.
2. **`KENDRA_GATEWAY_URL` / `KMCP_URL` are environment-specific.** As of
   2026-12-06 the best candidates are `https://dev.kendrafabric.com/api/v1`
   and `https://dev.kendrafabric.com/mcp` (from KendraFabric's own
   `deploy/azure/dev/ingress.yaml`) — **but `dev.kendrafabric.com` does not
   currently resolve** (KendraFabric's own Azure deployment is still in
   progress as of this writing). Confirm these resolve and respond before
   relying on them; don't assume they're live just because they're
   configured.
3. **7 secrets must be generated and supplied at deploy time** —
   `jwtSecret`, `jwtRefreshSecret`, `credsKey`, `credsIv`, `meiliMasterKey`,
   `postgresPassword`, `kendraGatewayApiKey`. Generate these randomly per
   environment; never reuse one across dev/staging/production.
4. **The very first deploy to a brand-new resource group will fail on the
   `kendraChat` Container App** with `ContainerAppOperationError: ...
   Operation expired` — a genuine circular dependency in `main.bicep`, not
   a transient issue. The Container App needs `AcrPull` on the new ACR to
   pull its own image, but the role assignment granting that is a sibling
   resource that only gets created once the Container App's own deployment
   *succeeds* — which it can't, without the permission. Found live,
   2026-12-06. **Fix**: after the first failed attempt, grant the role
   manually once, then retry (every later update/redeploy reuses the same
   identity + already-granted role, so this is a one-time bootstrap step
   per environment, not something you hit again):
   ```bash
   # principalId is the Container App's system-assigned identity -
   # `az containerapp show --name kendrachat-<env>-app --resource-group rg-kendrachat-<env> --query identity.principalId -o tsv`
   # (present even though the resource's overall provisioning state is "Failed")
   az role assignment create \
     --assignee <principalId> \
     --role 7f951dda-4ed3-4680-a7ca-43fe172d538d \
     --scope /subscriptions/<sub>/resourceGroups/rg-kendrachat-<env>/providers/Microsoft.ContainerRegistry/registries/<acr-name>
   # wait 20-30s for AAD propagation, then re-run the deploy command below
   ```

## Deploy

Pass every parameter directly via `--parameters key=value` — **don't** combine
`infra/azure/main.bicepparam` with CLI `--parameters` overrides for the
secure params; Azure CLI's bicepparam compilation validates that file on its
own first and fails (`BCP258: missing assignment`) before your CLI overrides
ever get a chance to fill in the secrets it declares `using` but doesn't
assign. Found live, 2026-12-06 — the one-liner in `infra/azure/README.md`
has the same issue, not yet fixed there.

```bash
az group create --name rg-kendrachat-<env> --location eastus

az deployment group create \
  --resource-group rg-kendrachat-<env> \
  --template-file infra/azure/main.bicep \
  --parameters \
    environment=<env> \
    appTitle="KendraChat" \
    kendraChatImage="<acr>.azurecr.io/kendrachat:<tag>" \
    kendraGatewayUrl="https://dev.kendrafabric.com/api/v1" \
    kmcpUrl="https://dev.kendrafabric.com/mcp" \
    useSelfHostedMongo=true \
    jwtSecret="<32+ char secret>" \
    jwtRefreshSecret="<32+ char secret>" \
    credsKey="<64 hex chars>" \
    credsIv="<32 hex chars>" \
    meiliMasterKey="<meili-key>" \
    postgresPassword="<pg-password>" \
    kendraGatewayApiKey="<gateway-key>"
```

`useSelfHostedMongo=true` is recommended for dev/testing (see the table
above) — omit it (or set `false`) for an environment that should use managed
Cosmos DB instead. If Cosmos DB creation fails with a regional capacity
error (`ServiceUnavailable ... high demand in <region>` — hit live,
2026-12-06, in East US), add `cosmosLocation=<a different region>` rather
than retrying the same region repeatedly; a failed Cosmos account must also
be deleted (`az cosmosdb delete`) before the next attempt, since Azure
refuses to recreate one still in a failed provisioning state.

## Shutting it down (cost control)

See `scripts/azure/stop.sh` / `scripts/azure/start.sh` in this repo's root.
What "stopped" actually means per resource:

- **Container Apps (app, rag, meili, vectordb)**: scaled to `minReplicas=0,
  maxReplicas=0` — genuinely stops billing for compute while stopped. This
  is what the stop script does.
- **Cosmos DB (serverless)**: already has no idle cost — nothing to stop.
- **Redis (Basic C1)**: has a fixed hourly cost regardless of use, and
  **cannot be paused** — the only way to stop billing is to delete it
  (`az redis delete`), which loses all cached data. The stop script does
  **not** do this by default (data loss on every stop/start cycle would be
  disruptive) — it's a manual `--delete-redis` flag if you want it.
- **Storage account / Azure Files shares**: negligible cost at rest, left
  running.
- **ACR**: negligible cost at rest (Standard SKU, no compute), left running.

To fully tear down an environment (not just pause it), use
`az group delete --name rg-kendrachat-<env>` — irreversible, deletes
everything including Cosmos DB data.

## Monitoring (SigNoz)

KendraChat's underlying LibreChat codebase ships built-in OpenTelemetry
support (traces + logs), wired in `main.bicep`'s `kendraChat` Container App
to the Kendra Platform's shared SigNoz instance via its public OTLP ingest
hostname (`https://6g2nf0d0.kendralabs.com` — the same public ingest path
`kendra-dev-aks`'s own otel-agent uses for cross-region telemetry, since
this stack sits outside any Kendra Platform VNet). Service name is
`kendrachat-<env>`. Only the main `kendrachat` app container is
instrumented this way today — the RAG API / Meilisearch / vectordb
Container Apps have no OTel wiring (out of scope for now; flag if deeper
visibility into those is needed later).

## Platform catalog

Registered in the Kendra Platform's Backstage catalog
(`kendrainfra/kendra-infra/catalog-definitions/kendrachat.yaml`) so it's
discoverable alongside the rest of the platform's components, even though
its actual infrastructure lives outside the `kendrainfra` GitOps estate.

## Open items

- [ ] Confirm `KENDRA_GATEWAY_URL`/`KMCP_URL` once KendraFabric's own dev
      deployment is actually live.
- [ ] Staging and production environments/branches — dev only as of
      2026-12-06, per explicit scope decision. See `02-jenkins-pipeline.md`.
- [ ] No image-build pipeline existed before 2026-12-06 (GHCR only); see
      `02-jenkins-pipeline.md` for the new Jenkins ACR build job.
