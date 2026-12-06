#!/usr/bin/env bash
# Stops the KendraChat Azure Container Apps stack to cut compute cost,
# without deleting any data. See docs/runbooks/azure/01-full-stack-deployment.md
# "Shutting it down" for what this does and doesn't cover per resource.
#
# Usage: scripts/azure/stop.sh <environment> [--delete-redis]
#   e.g. scripts/azure/stop.sh dev
set -euo pipefail

ENVIRONMENT="${1:?Usage: $0 <environment> [--delete-redis]}"
DELETE_REDIS="${2:-}"
RESOURCE_GROUP="rg-kendrachat-${ENVIRONMENT}"
PREFIX="kendrachat-${ENVIRONMENT}"

echo "Stopping KendraChat Container Apps in ${RESOURCE_GROUP}..."
# "mongo" only exists when deployed with useSelfHostedMongo=true - the
# existence check below skips it harmlessly otherwise.
for app in app rag meili vectordb mongo; do
  NAME="${PREFIX}-${app}"
  if az containerapp show --name "$NAME" --resource-group "$RESOURCE_GROUP" -o none 2>/dev/null; then
    az containerapp update --name "$NAME" --resource-group "$RESOURCE_GROUP" \
      --min-replicas 0 --max-replicas 0 -o none
    echo "  $NAME: scaled to 0 replicas"
  else
    echo "  $NAME: not found, skipping"
  fi
done

if [ "$DELETE_REDIS" = "--delete-redis" ]; then
  REDIS_NAME=$(az redis list --resource-group "$RESOURCE_GROUP" --query "[0].name" -o tsv 2>/dev/null || true)
  if [ -n "$REDIS_NAME" ]; then
    echo "Deleting Redis cache ${REDIS_NAME} (--delete-redis was passed - this loses all cached data)..."
    az redis delete --name "$REDIS_NAME" --resource-group "$RESOURCE_GROUP" --yes -o none
    echo "  ${REDIS_NAME}: deleted"
  fi
else
  echo "Redis (Basic tier) cannot be paused and was left running - it has a fixed hourly cost regardless of use."
  echo "Pass --delete-redis to delete it too (loses all cached data, recreated fresh on next start)."
fi

echo "Cosmos DB (serverless) and storage have no idle compute cost - left as-is."
echo "Done. Run scripts/azure/start.sh ${ENVIRONMENT} to bring it back up."
