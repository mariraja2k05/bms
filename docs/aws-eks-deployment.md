# AWS Deployment on Kubernetes (EKS)

This guide deploys the Smart Building platform to Amazon EKS using Amazon ECR images.

## Prerequisites

- AWS CLI configured (`aws configure`)
- `kubectl` installed
- `eksctl` installed
- Docker installed
- IAM permission to create ECR and EKS resources

## 1. Set Variables

```bash
export AWS_REGION=us-east-1
export AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
export EKS_CLUSTER_NAME=bms-eks
export ECR_BACKEND_REPO=bms-backend
export ECR_FRONTEND_REPO=bms-frontend
```

## 2. Create ECR Repositories

```bash
aws ecr create-repository --repository-name ${ECR_BACKEND_REPO} --region ${AWS_REGION} || true
aws ecr create-repository --repository-name ${ECR_FRONTEND_REPO} --region ${AWS_REGION} || true
```

## 3. Login to ECR

```bash
aws ecr get-login-password --region ${AWS_REGION} \
  | docker login --username AWS --password-stdin ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com
```

## 4. Build and Push Images

From repository root:

```bash
docker build -f Dockerfile.backend -t ${ECR_BACKEND_REPO}:latest .
docker tag ${ECR_BACKEND_REPO}:latest ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_BACKEND_REPO}:latest
docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_BACKEND_REPO}:latest

docker build -f Dockerfile.frontend -t ${ECR_FRONTEND_REPO}:latest .
docker tag ${ECR_FRONTEND_REPO}:latest ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_FRONTEND_REPO}:latest
docker push ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_FRONTEND_REPO}:latest
```

## 5. Create EKS Cluster

```bash
eksctl create cluster \
  --name ${EKS_CLUSTER_NAME} \
  --region ${AWS_REGION} \
  --nodes 2 \
  --node-type t3.medium \
  --managed
```

This also updates kubeconfig automatically.

## 6. Update Kubernetes Image References

Replace placeholders in manifest files:

- `<AWS_ACCOUNT_ID>`
- `<AWS_REGION>`

Files to update:

- `k8s/aws/backend.yaml`
- `k8s/aws/frontend.yaml`

## 7. Create Secret Values

Update `k8s/aws/secrets.example.yaml` with strong values (especially `JWT_SECRET` and DB password).

## 8. Deploy to EKS

```bash
kubectl apply -k k8s/aws
kubectl get pods -n bms
kubectl get svc -n bms
```

## 9. Get External Endpoints

```bash
kubectl get svc bms-frontend -n bms
kubectl get svc bms-grafana -n bms
```

Use the `EXTERNAL-IP` values to access app and Grafana.

## 10. Verify Monitoring

- App API metrics are exposed by backend at `/metrics`
- Prometheus scrapes `bms-backend:8000/metrics`
- Grafana has pre-provisioned Prometheus datasource

## Optional Cleanup

```bash
eksctl delete cluster --name ${EKS_CLUSTER_NAME} --region ${AWS_REGION}
```
