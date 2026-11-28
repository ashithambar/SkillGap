
import os
import uuid

from flask import Blueprint, request, jsonify, session, current_app
from werkzeug.utils import secure_filename
from pypdf.errors import PdfReadError

from services.pdf_service import extract_text_from_pdf
from services.skill_service import extract_skills
from db import get_connection

resume_bp = Blueprint("resume", __name__)


@resume_bp.route("/api/resume/upload", methods=["POST"])
def upload_resume():

    if "user_id" not in session:
        return jsonify({
            "message": "Please log in to upload your resume."
        }), 401

    if "resume" not in request.files:
        return jsonify({
            "message": "No resume file was provided."
        }), 400

    file = request.files["resume"]

    if file.filename == "":
        return jsonify({
            "message": "Please select a file."
        }), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({
            "message": "Only PDF files are allowed."
        }), 400

    if file.mimetype != "application/pdf":
        return jsonify({
            "message": "Invalid file type."
        }), 400

    # Verify PDF content
    file_header = file.read(5)
    file.seek(0)

    if file_header != b"%PDF-":
        return jsonify({
            "message": "The uploaded file is not a valid PDF."
        }), 400

    # Check file size
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)

    if file_size > 5 * 1024 * 1024:
        return jsonify({
            "message": "File size must be 5 MB or less."
        }), 400

    # Generate safe filename
    original_filename = secure_filename(file.filename)

    if not original_filename:
        return jsonify({
            "message": "Invalid filename."
        }), 400

    unique_filename = f"{uuid.uuid4().hex}_{original_filename}"

    upload_folder = os.path.join(
        current_app.root_path,
        "uploads"
    )

    os.makedirs(upload_folder, exist_ok=True)

    file_path = os.path.join(upload_folder, unique_filename)

    file.save(file_path)

    # Extract PDF text
    try:
        extracted_text = extract_text_from_pdf(file_path)

    except (PdfReadError, ValueError, OSError):
        os.remove(file_path)

        return jsonify({
            "message": "Unable to read this PDF. Please upload a valid PDF."
        }), 400

    if not extracted_text:
        os.remove(file_path)

        return jsonify({
            "message": "No selectable text was found. Please upload a text-based PDF."
        }), 422

    # Identify skills
    detected_skills = extract_skills(extracted_text)

    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        # Insert resume
        cursor.execute(
            """
            INSERT INTO Resumes (
                UserId,
                OriginalFileName,
                StoredFileName,
                ExtractedText
            )
            OUTPUT INSERTED.ResumeId
            VALUES (?, ?, ?, ?)
            """,
            session["user_id"],
            original_filename,
            unique_filename,
            extracted_text
        )

        resume_id = cursor.fetchone()[0]

        # Insert or reuse detected skills
        for skill in detected_skills:

            cursor.execute(
                """
                SELECT SkillId
                FROM Skills
                WHERE SkillName = ?
                """,
                skill["skillName"]
            )

            result = cursor.fetchone()

            if result:
                skill_id = result[0]

            else:
                cursor.execute(
                    """
                    INSERT INTO Skills (SkillName, SkillType)
                    OUTPUT INSERTED.SkillId
                    VALUES (?, ?)
                    """,
                    skill["skillName"],
                    skill["skillType"]
                )

                skill_id = cursor.fetchone()[0]

            # Link skill to resume
            cursor.execute(
                """
                INSERT INTO ResumeSkills (ResumeId, SkillId)
                VALUES (?, ?)
                """,
                resume_id,
                skill_id
            )

        connection.commit()

    except Exception:
        if connection:
            connection.rollback()

        if os.path.exists(file_path):
            os.remove(file_path)

        current_app.logger.exception(
            "Failed to save resume and detected skills."
        )

        return jsonify({
            "message": "Unable to save resume and skills. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

    return jsonify({
        "message": "Resume uploaded and analyzed successfully!",
        "resumeId": resume_id,
        "filename": original_filename,
        "size": file_size,
        "extractedTextLength": len(extracted_text),
        "detectedSkillCount": len(detected_skills),
        "detectedSkills": detected_skills
    }), 200
