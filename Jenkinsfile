// KendraChat Azure pipeline. Multibranch: branch name selects the target
// environment (dev/staging/production), matching the environment names
// used by infra/azure/main.bicep (prefix "kendrachat-<environment>").
//
// This builds and pushes the image to ACR, then updates the already-
// provisioned Container App's image (`az containerapp update --image`) -
// it does NOT run the Bicep deploy itself. The full stack (Cosmos DB,
// Redis, storage, Container Apps environment) is provisioned once via
// docs/runbooks/azure/01-full-stack-deployment.md, not on every build -
// those resources are stateful and shouldn't be re-applied unconditionally
// in CI. Only "dev" has an actual provisioned stack as of 2026-12-06;
// staging/production builds here will succeed through "Build & push image"
// but fail at "Deploy" until those stacks are provisioned the same way.
//
// ACR_REGISTRY is a Jenkins-global env var (same convention as flexprice's
// Jenkinsfile.build - see charts/jenkins values-azure.yaml's acrRegistry).
// Uses the same jenkins-acr-push Workload Identity ServiceAccount as every
// other ACR-push job on this controller - no new identity needed.

pipeline {
    agent {
        kubernetes {
            yaml '''
apiVersion: v1
kind: Pod
metadata:
  labels:
    azure.workload.identity/use: "true"
spec:
  serviceAccountName: jenkins-acr-push
  nodeSelector:
    agentpool: jenkinsagent
  tolerations:
    - key: "ci"
      operator: "Equal"
      value: "true"
      effect: "NoSchedule"
  containers:
  - name: kaniko
    image: gcr.io/kaniko-project/executor:debug
    command: ['/busybox/cat']
    tty: true
  - name: azcli
    image: mcr.microsoft.com/azure-cli:2.67.0
    command: ['cat']
    tty: true
'''.stripIndent()
        }
    }

    options {
        timeout(time: 45, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '40', daysToKeepStr: '60'))
    }

    environment {
        // Branch name IS the environment name - "dev"/"staging"/"production".
        // Anything else (a feature branch) only builds, never deploys - see
        // the Deploy stage's `when` guard.
        TARGET_ENV = "${env.BRANCH_NAME}"
    }

    stages {
        stage('Checkout') {
            steps {
                script {
                    env.GIT_SHA = sh(script: 'git rev-parse HEAD', returnStdout: true).trim()
                    env.APP_TAG = sh(script: 'git describe --tags --always', returnStdout: true).trim()
                }
            }
        }

        stage('Build & push image') {
            steps {
                container('kaniko') {
                    sh '''
                        /kaniko/executor \
                          --context=. --dockerfile=Dockerfile.multi \
                          --destination=${ACR_REGISTRY}/kendrachat:${APP_TAG} \
                          --destination=${ACR_REGISTRY}/kendrachat:${TARGET_ENV}-latest \
                          --cache=true
                    '''
                }
            }
        }

        stage('Deploy') {
            when {
                anyOf { branch 'dev'; branch 'staging'; branch 'production' }
            }
            steps {
                container('azcli') {
                    sh '''
                        az login --identity -o none
                        RG="rg-kendrachat-${TARGET_ENV}"
                        APP="kendrachat-${TARGET_ENV}-app"
                        if ! az containerapp show --name "$APP" --resource-group "$RG" -o none 2>/dev/null; then
                            echo "No Container App $APP in $RG yet - run docs/runbooks/azure/01-full-stack-deployment.md's deploy first."
                            exit 1
                        fi
                        az containerapp update --name "$APP" --resource-group "$RG" \
                          --image "${ACR_REGISTRY}/kendrachat:${APP_TAG}" -o none
                        echo "Deployed ${APP_TAG} to $APP"
                    '''
                }
            }
        }
    }
}
