# Arquitectura del Sistema

## Visión General

El proyecto e-commerce utiliza una **arquitectura limpia (Clean Architecture)** con separación clara de responsabilidades y principios SOLID.

## Arquitectura de Alto Nivel

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│  - React 18 + TypeScript                                │
│  - Ant Design UI                                        │
│  - React Query                                          │
│  - React Router                                         │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST
┌────────────────────▼────────────────────────────────────┐
│              Application Load Balancer                   │
│                    (AWS ALB)                            │
└────────────┬──────────────────────────────┬─────────────┘
             │                               │
    ┌────────▼────────┐            ┌────────▼────────┐
    │  Backend API    │            │  Frontend (Nginx)│
    │  (FastAPI)      │            │  (Static Files)  │
    │  ECS Fargate    │            │  ECS Fargate     │
    └────────┬────────┘            └─────────────────┘
             │
    ┌────────▼────────┐
    │  RDS PostgreSQL │
    │  (Database)     │
    └─────────────────┘
```

## Arquitectura del Backend

### Clean Architecture Layers

```
┌─────────────────────────────────────────────────────┐
│           Infrastructure Layer                      │
│  - API Routes (FastAPI)                             │
│  - Database Repositories (SQLite/PostgreSQL)         │
│  - External Services                                 │
└────────────────────┬────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│           Application Layer                          │
│  - Use Cases                                         │
│  - DTOs                                              │
│  - Mappers                                           │
└────────────────────┬────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│           Domain Layer                               │
│  - Entities                                          │
│  - Value Objects                                     │
│  - Domain Services                                   │
│  - Repository Interfaces                             │
└─────────────────────────────────────────────────────┘
```

### Estructura de Directorios

```
backend/src/
├── products/
│   ├── domain/              # Entidades y lógica de negocio
│   │   ├── entities/
│   │   ├── value_objects/
│   │   └── repositories/    # Interfaces
│   ├── application/         # Casos de uso
│   │   ├── use_cases/
│   │   ├── dto/
│   │   └── mappers/
│   └── infrastructure/      # Implementaciones
│       ├── api/
│       └── database/
├── users/                   # Misma estructura
└── shared/                  # Utilidades compartidas
```

## Arquitectura del Frontend

### Estructura por Features

```
frontend/src/
├── features/
│   ├── Auth/               # Autenticación
│   ├── Products/           # Productos
│   ├── Cart/               # Carrito
│   ├── Wishlist/           # Lista de deseos
│   └── Admin/              # Administración
├── shared/                 # Componentes compartidos
│   ├── components/
│   ├── services/
│   └── hooks/
└── pages/                  # Páginas principales
```

### State Management

- **React Context API**: Para estado global (Auth, Cart, Wishlist)
- **React Query**: Para data fetching y cache
- **Local Storage**: Para persistencia de sesión

## Infraestructura en la Nube

### AWS Architecture

```
Internet
  ↓
Application Load Balancer (ALB)
  ↓
┌─────────────────┬─────────────────┐
│  ECS Fargate     │  ECS Fargate    │
│  Backend Service │  Frontend Service│
│  (Private Subnet)│  (Private Subnet)│
└────────┬─────────┴────────┬─────────┘
         │                  │
         └────────┬──────────┘
                  ↓
         RDS PostgreSQL
      (Database Subnet)
```

### Componentes de Infraestructura

1. **VPC**: Red virtual aislada
2. **Subnets**: Públicas, privadas y de base de datos
3. **NAT Gateways**: Para acceso a internet desde subnets privadas
4. **ECS Fargate**: Contenedores sin servidor
5. **RDS**: Base de datos PostgreSQL gestionada
6. **ALB**: Load balancer de aplicación
7. **CloudWatch**: Monitoreo y logs

## Flujo de Datos

### Request Flow

1. **Cliente** → Frontend (React)
2. **Frontend** → API Client (Axios)
3. **API Client** → ALB
4. **ALB** → Backend Service (ECS)
5. **Backend** → Use Case
6. **Use Case** → Repository
7. **Repository** → Database (RDS)

### Response Flow (Reverso)

## Principios de Diseño

### SOLID Principles

- **S**ingle Responsibility: Cada clase tiene una responsabilidad
- **O**pen/Closed: Abierto a extensión, cerrado a modificación
- **L**iskov Substitution: Interfaces bien definidas
- **I**nterface Segregation: Interfaces específicas
- **D**ependency Inversion: Dependencias hacia abstracciones

### Clean Architecture Benefits

1. **Testabilidad**: Fácil de testear cada capa
2. **Mantenibilidad**: Código organizado y claro
3. **Escalabilidad**: Fácil agregar nuevas features
4. **Independencia**: Cambios en una capa no afectan otras

## Tecnologías Clave

### Backend
- **FastAPI**: Framework web moderno
- **Pydantic**: Validación de datos
- **SQLAlchemy**: ORM (futuro)
- **JWT**: Autenticación
- **bcrypt**: Hashing de passwords

### Frontend
- **React 18**: Biblioteca UI
- **TypeScript**: Type safety
- **Ant Design**: Componentes UI
- **React Query**: Data fetching
- **Vite**: Build tool

### Infrastructure
- **Docker**: Containerización
- **Terraform**: Infrastructure as Code
- **AWS ECS**: Container orchestration
- **AWS RDS**: Database service
- **GitHub Actions**: CI/CD

## Escalabilidad

### Horizontal Scaling

- **Backend**: Auto-scaling basado en CPU/Memoria (2-10 instancias)
- **Frontend**: Auto-scaling basado en CPU/Memoria (2-10 instancias)
- **Database**: Read replicas (futuro)

### Vertical Scaling

- Ajuste de CPU/Memoria en task definitions
- Upgrade de instancia RDS

## Seguridad

### Capas de Seguridad

1. **Network**: Security groups, VPC isolation
2. **Application**: JWT tokens, input validation
3. **Database**: Encriptación, backups
4. **Infrastructure**: IAM roles, least privilege

## Monitoreo

### Métricas Clave

- **Application**: Request rate, error rate, latency
- **Infrastructure**: CPU, memoria, network
- **Database**: Connections, query performance
- **Business**: Orders, revenue, user activity

### Herramientas

- **CloudWatch**: Métricas y logs
- **Container Insights**: Métricas de ECS
- **Performance Insights**: Métricas de RDS

