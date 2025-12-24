# Complete Setup Guide

This guide covers Docker, Prometheus, Grafana, Pytest, and GitHub Actions setup.

## 📦 Docker Setup

### Prerequisites
- Docker Desktop or Docker Engine installed
- Docker Compose v3.8+

### Quick Start

1. **Create `.env` file** in project root:
```env
DATABASE_URL=your_database_url
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key
REPLICATE_API_TOKEN=your_token
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_paypal_id
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret
```

2. **Build and start:**
```bash
docker-compose up -d
```

3. **Access services:**
- **App**: http://localhost:3000
- **Grafana**: http://localhost:3001 (admin/admin)
- **Prometheus**: http://localhost:9090

### Docker Commands

```bash
# Build images
docker-compose build

# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Restart a service
docker-compose restart app

# Check status
docker-compose ps
```

## 📊 Prometheus & Grafana

### Prometheus
- **URL**: http://localhost:9090
- **Config**: `prometheus/prometheus.yml`
- **Scrapes**: Application metrics every 10s
- **Retention**: 200 hours

### Grafana
- **URL**: http://localhost:3001
- **Login**: admin/admin (change on first login)
- **Datasource**: Prometheus (auto-configured)
- **Dashboards**: Located in `grafana/dashboards/`

### Metrics Endpoints

- **Health**: `GET /api/health`
- **Metrics**: `GET /api/metrics` (Prometheus format)

## 🧪 Pytest Testing

### Setup

1. **Install Python dependencies:**
```bash
pip install -r requirements.txt
```

2. **Set environment variables:**
```bash
export BASE_URL=http://localhost:3000
```

### Run Tests

```bash
# All tests
pytest tests/ -v

# With coverage
pytest tests/ -v --cov=. --cov-report=html

# Specific test file
pytest tests/test_health.py -v

# By marker
pytest -m unit -v
pytest -m integration -v
pytest -m api -v
```

### Test Structure

```
tests/
├── conftest.py          # Fixtures and config
├── test_health.py       # Health endpoint tests
├── test_metrics.py      # Metrics endpoint tests
└── test_api_admin.py    # Admin API tests
```

## 🚀 GitHub Actions

### Workflows

1. **CI Pipeline** (`.github/workflows/ci.yml`)
   - Runs on push/PR to main/develop
   - Builds application
   - Runs pytest tests
   - Builds Docker image
   - Security scans

2. **Docker Build** (`.github/workflows/docker-build.yml`)
   - Builds and pushes Docker images
   - Runs on main branch pushes
   - Pushes to GitHub Container Registry

### Required Secrets

Add these in GitHub Settings → Secrets:
- `DATABASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SNYK_TOKEN` (optional, for security scans)

## 📁 File Structure

```
.
├── Dockerfile                    # Multi-stage Docker build
├── docker-compose.yml            # Production services
├── docker-compose.dev.yml        # Development override
├── .dockerignore                 # Docker ignore patterns
├── requirements.txt              # Python dependencies
├── pytest.ini                    # Pytest configuration
├── prometheus/
│   └── prometheus.yml            # Prometheus config
├── grafana/
│   ├── provisioning/
│   │   ├── datasources/         # Auto-configure Prometheus
│   │   └── dashboards/          # Dashboard provisioning
│   └── dashboards/
│       └── dashboard.json        # Sample dashboard
├── tests/
│   ├── conftest.py              # Test fixtures
│   ├── test_health.py           # Health tests
│   ├── test_metrics.py          # Metrics tests
│   └── test_api_admin.py        # Admin API tests
└── .github/
    └── workflows/
        ├── ci.yml               # CI/CD pipeline
        └── docker-build.yml     # Docker build workflow
```

## 🔧 Development Workflow

### Local Development

1. **Start app locally:**
```bash
npm run dev
```

2. **Run tests:**
```bash
npm run test
```

3. **Start with Docker:**
```bash
docker-compose up
```

### Production Deployment

1. **Build Docker image:**
```bash
docker-compose build
```

2. **Deploy:**
```bash
docker-compose up -d
```

3. **Monitor:**
- Check Grafana dashboards
- View Prometheus metrics
- Check application logs

## 🐛 Troubleshooting

### Docker Issues

**Port already in use:**
```bash
# Change ports in docker-compose.yml
ports:
  - "3001:3000"  # Use different host port
```

**Container won't start:**
```bash
# Check logs
docker-compose logs app

# Rebuild
docker-compose build --no-cache
```

### Test Issues

**Tests fail:**
```bash
# Ensure app is running
curl http://localhost:3000/api/health

# Check BASE_URL env var
echo $BASE_URL
```

### Monitoring Issues

**Prometheus not scraping:**
- Check `prometheus/prometheus.yml` config
- Verify app is accessible at `app:3000`
- Check Prometheus targets: http://localhost:9090/targets

**Grafana can't connect:**
- Verify Prometheus is running
- Check datasource config in Grafana
- Check network connectivity

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)
- [Pytest Documentation](https://docs.pytest.org/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

## ✅ Checklist

- [ ] Docker and Docker Compose installed
- [ ] `.env` file created with all variables
- [ ] Python 3.11+ installed
- [ ] Dependencies installed (`npm ci` and `pip install -r requirements.txt`)
- [ ] Docker services running (`docker-compose ps`)
- [ ] Tests passing (`pytest tests/ -v`)
- [ ] GitHub Actions secrets configured
- [ ] Monitoring dashboards accessible
