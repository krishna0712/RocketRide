from backend.main import app

assert app.title == "Denial Recovery Desk"
paths = {route.path for route in app.routes}
assert {"/health", "/claims/analyze", "/claims/ingest"} <= paths
print("FastAPI application and required routes loaded successfully.")
