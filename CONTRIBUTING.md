# Contributing Guide

## Welcome!

Gracias por tu interés en contribuir al proyecto e-commerce. Este documento proporciona guías para contribuir efectivamente.

## Code of Conduct

- Sé respetuoso y profesional
- Acepta críticas constructivas
- Enfócate en lo que es mejor para el proyecto
- Muestra empatía hacia otros miembros

## How to Contribute

### Reporting Bugs

**Before reporting:**
1. Verifica que el bug no haya sido reportado
2. Prueba en la última versión
3. Recolecta información relevante

**Bug report template:**
```markdown
**Description:**
Clear description of the bug

**Steps to Reproduce:**
1. Step one
2. Step two
3. See error

**Expected Behavior:**
What should happen

**Actual Behavior:**
What actually happens

**Environment:**
- OS: [e.g., Windows 10]
- Python version: [e.g., 3.11]
- Node version: [e.g., 18.17]
- Docker version: [e.g., 24.0]

**Additional Context:**
Screenshots, logs, etc.
```

### Suggesting Features

**Feature request template:**
```markdown
**Feature Description:**
Clear description of the feature

**Use Case:**
Why is this feature needed?

**Proposed Solution:**
How should it work?

**Alternatives Considered:**
Other solutions you've thought about

**Additional Context:**
Any other relevant information
```

### Pull Requests

**Process:**
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes following coding standards
4. Write/update tests
5. Update documentation
6. Commit changes: `git commit -m 'feat: add amazing feature'`
7. Push to branch: `git push origin feature/amazing-feature`
8. Open Pull Request

**PR Checklist:**
- [ ] Code follows style guidelines
- [ ] Tests added/updated and passing
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
- [ ] CI/CD checks passing

**PR Template:**
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How was this tested?

## Checklist
- [ ] Code follows style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
```

## Development Setup

See [Getting Started Guide](docs/development/getting-started.md) for detailed setup instructions.

## Coding Standards

See [Coding Standards](docs/development/coding-standards.md) for detailed guidelines.

**Quick reference:**
- Follow PEP 8 (Python) and Airbnb (TypeScript)
- Write tests for new code
- Update documentation
- Use meaningful commit messages

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add product search
fix: resolve authentication bug
docs: update API documentation
refactor: reorganize repository structure
test: add integration tests
chore: update dependencies
```

## Testing

**Before submitting PR:**
```bash
# Backend
cd backend
pytest --cov=src

# Frontend
cd frontend
pnpm lint
pnpm test
```

## Documentation

**Update documentation for:**
- New features
- API changes
- Configuration changes
- Breaking changes

## Review Process

1. **Automated checks**: CI/CD runs automatically
2. **Code review**: At least one approval required
3. **Testing**: All tests must pass
4. **Documentation**: Must be updated

## Questions?

- Open a GitHub Discussion
- Check existing documentation
- Ask in PR comments

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Credited in documentation

Thank you for contributing! 🎉

