# SOAT-3 - Infraestrutura AWS

Infraestrutura como código usando Pulumi para provisionamento de aplicação Spring Boot na AWS com autenticação Cognito.

## Arquitetura

A infraestrutura é composta pelos seguintes componentes:

### AWS ECS Fargate
- **Cluster ECS**: Container para execução dos serviços
- **Fargate Service**: Executa a aplicação Spring Boot (256 CPU, 512 MB memória)
- **Health Check**: Endpoint `/health` para verificação de saúde

### Load Balancer
- **Application Load Balancer**: Distribui tráfego HTTP na porta 8080
- **Network Load Balancer**: Balanceamento de carga de rede

### AWS Cognito
- **User Pool**: Gerenciamento de usuários
- **User Pool Client**: Cliente para autenticação
- **Grupos**: Admin (precedência 1) e User (precedência 2)
- **Atributos customizados**: CPF (11 caracteres)
- **Política de senha**: 8+ caracteres, maiúsculas, minúsculas, números e símbolos

### Segurança
- Security Groups para comunicação interna na porta 8080
- Roles IAM para ECS tasks

## Tecnologias

- **IaC**: Pulumi (TypeScript)
- **Cloud Provider**: AWS
- **Package Manager**: Bun
- **Container**: Docker (ECR)
- **Compute**: ECS Fargate
- **Autenticação**: AWS Cognito

## Estrutura do Projeto

```
.
├── index.ts                 # Ponto de entrada do Pulumi
├── src/
│   ├── cluster.ts          # Configuração do ECS Cluster
│   ├── cognito.ts          # User Pool e autenticação
│   ├── load-balance.ts     # Load balancers
│   ├── service/
│   │   └── app.ts          # Fargate service
│   ├── roles/              # IAM roles
│   └── images/             # Docker images
├── Pulumi.yaml
└── Pulumi.dev.yaml
```

## Deploy

```bash
# Instalar dependências
bun install

# Preview das mudanças
pulumi preview

# Deploy da infraestrutura
pulumi up

# Obter outputs
pulumi stack output
```

## Outputs

- `coreUrl`: URL do Load Balancer
- `cognitoUserPoolId`: ID do User Pool
- `cognitoClientId`: ID do Client
- `cognitoRegion`: Região do Cognito (us-east-1)

## API Requests - Cognito

### 1. Cadastro de Usuário

```bash
curl --location 'https://cognito-idp.us-east-1.amazonaws.com/' \
--header 'Content-Type: application/x-amz-json-1.1' \
--header 'X-Amz-Target: AWSCognitoIdentityProviderService.SignUp' \
--data-raw '{
  "ClientId": "SEU_CLIENT_ID",
  "Username": "usuario@email.com",
  "Password": "SuaSenha123!",
  "UserAttributes": [
    {
      "Name": "email",
      "Value": "usuario@email.com"
    },
    {
      "Name": "name",
      "Value": "Nome Completo"
    },
    {
      "Name": "custom:cpf",
      "Value": "12345678901"
    }
  ]
}'
```

### 2. Confirmação de Cadastro

```bash
curl --location 'https://cognito-idp.us-east-1.amazonaws.com/' \
--header 'Content-Type: application/x-amz-json-1.1' \
--header 'X-Amz-Target: AWSCognitoIdentityProviderService.ConfirmSignUp' \
--data-raw '{
  "ClientId": "SEU_CLIENT_ID",
  "ConfirmationCode": "CODIGO_RECEBIDO_POR_EMAIL",
  "Username": "usuario@email.com"
}'
```

### 3. Login

```bash
curl --location 'https://cognito-idp.us-east-1.amazonaws.com/' \
--header 'Content-Type: application/x-amz-json-1.1' \
--header 'X-Amz-Target: AWSCognitoIdentityProviderService.InitiateAuth' \
--data-raw '{
  "AuthFlow": "USER_PASSWORD_AUTH",
  "ClientId": "SEU_CLIENT_ID",
  "AuthParameters": {
    "USERNAME": "usuario@email.com",
    "PASSWORD": "SuaSenha123!"
  }
}'
```

> **Nota**: Substitua `SEU_CLIENT_ID` pelo valor obtido em `pulumi stack output cognitoClientId`

## Variáveis de Ambiente

As seguintes secrets devem ser configuradas no Pulumi:

```bash
pulumi config set --secret SPRING_DATASOURCE_URL "jdbc:postgresql://..."
pulumi config set --secret AWS_COGNITO_ISSUER_URI "https://cognito-idp.us-east-1.amazonaws.com/..."
```
