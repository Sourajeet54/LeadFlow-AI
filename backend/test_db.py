
from backend.app.database.connection import engine

try:
    with engine.connect() as connection:
        print("SUCCESS: PostgreSQL connected to LeadFlow AI!")

except Exception as error:
    print("DATABASE CONNECTION FAILED:")
    print(error)
