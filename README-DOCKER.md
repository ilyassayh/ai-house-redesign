# Docker Setup Guide

## Prerequisites

- Docker and Docker Compose installed
- Environment variables configured in `.env` file

## Quick Start

1. **Create `.env` file** with all required environment variables:
```bash
DATABASE_URL=your_database_url
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key
# ... other env vars
```

2. **Build and start services:**
```bash
docker-compose up -d
```

3. **Access services:**
- Application: http://localhost:3000
- Grafana: http://localhost:3001 (admin/admin)
- Prometheus: http://localhost:9090

## Commands

```bash
# Build images
npm run docker:build
# or
docker-compose build

# Start services
npm run docker:up
# or
docker-compose up -d

# Stop services
npm run docker:down
# or
docker-compose down

# View logs
npm run docker:logs
# or
docker-compose logs -f

# View specific service logs
docker-compose logs -f app
docker-compose logs -f prometheus
docker-compose logs -f grafana
```

## Monitoring Setup

### Prometheus
- URL: http://localhost:9090
- Configuration: `prometheus/prometheus.yml`
- Data retention: 200 hours

### Grafana
- URL: http://localhost:3001
- Default credentials: admin/admin
- Prometheus datasource is automatically configured
- Dashboards location: `grafana/dashboards/`

## Health Checks

The application includes a health check endpoint:
- Health: http://localhost:3000/api/health
- Metrics: http://localhost:3000/api/metrics

## Troubleshooting

1. **Check container status:**
```bash
docker-compose ps
```

2. **Restart a service:**
```bash
docker-compose restart app
```

3. **View environment variables:**
```bash
docker-compose config
```

4. **Clean up volumes:**
```bash
docker-compose down -v
```
