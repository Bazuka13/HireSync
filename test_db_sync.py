from app import create_app, db
from app.models.database import Candidate

app = create_app()
with app.app_context():
    db.create_all()
    print("Tables created/synced.")
    # Check if is_vectorized exists
    cols = [c.name for c in Candidate.__table__.columns]
    if 'is_vectorized' in cols:
        print("is_vectorized column found in Candidate table.")
    else:
        print("is_vectorized column NOT found!")
