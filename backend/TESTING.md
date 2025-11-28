# 🧪 Guía de Testing - Backend (Python/FastAPI)

## 📋 Comandos de Testing

### Tests Unitarios
```bash
# Desde la carpeta backend/
pytest tests/unit -v

# O con coverage
pytest tests/unit -v --cov=src --cov-report=html
```

### Tests de Integración
```bash
# Desde la carpeta backend/
pytest tests/integration -v

# O con coverage
pytest tests/integration -v --cov=src --cov-report=html
```

### Tests E2E
```bash
# Desde la carpeta backend/
pytest tests/e2e -v

# Nota: Requiere que el servidor esté corriendo
# python main.py
```

### Todos los Tests
```bash
# Desde la carpeta backend/
pytest tests/ -v

# Con coverage completo
pytest tests/ -v --cov=src --cov-report=html --cov-report=term-missing
```

### Tests por Marcadores
```bash
# Solo tests unitarios
pytest -m unit -v

# Solo tests de integración
pytest -m integration -v

# Solo tests E2E
pytest -m e2e -v

# Excluir tests lentos
pytest -m "not slow" -v
```

## 🚀 Scripts PowerShell (Windows)

### Ejecutar Todos los Tests
```powershell
# Desde la carpeta backend/
.\scripts_pruebas\test_all.ps1
```

### Tests Individuales
```powershell
# GET productos
.\scripts_pruebas\test_get_products.ps1

# GET producto por ID
.\scripts_pruebas\test_get_product_by_id.ps1 -ProductId 1

# CREATE producto
.\scripts_pruebas\test_create_product.ps1

# UPDATE producto
.\scripts_pruebas\test_update_product.ps1 -ProductId 1

# DELETE producto
.\scripts_pruebas\test_delete_product.ps1 -ProductId 1
```

## 📁 Estructura de Tests

```
backend/tests/
├── conftest.py              # Configuración global de pytest
├── unit/                    # Tests unitarios
│   ├── application/        # Tests de casos de uso
│   ├── domain/             # Tests de entidades y value objects
│   └── infrastructure/     # Tests de servicios
├── integration/            # Tests de integración
│   ├── api/                # Tests de APIs
│   └── test_*.py           # Tests de repositorios y servicios
└── e2e/                    # Tests end-to-end
    ├── test_auth_endpoints.py
    └── test_products_endpoints.py
```

## 🔧 Configuración

### pytest.ini
El archivo `pytest.ini` en la raíz del backend configura:
- Patrones de descubrimiento de tests
- Opciones de coverage
- Marcadores personalizados
- Configuración de asyncio

### Coverage
El coverage se genera automáticamente en:
- `htmlcov/` - Reporte HTML interactivo
- `coverage.xml` - Reporte XML para CI/CD

## ⚠️ Requisitos Previos

1. **Instalar dependencias de testing** (primera vez):
```powershell
# Windows
.\install_test_deps.ps1
```

O manualmente:
```bash
# Activar entorno virtual
.\venv\Scripts\activate  # Windows
# o
source venv/bin/activate  # Linux/Mac

# Instalar dependencias
pip install -r requirements.txt
pip install -r requirements-dev.txt
```

2. **Activar el entorno virtual** (cada vez que ejecutes tests):
```bash
# Windows
.\venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. **Para tests E2E, iniciar el servidor**:
```bash
python main.py
```

## 📊 Ejemplos de Uso

### Ejecutar un test específico
```bash
pytest tests/unit/domain/test_product_entity.py -v
```

### Ejecutar con más detalle
```bash
pytest tests/ -vv  # Más verboso
pytest tests/ -s    # Mostrar prints
```

### Ejecutar y ver coverage
```bash
pytest tests/ --cov=src --cov-report=term-missing
```

### Ejecutar solo tests que fallaron anteriormente
```bash
pytest --lf  # last failed
```

## 🎯 Cobertura Objetivo

- **Unit Tests**: > 95% cobertura
- **Integration Tests**: Todos los flujos críticos
- **E2E Tests**: Flujos de usuario principales

## 📚 Recursos

- [Pytest Documentation](https://docs.pytest.org/)
- [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/)
- [Coverage.py](https://coverage.readthedocs.io/)

