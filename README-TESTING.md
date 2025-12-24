# Testing Guide

## Setup

1. **Install Python dependencies:**
```bash
pip install -r requirements.txt
```

2. **Set environment variables:**
```bash
export BASE_URL=http://localhost:3000
export TEST_USER_EMAIL=test@example.com
```

## Running Tests

### Run all tests:
```bash
npm run test
# or
pytest tests/ -v
```

### Run with coverage:
```bash
npm run test:coverage
# or
pytest tests/ -v --cov=. --cov-report=html
```

### Run specific test file:
```bash
pytest tests/test_health.py -v
```

### Run by marker:
```bash
# Unit tests only
pytest -m unit -v

# Integration tests only
pytest -m integration -v

# API tests only
pytest -m api -v
```

## Test Structure

```
tests/
├── __init__.py
├── conftest.py          # Pytest configuration and fixtures
├── test_health.py       # Health endpoint tests
├── test_metrics.py      # Metrics endpoint tests
└── test_api_admin.py    # Admin API tests
```

## Writing Tests

### Example test:
```python
import pytest
import httpx

@pytest.mark.unit
@pytest.mark.api
async def test_example(base_url, api_headers):
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{base_url}/api/endpoint")
        assert response.status_code == 200
```

## Coverage Reports

After running tests with coverage, view the HTML report:
```bash
open htmlcov/index.html  # macOS
# or
xdg-open htmlcov/index.html  # Linux
```

## CI/CD Integration

Tests run automatically on:
- Push to main/develop branches
- Pull requests
- GitHub Actions workflow
