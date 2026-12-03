
import os

from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from routes.auth import auth_bp
from routes.health import health_bp
from routes.resume import resume_bp
from routes.skills import skills_bp
from routes.skill_gap import skill_gap_bp
from routes.career_roles import career_roles_bp


# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

app = Flask(__name__)

# Resume upload configuration
app.config["MAX_CONTENT_LENGTH"] = 6 * 1024 * 1024

# Session security
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY")

if not app.config["SECRET_KEY"]:
    raise RuntimeError("SECRET_KEY is missing from the .env file!")

# Allow React to use session cookies
CORS(
    app,
    supports_credentials=True,
    origins=[
        "http://localhost:5173",
        "http://localhost:5174"
    ]
)


@app.route("/")
def home():
    return jsonify({
        "message": "Career Skill Gap Analyzer Backend is running!"
    })


# Register API routes
app.register_blueprint(health_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(resume_bp)
app.register_blueprint(skills_bp)
app.register_blueprint(skill_gap_bp)
app.register_blueprint(career_roles_bp)


if __name__ == "__main__":
    app.run(debug=True)
