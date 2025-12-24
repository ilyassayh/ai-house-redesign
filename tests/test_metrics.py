"""
Metrics endpoint tests
"""
import pytest
import httpx

@pytest.mark.unit
@pytest.mark.api
async def test_metrics_endpoint(base_url):
    """Test Prometheus metrics endpoint"""
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{base_url}/api/metrics")
        
        assert response.status_code == 200
        assert response.headers["content-type"] == "text/plain; version=0.0.4"
        
        content = response.text
        assert "http_requests_total" in content
        assert "nodejs_heap_size_total_bytes" in content
        assert "nodejs_heap_size_used_bytes" in content

@pytest.mark.unit
@pytest.mark.api
async def test_metrics_format(base_url):
    """Test metrics format is valid Prometheus format"""
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{base_url}/api/metrics")
        
        assert response.status_code == 200
        content = response.text
        
        # Check for Prometheus format indicators
        assert "# HELP" in content
        assert "# TYPE" in content
        assert "counter" in content or "gauge" in content or "histogram" in content
