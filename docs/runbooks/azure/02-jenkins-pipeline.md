# KendraChat CI/CD on Jenkins

Status: DRAFT, 2026-12-06. Before this, `kendrachat` had no path to Azure at
all — `.github/workflows/docker-publish.yml` only ever published to GHCR,
never ACR, and no Jenkins job existed for this repo.

## What exists now

- **`Jenkinsfile`** (repo root): multibranch pipeline, builds the image via
  kaniko from `Dockerfile.multi`, pushes to ACR (two tags: `<git-describe>`
  and `<branch>-latest`), then updates the already-provisioned Container
  App's image (`az containerapp update --image ...`). It does **not** run
  the Bicep deploy itself — that's a one-time/occasional step
  (`01-full-stack-deployment.md`), not something to re-apply on every
  commit against stateful resources like Cosmos DB/Redis/storage.
- **Jenkins job definition** (in `kendrainfra`:
  `charts/jenkins/templates/configmap-init-groovy.yaml`,
  `07-github-credential-and-job-kendrachat.groovy`): a multibranch job named
  `kendrachat`, scoped to discover only `dev`/`staging`/`production`
  branches — not every branch, since this repo is a LibreChat fork carrying
  a large number of upstream branches that are irrelevant to this pipeline.
  Public repo, so no GitHub App credential needed (same as `flexprice`'s
  jobs on this controller).

## Branch → environment mapping

The branch name **is** the environment name, matching `main.bicep`'s
`environment` parameter and its `kendrachat-<environment>` resource prefix:

| Branch | Environment | Status as of 2026-12-06 |
| :--- | :--- | :--- |
| `dev` | `dev` | Created, stack being provisioned |
| `staging` | `staging` | **Not created yet** |
| `production` | `production` | **Not created yet** — held pending a security review (see below) |

The Jenkins job's branch discovery will simply find nothing to index for a
branch that doesn't exist yet; creating `staging`/`production` branches
later needs no Jenkins-side change to pick them up.

## Production gate

Per explicit instruction, **no production environment/DNS gets created
until a security review has run** against this stack. Don't skip this step
when staging/production work resumes — ask before provisioning
`rg-kendrachat-production` or binding `chatapp.kendralabs.com`.

## Open items

- [ ] `infra/azure/README.md`'s deploy one-liner has the same
      bicepparam+CLI-override bug noted in `01-full-stack-deployment.md` —
      not yet fixed there.
- [ ] Jenkins hasn't actually run a build for this job yet as of 2026-12-06
      (image was bootstrapped directly via `az acr build` instead, to
      unblock the first deploy without waiting on the pipeline).
- [ ] `staging`/`production` branches not created.
