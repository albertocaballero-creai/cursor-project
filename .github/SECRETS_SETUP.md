# GitHub Actions Secrets Configuration Guide

Este documento describe todos los secrets necesarios para que los workflows de CI/CD funcionen correctamente.

## 📋 Índice

- [Secrets Generales](#secrets-generales)
- [Secrets de AWS](#secrets-de-aws)
- [Secrets de Docker Registry](#secrets-de-docker-registry)
- [Variables de Entorno](#variables-de-entorno)
- [Cómo Configurar Secrets](#cómo-configurar-secrets)

## 🔐 Secrets Generales

Estos secrets son necesarios para ambos workflows (backend y frontend):

### `GITHUB_TOKEN`
- **Descripción**: Token automático proporcionado por GitHub Actions. No necesita configuración manual.
- **Uso**: Autenticación con GitHub Container Registry (GHCR)
- **Configuración**: Automático (no requiere acción)

## 🐳 Secrets de Docker Registry

### GitHub Container Registry (GHCR)

Los workflows usan `GITHUB_TOKEN` automáticamente para autenticarse con GHCR. No se requieren secrets adicionales para GHCR.

**Nota**: Las imágenes se publican en: `ghcr.io/<usuario>/<repo>/backend` y `ghcr.io/<usuario>/<repo>/frontend`

## ☁️ Secrets de AWS

### Backend (AWS ECS)

#### `AWS_ACCESS_KEY_ID`
- **Descripción**: Access Key ID de AWS para autenticación
- **Tipo**: String
- **Uso**: Deploy a ECS
- **Cómo obtener**:
  1. Ve a AWS IAM Console
  2. Crea un usuario IAM con permisos para ECS
  3. Genera Access Keys
  4. Copia el Access Key ID

#### `AWS_SECRET_ACCESS_KEY`
- **Descripción**: Secret Access Key de AWS
- **Tipo**: String (secreto)
- **Uso**: Deploy a ECS
- **Cómo obtener**: Se genera junto con el Access Key ID

#### `AWS_REGION`
- **Descripción**: Región de AWS donde están los recursos
- **Tipo**: String
- **Ejemplo**: `us-east-1`, `eu-west-1`, `ap-southeast-1`
- **Uso**: Deploy a ECS y S3/CloudFront

#### `AWS_ECS_CLUSTER`
- **Descripción**: Nombre del cluster de ECS
- **Tipo**: String
- **Ejemplo**: `ecommerce-cluster`
- **Uso**: Deploy del backend

#### `AWS_ECS_SERVICE_BACKEND`
- **Descripción**: Nombre del servicio ECS para el backend
- **Tipo**: String
- **Ejemplo**: `ecommerce-backend-service`
- **Uso**: Deploy del backend

#### `BACKEND_URL`
- **Descripción**: URL del backend en producción
- **Tipo**: String
- **Ejemplo**: `https://api.example.com`
- **Uso**: Health check después del deploy

### Frontend (AWS S3/CloudFront)

#### `AWS_S3_BUCKET`
- **Descripción**: Nombre del bucket de S3 para el frontend
- **Tipo**: String
- **Ejemplo**: `ecommerce-frontend-prod`
- **Uso**: Deploy del frontend

#### `AWS_CLOUDFRONT_DISTRIBUTION_ID`
- **Descripción**: ID de la distribución de CloudFront
- **Tipo**: String
- **Ejemplo**: `E1234567890ABC`
- **Uso**: Invalidación de cache después del deploy

#### `AWS_CLOUDFRONT_DOMAIN`
- **Descripción**: Dominio de CloudFront
- **Tipo**: String
- **Ejemplo**: `d1234567890.cloudfront.net` o `app.example.com`
- **Uso**: Health check después del deploy

## 🔧 Variables de Entorno

### Frontend

#### `VITE_API_BASE_URL`
- **Descripción**: URL base de la API para el frontend
- **Tipo**: String
- **Ejemplo**: `https://api.example.com`
- **Uso**: Build del frontend con la URL correcta de la API
- **Configuración**: Se puede configurar como secret o variable de entorno

## 📝 Cómo Configurar Secrets

### Método 1: GitHub Web Interface

1. Ve a tu repositorio en GitHub
2. Click en **Settings**
3. En el menú lateral, click en **Secrets and variables** → **Actions**
4. Click en **New repository secret**
5. Ingresa el nombre del secret y su valor
6. Click en **Add secret**

### Método 2: GitHub CLI

```bash
# Instalar GitHub CLI si no lo tienes
# https://cli.github.com/

# Configurar un secret
gh secret set AWS_ACCESS_KEY_ID --body "tu-access-key-id"

# Listar todos los secrets
gh secret list

# Ver un secret (solo nombre, no el valor)
gh secret list | grep AWS_ACCESS_KEY_ID
```

### Método 3: Environment Secrets (Recomendado para Producción)

Para mayor seguridad, puedes usar Environment Secrets:

1. Ve a **Settings** → **Environments**
2. Crea un nuevo environment llamado `production`
3. Agrega los secrets específicos del environment
4. En el workflow, usa `environment: production`

## 🔒 Permisos IAM Requeridos

### Para ECS (Backend)

El usuario IAM necesita los siguientes permisos:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ecs:UpdateService",
        "ecs:DescribeServices",
        "ecs:DescribeTasks",
        "ecs:ListTasks"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "ecr:GetAuthorizationToken",
        "ecr:BatchCheckLayerAvailability",
        "ecr:GetDownloadUrlForLayer",
        "ecr:BatchGetImage"
      ],
      "Resource": "*"
    }
  ]
}
```

### Para S3/CloudFront (Frontend)

El usuario IAM necesita los siguientes permisos:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::tu-bucket/*",
        "arn:aws:s3:::tu-bucket"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "cloudfront:CreateInvalidation"
      ],
      "Resource": "*"
    }
  ]
}
```

## ✅ Checklist de Configuración

### Backend
- [ ] `AWS_ACCESS_KEY_ID` configurado
- [ ] `AWS_SECRET_ACCESS_KEY` configurado
- [ ] `AWS_REGION` configurado
- [ ] `AWS_ECS_CLUSTER` configurado
- [ ] `AWS_ECS_SERVICE_BACKEND` configurado
- [ ] `BACKEND_URL` configurado
- [ ] Permisos IAM configurados para ECS

### Frontend
- [ ] `AWS_ACCESS_KEY_ID` configurado
- [ ] `AWS_SECRET_ACCESS_KEY` configurado
- [ ] `AWS_REGION` configurado
- [ ] `AWS_S3_BUCKET` configurado
- [ ] `AWS_CLOUDFRONT_DISTRIBUTION_ID` configurado
- [ ] `AWS_CLOUDFRONT_DOMAIN` configurado
- [ ] `VITE_API_BASE_URL` configurado
- [ ] Permisos IAM configurados para S3/CloudFront

## 🧪 Verificar Configuración

Para verificar que los secrets están configurados correctamente:

1. Ve a **Actions** en tu repositorio
2. Ejecuta manualmente un workflow con `workflow_dispatch`
3. Revisa los logs para ver si hay errores de autenticación

## 🔄 Rotación de Secrets

Es recomendable rotar los secrets periódicamente:

1. Genera nuevos Access Keys en AWS
2. Actualiza los secrets en GitHub
3. Verifica que los workflows funcionen
4. Elimina los Access Keys antiguos

## 📚 Recursos Adicionales

- [GitHub Actions Secrets](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [AWS IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [GitHub Container Registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)

