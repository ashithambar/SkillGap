
from flask import Blueprint, jsonify, session, current_app

from db import get_connection

skills_bp = Blueprint("skills", __name__)


@skills_bp.route("/api/skills", methods=["GET"])
def get_skills():

    # Check login
    if "user_id" not in session:
        return jsonify({
            "message": "Please log in to view your skills."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        # Find the user's latest uploaded resume
        cursor.execute(
            """
            SELECT TOP 1
                ResumeId,
                OriginalFileName,
                UploadedAt
            FROM Resumes
            WHERE UserId = ?
            ORDER BY UploadedAt DESC, ResumeId DESC
            """,
            session["user_id"]
        )

        resume = cursor.fetchone()

        # Handle users who have not uploaded a resume
        if not resume:
            return jsonify({
                "message": "No resume found. Please upload a resume first.",
                "technicalSkills": [],
                "softSkills": []
            }), 200

        resume_id = resume[0]

        # Retrieve skills associated with the latest resume
        cursor.execute(
            """
            SELECT
                S.SkillId,
                S.SkillName,
                S.SkillType
            FROM ResumeSkills RS
            INNER JOIN Skills S
                ON RS.SkillId = S.SkillId
            WHERE RS.ResumeId = ?
            ORDER BY S.SkillName
            """,
            resume_id
        )

        rows = cursor.fetchall()

        technical_skills = []
        soft_skills = []

        for row in rows:
            skill = {
                "skillId": row[0],
                "skillName": row[1],
                "skillType": row[2]
            }

            if row[2] == "Technical":
                technical_skills.append(skill)

            elif row[2] == "Soft":
                soft_skills.append(skill)

        return jsonify({
            "message": "Skills retrieved successfully!",
            "resumeId": resume_id,
            "filename": resume[1],
            "technicalSkills": technical_skills,
            "softSkills": soft_skills,
            "totalSkills": len(rows)
        }), 200

    except Exception:
        current_app.logger.exception(
            "Failed to retrieve resume skills."
        )

        return jsonify({
            "message": "Unable to retrieve skills."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()
