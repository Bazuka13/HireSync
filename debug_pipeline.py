from app import create_app, db
from app.models.database import Candidate, Job, Company

app = create_app()
with app.app_context():
    candidates = Candidate.query.order_by(Candidate.id.desc()).limit(3).all()
    for c in candidates:
        print(f"ID: {c.id}")
        print(f"Name: {c.name}")
        print(f"Status: {c.status}")
        print(f"Match Score: {c.match_score}")
        print(f"Job Title: {c.job.title if c.job else 'N/A'}")
        print(f"Job Desc (first 50 chars): {c.job.description[:50] if c.job and c.job.description else 'N/A'}")
        print(f"Match Explanation (first 100 chars): {c.match_explanation[:100] if c.match_explanation else 'N/A'}")
        print("-" * 20)
