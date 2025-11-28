# Terraform Infrastructure as Code

Esta configuración de Terraform despliega la infraestructura completa del e-commerce en AWS.

## 📋 Arquitectura

La infraestructura incluye:

- **VPC** con subnets públicas, privadas y de base de datos
- **NAT Gateways** para acceso a internet desde subnets privadas
- **ECS Fargate Cluster** para ejecutar contenedores
- **Application Load Balancer (ALB)** para distribuir tráfico
- **RDS PostgreSQL** para la base de datos
- **Service Discovery** para comunicación entre servicios
- **Auto-scaling** basado en CPU y memoria
- **CloudWatch** para monitoreo y logs
- **Security Groups** optimizados

## 🏗️ Estructura de Archivos

```
infra/terraform/
├── main.tf                 # Configuración principal y providers
├── variables.tf            # Variables de entrada
├── outputs.tf              # Valores de salida
├── vpc.tf                  # VPC, subnets, NAT Gateways
├── security_groups.tf      # Security groups
├── ecs.tf                  # ECS cluster y configuración base
├── ecs_backend.tf          # Backend service y auto-scaling
├── ecs_frontend.tf         # Frontend service y auto-scaling
├── alb.tf                  # Application Load Balancer
├── rds.tf                  # RDS PostgreSQL
├── terraform.tfvars.example # Ejemplo de variables
└── README.md              # Esta documentación
```

## 🚀 Inicio Rápido

### Prerrequisitos

1. **Terraform** >= 1.5.0 instalado
2. **AWS CLI** configurado con credenciales
3. **Permisos AWS** adecuados para crear recursos

### Configuración

1. **Copia el archivo de ejemplo de variables:**

```bash
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
```

2. **Edita `terraform.tfvars` con tus valores:**

```hcl
aws_region = "us-east-1"
environment = "prod"
db_username = "admin"
db_password = "TU_PASSWORD_SEGURO"
backend_image = "ghcr.io/tu-org/ecommerce/backend:latest"
frontend_image = "ghcr.io/tu-org/ecommerce/frontend:latest"
jwt_secret_key = "TU_JWT_SECRET"
```

3. **Inicializa Terraform:**

```bash
terraform init
```

4. **Revisa el plan de ejecución:**

```bash
terraform plan
```

5. **Aplica la configuración:**

```bash
terraform apply
```

## 📝 Variables Principales

### Requeridas

- `db_username`: Usuario maestro de la base de datos
- `db_password`: Contraseña de la base de datos
- `jwt_secret_key`: Secret key para JWT

### Opcionales (con valores por defecto)

- `aws_region`: Región de AWS (default: `us-east-1`)
- `environment`: Ambiente (default: `prod`)
- `backend_image`: Imagen Docker del backend
- `frontend_image`: Imagen Docker del frontend
- `backend_desired_count`: Número inicial de tareas backend (default: 2)
- `frontend_desired_count`: Número inicial de tareas frontend (default: 2)

Ver `variables.tf` para la lista completa.

## 🔐 Seguridad

### Mejores Prácticas Implementadas

1. **Subnets Privadas**: Los contenedores ECS están en subnets privadas
2. **Security Groups**: Reglas restrictivas, solo tráfico necesario
3. **RDS Privado**: Base de datos no accesible desde internet
4. **Encriptación**: RDS con encriptación habilitada
5. **IAM Roles**: Roles con permisos mínimos necesarios

### Secrets Management

⚠️ **IMPORTANTE**: En producción, usa AWS Secrets Manager o Parameter Store para:

- `db_password`
- `jwt_secret_key`
- Cualquier otra información sensible

Ejemplo con Secrets Manager:

```hcl
data "aws_secretsmanager_secret_version" "db" {
  secret_id = "ecommerce/db/credentials"
}

locals {
  db_credentials = jsondecode(data.aws_secretsmanager_secret_version.db.secret_string)
}

# Usar en RDS
password = local.db_credentials.password
```

## 📊 Auto-scaling

### Backend

- **Mínimo**: 2 tareas
- **Máximo**: 10 tareas
- **Métricas**: CPU (70%) y Memoria (80%)
- **Cooldown**: 60s scale-out, 300s scale-in

### Frontend

- **Mínimo**: 2 tareas
- **Máximo**: 10 tareas
- **Métricas**: CPU (70%) y Memoria (80%)
- **Cooldown**: 60s scale-out, 300s scale-in

## 🔍 Monitoreo

### CloudWatch

- **Container Insights**: Habilitado en el cluster
- **Logs**: Automáticos para backend y frontend
- **Retención**: 7 días (configurable)

### Métricas Disponibles

- CPU y memoria por servicio
- Número de tareas
- Health checks
- Request count y latency (ALB)

## 🌐 Service Discovery

Los servicios se pueden comunicar usando DNS:

- **Backend**: `backend.ecommerce.local:8000`
- **Frontend**: `frontend.ecommerce.local:80`

## 🔄 Rolling Deployments

Los servicios están configurados con:

- **Maximum percent**: 200% (permite duplicar durante deployment)
- **Minimum healthy percent**: 100% (mantiene servicio disponible)
- **Circuit Breaker**: Habilitado con rollback automático

## 📤 Outputs

Después de `terraform apply`, obtendrás:

- `alb_dns_name`: URL del load balancer
- `backend_service_name`: Nombre del servicio backend
- `frontend_url`: URL del frontend
- `rds_endpoint`: Endpoint de la base de datos
- `vpc_id`: ID de la VPC

Ver todos los outputs:

```bash
terraform output
```

## 🧹 Limpieza

Para destruir toda la infraestructura:

```bash
terraform destroy
```

⚠️ **ADVERTENCIA**: Esto eliminará todos los recursos, incluyendo la base de datos (a menos que `skip_final_snapshot = false`).

## 🔧 Troubleshooting

### Error: "InvalidParameterValue"

Verifica que los valores de variables sean correctos, especialmente:
- Tamaños de subnets (deben caber en el CIDR del VPC)
- Imágenes Docker (deben existir y ser accesibles)

### Error: "ResourceLimitExceeded"

AWS tiene límites por cuenta. Verifica:
- Número de VPCs
- Número de NAT Gateways
- Número de ECS services

### Servicios no inician

1. Verifica logs en CloudWatch
2. Verifica que las imágenes Docker existan
3. Verifica security groups
4. Verifica que las subnets tengan rutas correctas

### Base de datos no accesible

1. Verifica security group del RDS
2. Verifica que el backend esté en subnets privadas
3. Verifica credenciales

## 📚 Recursos Adicionales

- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [ECS Best Practices](https://docs.aws.amazon.com/AmazonECS/latest/bestpracticesguide/)
- [VPC Best Practices](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-best-practices.html)

## ✅ Checklist de Deployment

- [ ] Variables configuradas en `terraform.tfvars`
- [ ] Imágenes Docker disponibles en GHCR
- [ ] Credenciales AWS configuradas
- [ ] Permisos IAM adecuados
- [ ] `terraform init` ejecutado
- [ ] `terraform plan` revisado
- [ ] `terraform apply` ejecutado exitosamente
- [ ] Health checks pasando
- [ ] Servicios accesibles vía ALB

## 🔄 Actualizaciones

Para actualizar la infraestructura:

1. Modifica los archivos `.tf` necesarios
2. Ejecuta `terraform plan` para revisar cambios
3. Ejecuta `terraform apply` para aplicar cambios

Terraform mantendrá el estado y solo modificará lo necesario.

