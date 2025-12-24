"""
Health check endpoint tests
"""
import pytest
import httpx

@pytest.mark.unit
@pytest.mark.api
async def test_health_endpoint(base_url, api_headers):
    """Test health check endpoint"""
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{base_url}/api/health", headers=api_headers)
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "timestamp" in data
        assert "uptime" in data

@pytest.mark.unit
@pytest.mark.api
async def test_health_endpoint_structure(base_url, api_headers):
    """Test health check response structure"""
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{base_url}/api/health", headers=api_headers)
        
        assert response.status_code == 200
        data = response.json()
        required_fields = ["status", "timestamp", "uptime"]
        for field in required_fields:
            assert field in data, f"Missing field: {field}"
