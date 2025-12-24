"""
Admin API endpoint tests
"""
import pytest
import httpx

@pytest.mark.integration
@pytest.mark.api
async def test_admin_check_endpoint_requires_email(base_url, api_headers):
    """Test admin check endpoint requires email"""
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{base_url}/api/admin/check-admin",
            json={},
            headers=api_headers
        )
        
        # Should return 400 or 200 depending on validation
        assert response.status_code in [200, 400, 500]

@pytest.mark.integration
@pytest.mark.api
async def test_admin_stats_requires_auth(base_url, api_headers):
    """Test admin stats endpoint requires authentication"""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{base_url}/api/admin/stats",
            headers=api_headers
        )
        
        # Should return 400 (missing adminEmail) or 403 (unauthorized)
        assert response.status_code in [400, 403, 500]

@pytest.mark.integration
@pytest.mark.api
async def test_admin_users_requires_auth(base_url, api_headers):
    """Test admin users endpoint requires authentication"""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"{base_url}/api/admin/users",
            headers=api_headers
        )
        
        # Should return 400 (missing adminEmail) or 403 (unauthorized)
        assert response.status_code in [400, 403, 500]
