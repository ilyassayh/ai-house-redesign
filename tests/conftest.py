"""
Pytest configuration and fixtures
"""
import pytest
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

@pytest.fixture
def base_url():
    """Base URL for API testing"""
    return os.getenv("BASE_URL", "http://localhost:3000")

@pytest.fixture
def api_headers():
    """Default headers for API requests"""
    return {
        "Content-Type": "application/json",
    }

@pytest.fixture
def test_user_email():
    """Test user email"""
    return os.getenv("TEST_USER_EMAIL", "test@example.com")
