#!/usr/bin/env bash
# Restores the KendraChat Azure Container Apps stack after scripts/azure/stop.sh.
# Restores each app's original replica range from infra/azure/main.bicep -
# if those scale settings change there, update the values below to match.
#
# Usage: scripts/azure/start.sh <environment>
set -euo pipefail

ENVIRONMENT="${1:?Usage: $0 <environment>}"
RESOURCE_GROUP="rg-kendrachat-${ENVIRONMENT}"
PREFIX="kendrachat-${ENVIRONMENT}"

declare -A MIN_REPLICAS=( [app]=1 [rag]=1 [meili]=1 [vectordb]=1 [mongo]=1 )
declare -A MAX_REPLICAS=( [app]=5 [rag]=2 [meili]=1 [vectordb]=1 [mongo]=1 )

echo "Starting KendraChat Container Apps in ${RESOURCE_GROUP}..."
# "mongo" only exists when deployed with useSelfHostedMongo=true - the
# existence check below skips it harmlessly otherwise. Start order matters:
# mongo/vectordb/meili before rag before app, same dependency order as the
# Bicep template itself.
for app in mongo vectordb meili rag app; do
  NAME="${PREFIX}-${app}"
  if az containerapp show --name "$NAME" --resource-group "$RESOURCE_GROUP" -o none 2>/dev/null; then
    az containerapp update --name "$NAME" --resource-group "$RESOURCE_GROUP" \
      --min-replicas "${MIN_REPLICAS[$app]}" --max-replicas "${MAX_REPLICAS[$app]}" -o none
    echo "  $NAME: scaled to ${MIN_REPLICAS[$app]}-${MAX_REPLICAS[$app]} replicas"
  else
    echo "  $NAME: not found, skipping"
  fi
done

REDIS_NAME=$(az redis list --resource-group "$RESOURCE_GROUP" --query "[0].name" -o tsv 2>/dev/null || true)
if [ -z "$REDIS_NAME" ]; then
  echo "WARNING: no Redis cache found in ${RESOURCE_GROUP}."
  echo "If it was deleted via stop.sh --delete-redis, it can't be recreated by this script alone -"
  echo "re-run the full Bicep deploy (docs/runbooks/azure/01-full-stack-deployment.md) to recreate it"
  echo "with the right SKU/TLS settings, then redeploy the app once it has a fresh REDIS_URI."
fi

echo "Done. Allow a minute for containers to come back up, then check:"
echo "  az containerapp show --name ${PREFIX}-app --resource-group ${RESOURCE_GROUP} --query properties.runningStatus -o tsv"
