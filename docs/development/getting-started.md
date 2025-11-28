# Getting Started

## Prerequisites

### Required Software

- **Python 3.11+**: Para el backend
- **Node.js 18+**: Para el frontend
- **pnpm 8.15+**: Package manager para frontend
- **Docker Desktop**: Para containerización
- **Git**: Control de versiones

### Optional

- **PostgreSQL 15+**: Para desarrollo local (opcional, SQLite por defecto)
- **VS Code**: Editor recomendado
- **Terraform**: Para infraestructura

## Quick Start

### 1. Clone Repository

```bash
git clone <repository-url>
cd cursor-project
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Initialize database
python -c "from src.shared.database import init_db; init_db()"

# Run server
python main.py
```

Backend estará disponible en `http://localhost:8000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
pnpm install

# Run development server
pnpm dev
```

Frontend estará disponible en `http://localhost:5173`

### 4. Using Docker (Recommended)

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Ver `README_DOCKER.md` para más detalles.

## Development Workflow

### Backend Development

1. **Create feature branch**
   ```bash
   git checkout -b feature/new-feature
   ```

2. **Make changes**
   - Follow Clean Architecture principles
   - Write tests
   - Update documentation

3. **Run tests**
   ```bash
   pytest tests/ -v --cov=src
   ```

4. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

5. **Push and create PR**
   ```bash
   git push origin feature/new-feature
   ```

### Frontend Development

1. **Create feature branch**
   ```bash
   git checkout -b feature/new-feature
   ```

2. **Make changes**
   - Follow React best practices
   - Use TypeScript
   - Write components in features/

3. **Run linter**
   ```bash
   pnpm lint
   ```

4. **Test locally**
   - Verify in browser
   - Check console for errors

5. **Commit and push**

## Project Structure

### Backend

```
backend/
├── src/
│   ├── products/          # Product domain
│   ├── users/             # User domain
│   └── shared/            # Shared utilities
├── tests/                 # Test suite
├── main.py               # Application entry
└── requirements.txt      # Dependencies
```

### Frontend

```
frontend/
├── src/
│   ├── features/         # Feature modules
│   ├── shared/          # Shared components
│   └── pages/           # Page components
├── public/              # Static assets
└── package.json         # Dependencies
```

## Environment Variables

### Backend

Create `.env` file in `backend/`:

```env
DATABASE_URL=sqlite:///ecommerce.db
JWT_SECRET_KEY=your-secret-key
DEBUG=true
```

### Frontend

Create `.env` file in `frontend/`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

## Running Tests

### Backend Tests

```bash
cd backend

# Run all tests
pytest

# Run with coverage
pytest --cov=src --cov-report=html

# Run specific test file
pytest tests/unit/test_products.py

# Run with markers
pytest -m unit
pytest -m integration
pytest -m e2e
```

### Frontend Tests

```bash
cd frontend

# Run linter
pnpm lint

# Run tests (if configured)
pnpm test
```

## Database Management

### SQLite (Development)

```bash
# Access SQLite
sqlite3 backend/ecommerce.db

# View tables
.tables

# View schema
.schema products
```

### PostgreSQL (Production)

```bash
# Connect to RDS
psql -h <host> -U <user> -d ecommerce

# Run migrations
python backend/src/shared/database.py
```

## Common Tasks

### Add New Feature

1. Create domain entity
2. Create repository interface
3. Implement repository
4. Create use case
5. Create DTO
6. Create API endpoint
7. Write tests
8. Update documentation

### Debug Issues

1. Check logs: `docker-compose logs <service>`
2. Check database: Verify data integrity
3. Check API: Use Postman/curl
4. Check frontend: Browser DevTools

## IDE Setup

### VS Code Extensions

- **Python**: Microsoft
- **TypeScript**: Built-in
- **Docker**: Microsoft
- **Terraform**: HashiCorp
- **ESLint**: Microsoft

### Settings

`.vscode/settings.json`:
```json
{
  "python.defaultInterpreterPath": "./backend/venv/bin/python",
  "python.testing.pytestEnabled": true,
  "editor.formatOnSave": true
}
```

## Troubleshooting

### Backend won't start

- Check Python version: `python --version`
- Check dependencies: `pip list`
- Check database: Verify `ecommerce.db` exists
- Check port: Ensure 8000 is not in use

### Frontend won't start

- Check Node version: `node --version`
- Clear cache: `rm -rf node_modules && pnpm install`
- Check port: Ensure 5173 is not in use

### Docker issues

- Check Docker is running
- Check ports are available
- View logs: `docker-compose logs`
- Rebuild: `docker-compose build --no-cache`

## Next Steps

1. Read [Coding Standards](coding-standards.md)
2. Read [Testing Guide](testing-guide.md)
3. Read [Deployment Guide](deployment.md)
4. Explore the codebase
5. Start contributing!

## Getting Help

- **Documentation**: Check `docs/` directory
- **Issues**: Create GitHub issue
- **Discussions**: Use GitHub Discussions
- **Code Review**: Request review in PR

