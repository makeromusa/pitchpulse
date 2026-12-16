import os
import sys
from pathlib import Path

# Add backend/ to Python path so Vercel's Python runtime resolves pitchpulse_api
BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "pitchpulse_api.settings")

from pitchpulse_api.wsgi import application

app = application
