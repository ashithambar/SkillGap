import os
import uuid

from flask import Blueprint, request, jsonify, session, current_app
from werkzeug.utils import secure_filename

resume_bp = Blueprint("resume", __name__)


@resume_bp.route("/api/resume/upload", methods=["POST"])
def upload_resume():

    # Check login
    if "user_id" not in session:
        return jsonify({
            "message": "Please log in to upload your resume."
        }), 401

    # Check whether a file was provided
    if "resume" not in request.files:
        return jsonify({
            "message": "No resume file was provided."
        }), 400

    file = request.files["resume"]

    # Check filename
    if file.filename == "":
        return jsonify({
            "message": "Please select a file."
        }), 400

    # Check PDF extension
    if not file.filename.lower().endswith(".pdf"):
        return jsonify({
            "message": "Only PDF files are allowed."
        }), 400

    # Check MIME type
    if file.mimetype != "application/pdf":
        return jsonify({
            "message": "Invalid file type."
        }), 400
    # Verify actual PDF content
    file_header = file.read(5)
    file.seek(0)

    if file_header != b"%PDF-":
        return jsonify({
            "message": "The uploaded file is not a valid PDF."
        }), 400

    # Check actual PDF size (maximum 5 MB)
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)

    if file_size > 5 * 1024 * 1024:
        return jsonify({
            "message": "File size must be 5 MB or less."
        }), 400

    # Generate a safe filename
    original_filename = secure_filename(file.filename)

    unique_filename = f"{uuid.uuid4().hex}_{original_filename}"

        # Get the uploads folder path
    upload_folder = os.path.join(
        current_app.root_path,
        "uploads"
    )

    # Create the folder if it doesn't exist
    os.makedirs(upload_folder, exist_ok=True)

    # Save the uploaded PDF
    file_path = os.path.join(upload_folder, unique_filename)
    file.save(file_path)
    return jsonify({
        "message": "Resume uploaded successfully!",
        "filename": original_filename,
        "size": file_size
    }), 200