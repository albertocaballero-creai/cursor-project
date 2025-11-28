# Security Model

## Overview

El sistema implementa múltiples capas de seguridad siguiendo mejores prácticas de la industria.

## Security Layers

### 1. Network Security

#### VPC Configuration
- **Isolation**: Recursos en VPC privada
- **Subnets**: Separación pública/privada/database
- **NAT Gateways**: Acceso controlado a internet
- **Security Groups**: Reglas restrictivas

#### Security Groups Rules

**ALB Security Group:**
- Ingress: HTTP (80), HTTPS (443) from 0.0.0.0/0
- Egress: All traffic

**Backend Security Group:**
- Ingress: Port 8000 from ALB only
- Egress: All traffic (para acceso a RDS, internet)

**Frontend Security Group:**
- Ingress: Port 80 from ALB only
- Egress: All traffic

**RDS Security Group:**
- Ingress: PostgreSQL (5432) from Backend only
- Egress: None

### 2. Application Security

#### Authentication

**JWT Tokens:**
- **Algorithm**: HS256
- **Access Token**: 30 minutos
- **Refresh Token**: 7 días
- **Rotation**: Refresh tokens se rotan en cada uso

**Password Security:**
- **Hashing**: bcrypt con salt
- **Minimum Length**: 8 caracteres
- **Storage**: Solo hash, nunca password en texto plano

#### Authorization

**Role-Based Access Control (RBAC):**
- **User**: Acceso básico
- **Admin**: Acceso completo

**Endpoint Protection:**
```python
# Endpoints protegidos requieren autenticación
@router.post("/products")
async def create_product(
    product_data: ProductCreateDTO,
    current_user: User = Depends(get_current_user)
):
    ...
```

### 3. Input Validation

#### Pydantic Models

```python
class ProductCreateDTO(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    price: Decimal = Field(..., gt=0)
    stock: int = Field(..., ge=0)
    category: str = Field(..., min_length=1)
    description: Optional[str] = Field(None, max_length=1000)
```

#### SQL Injection Prevention

**Parameterized Queries:**
```python
# ✅ Correcto
cursor.execute(
    "SELECT * FROM products WHERE id = ?",
    (product_id,)
)

# ❌ Incorrecto (vulnerable)
cursor.execute(f"SELECT * FROM products WHERE id = {product_id}")
```

### 4. Data Security

#### Encryption

**At Rest:**
- RDS: Encriptación habilitada
- S3: Encriptación AES-256
- EBS: Encriptación de volúmenes

**In Transit:**
- HTTPS/TLS para todas las comunicaciones
- SSL para conexiones a RDS

#### Secrets Management

**Current:**
- Environment variables (desarrollo)
- Terraform variables (infraestructura)

**Production (Recomendado):**
- AWS Secrets Manager
- AWS Parameter Store
- HashiCorp Vault

### 5. Infrastructure Security

#### IAM Roles

**ECS Task Execution Role:**
- Permisos mínimos para pull images
- CloudWatch logs write

**ECS Task Role:**
- Permisos específicos por servicio
- No acceso a recursos innecesarios

#### Container Security

**Non-root User:**
```dockerfile
RUN groupadd -r appuser && useradd -r -g appuser appuser
USER appuser
```

**Image Scanning:**
- GitHub Actions: Security scanning con Bandit/Safety
- Docker: Image vulnerability scanning

### 6. API Security

#### Rate Limiting

**ALB Level:**
- 10 req/s por IP para `/api/*`
- 30 req/s por IP para `/*`

**Application Level (Futuro):**
- Redis-based rate limiting
- Per-user limits

#### CORS Configuration

**Development:**
```python
allow_origins=["*"]  # Permisivo para desarrollo
```

**Production:**
```python
allow_origins=[
    "https://app.example.com",
    "https://admin.example.com"
]
```

### 7. Monitoring & Logging

#### Security Monitoring

**CloudWatch Alarms:**
- Failed authentication attempts
- Unusual traffic patterns
- Error rate spikes

**Logging:**
- Authentication events
- Authorization failures
- Security group changes
- IAM policy changes

#### Audit Trail

**Logged Events:**
- User login/logout
- Product creation/modification
- Admin actions
- Configuration changes

## Security Best Practices

### Development

1. **Never commit secrets**: Usar `.gitignore` y secrets management
2. **Code reviews**: Revisar cambios de seguridad
3. **Dependency scanning**: Verificar vulnerabilidades
4. **Security testing**: Tests de seguridad en CI/CD

### Production

1. **Regular updates**: Mantener dependencias actualizadas
2. **Backup encryption**: Backups encriptados
3. **Access logging**: Log de todos los accesos
4. **Incident response**: Plan de respuesta a incidentes

## Compliance

### Data Protection

- **GDPR**: Preparado para cumplimiento (futuro)
- **Data retention**: Políticas de retención de datos
- **Right to deletion**: Capacidad de eliminar datos de usuario

### Security Standards

- **OWASP Top 10**: Protecciones implementadas
- **CWE Top 25**: Vulnerabilidades comunes mitigadas
- **PCI DSS**: Preparado para pagos (futuro)

## Incident Response

### Detection

1. **Automated alerts**: CloudWatch alarms
2. **Log analysis**: Búsqueda de patrones sospechosos
3. **User reports**: Canal de reporte de problemas

### Response

1. **Isolate**: Aislar recursos afectados
2. **Investigate**: Analizar logs y métricas
3. **Remediate**: Aplicar fixes
4. **Document**: Documentar incidente y lecciones

## Security Checklist

### Pre-Deployment

- [ ] Secrets configurados correctamente
- [ ] Security groups restrictivos
- [ ] SSL/TLS habilitado
- [ ] Input validation en todos los endpoints
- [ ] Authentication requerida donde corresponde
- [ ] Logging habilitado
- [ ] Backups configurados
- [ ] Monitoring activo

### Post-Deployment

- [ ] Security scanning ejecutado
- [ ] Penetration testing (opcional)
- [ ] Access logs revisados
- [ ] Incident response plan documentado
- [ ] Team entrenado en seguridad

