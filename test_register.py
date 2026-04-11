import requests
import json

URL = "http://127.0.0.1:5000/api/auth/register"

def test_registration(payload):
    print(f"Testing registration with payload: {json.dumps(payload, indent=2)}")
    response = requests.post(URL, json=payload, cookies={}) # fresh session
    print(f"Status Code: {response.status_code}")
    try:
        print(f"Response: {json.dumps(response.json(), indent=2)}")
    except:
        print(f"Raw Response: {response.text}")
    print("-" * 50)

# Typical company registration payload
company_payload = {
    "email": "test@company.com",
    "password": "password123",
    "role": "company",
    "full_name": "Test Company",
    "company_name": "Test Company",
    "company_size": "1-10",
    "company_industry": "Technology"
}

# Typical developer registration payload
developer_payload = {
    "email": "dev@test.com",
    "password": "password123",
    "role": "developer",
    "full_name": "Test Developer",
    "primary_use_case": "Job Search"
}

if __name__ == "__main__":
    test_registration(company_payload)
    test_registration(developer_payload)
