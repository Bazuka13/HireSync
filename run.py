"""Application entry point."""

import os
from app import create_app

app = create_app(os.getenv("FLASK_ENV", "development"))

if __name__ == "__main__":
    # IMPORTANT: use_reloader=False prevents the Werkzeug debug reloader from
    # killing background pipeline threads mid-execution. Without this, threads
    # started by resume.py are terminated when the reloader restarts the process,
    # causing candidates to be stuck in PARSING/NORMALIZING with status='error'.
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True,
        use_reloader=False,
        threaded=True
    )
