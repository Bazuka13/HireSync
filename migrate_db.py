from app import create_app, db
from sqlalchemy import text

app = create_app()
with app.app_context():
    try:
        db.session.execute(text("ALTER TABLE candidates ADD COLUMN is_vectorized BOOLEAN DEFAULT FALSE"))
        db.session.commit()
        print("Migration: Added is_vectorized column successfully.")
    except Exception as e:
        db.session.rollback()
        if "already exists" in str(e).lower():
            print("Migration: Column is_vectorized already exists.")
        else:
            print(f"Migration failed: {e}")
