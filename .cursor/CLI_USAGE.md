# Cursor CLI - Guía de Uso

Esta herramienta CLI implementa los comandos de diagnóstico especificados en `ejercicio_1.md`.

## 📋 Comandos Disponibles

### 1. `cursor agents status`

Muestra el estado actual de los agentes en background.

```bash
node .cursor/cli/bin/cursor.js agents status
```

**Salida esperada:**
- Lista de agentes activos
- Estado de cada agente
- Métricas de cobertura de automatización
- Tasa de finalización de tareas

### 2. `cursor integrations test slack`

Prueba la configuración de integración con Slack.

```bash
node .cursor/cli/bin/cursor.js integrations test slack
```

**Validaciones:**
- Estado de la integración (habilitada/deshabilitada)
- Configuración de tokens y secrets
- Canales configurados
- Características interactivas

### 3. `cursor bugbot validate-config`

Valida la configuración de BugBot.

```bash
node .cursor/cli/bin/cursor.js bugbot validate-config
```

**Validaciones:**
- Estructura del archivo de configuración
- Eventos de trigger válidos
- Capacidades de análisis
- Categorías de revisión
- Integraciones configuradas

### 4. `cursor automation report --period 30days`

Genera un reporte completo de métricas de automatización.

```bash
node .cursor/cli/bin/cursor.js automation report --period 30days
```

**Opciones:**
- `--period <days>`: Período en días (default: 30)
- `--format <format>`: Formato de salida (`console` o `json`)
- `--output <file>`: Archivo de salida para formato JSON

**Ejemplo con JSON:**
```bash
node .cursor/cli/bin/cursor.js automation report --period 30days --format json --output report.json
```

## 🚀 Instalación y Setup

### Requisitos Previos
- Node.js 18 o superior
- npm o pnpm

### Instalación

**Windows:**
```bash
cd .cursor/cli
setup.bat
```

**Linux/Mac:**
```bash
cd .cursor/cli
chmod +x setup.sh
./setup.sh
```

**Manual:**
```bash
cd .cursor/cli
npm install
npm run build
```

## 📊 Métricas Reportadas

El sistema de métricas implementado reporta:

### Background Agents
- `active_agents`: Número de agentes activos (target: 3-5)
- `automation_coverage`: Porcentaje de tareas automatizadas (target: 75%)
- `human_intervention_reduction`: Reducción en intervención manual (target: 80%)
- `task_completion_rate`: Tasa de finalización exitosa (target: 92%)

### Code Review Automation
- `bugbot_coverage`: Porcentaje de PRs revisados (target: 100%)
- `auto_fix_application_rate`: Porcentaje de issues auto-fixeados (target: 60%)
- `critical_issue_detection`: Porcentaje de issues críticos detectados (target: 95%)
- `review_time_reduction`: Reducción en tiempo de review (target: 70%)

### Team Collaboration
- `slack_integration_adoption`: Porcentaje de adopción (target: 90%)
- `context_switching_reduction`: Reducción en cambio de contexto (target: 50%)
- `notification_relevance`: Porcentaje de notificaciones útiles (target: 85%)
- `team_response_time`: Tiempo promedio de respuesta (target: <2h)

## 🔧 Estructura de Archivos

```
.cursor/
├── cli/
│   ├── src/
│   │   ├── commands/          # Comandos CLI
│   │   ├── services/          # Servicios (métricas, etc.)
│   │   ├── types/             # Tipos TypeScript
│   │   └── index.ts           # Entry point
│   ├── bin/
│   │   └── cursor.js          # Wrapper ejecutable
│   ├── package.json
│   └── tsconfig.json
├── config/                     # Archivos de configuración
│   ├── background-agents.json
│   ├── bugbot.json
│   └── slack-integration.json
└── metrics/                    # Datos de métricas (generado)
    └── data.json
```

## 🐛 Troubleshooting

### Error: "CLI not built"
```bash
cd .cursor/cli
npm run build
```

### Error: "Config file not found"
Verifica que los archivos de configuración existan en `.cursor/config/`:
- `background-agents.json`
- `bugbot.json`
- `slack-integration.json`

### Error: "Node.js version"
Asegúrate de tener Node.js 18 o superior:
```bash
node -v
```

## 📝 Notas de Implementación

- Los comandos leen la configuración desde `.cursor/config/`
- Las métricas se basan en el estado actual de la configuración
- Los datos históricos se almacenan en `.cursor/metrics/data.json`
- El sistema simula métricas basándose en el estado de los archivos de configuración

## 🎯 Próximos Pasos

Para integrar estos comandos como comandos globales `cursor`:

1. Crear un enlace simbólico o alias
2. Agregar al PATH del sistema
3. O usar `npm link` para desarrollo local

```bash
cd .cursor/cli
npm link
# Ahora puedes usar: cursor agents status
```

