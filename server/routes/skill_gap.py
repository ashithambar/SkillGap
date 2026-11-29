
from flask import Blueprint, jsonify, session, current_app

from db import get_connection


skill_gap_bp = Blueprint("skill_gap", __name__)


@skill_gap_bp.route("/api/skill-gap/<int:role_id>", methods=["GET"])
def get_skill_gap(role_id):

    # Check whether the user is logged in
    if "user_id" not in session:
        return jsonify({
            "message": "Please log in to view your skill gap report."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        # Check whether the selected career role exists
        cursor.execute(
            """
            SELECT RoleId, RoleName, Description
            FROM CareerRoles
            WHERE RoleId = ?
            """,
            role_id
        )

        role = cursor.fetchone()

        if not role:
            return jsonify({
                "message": "Career role not found."
            }), 404

        # Find the user's latest uploaded resume
        cursor.execute(
            """
            SELECT TOP 1 ResumeId, OriginalFileName
            FROM Resumes
            WHERE UserId = ?
            ORDER BY UploadedAt DESC, ResumeId DESC
            """,
            session["user_id"]
        )

        resume = cursor.fetchone()

        if not resume:
            return jsonify({
                "message": "Please upload a resume first."
            }), 200

        resume_id = resume[0]

        # Get the skills detected in the user's resume
        cursor.execute(
            """
            SELECT S.SkillId, S.SkillName
            FROM ResumeSkills RS
            INNER JOIN Skills S
                ON RS.SkillId = S.SkillId
            WHERE RS.ResumeId = ?
            """,
            resume_id
        )

        user_skills = cursor.fetchall()

        # Get the skills required for the selected career role
        cursor.execute(
            """
            SELECT S.SkillId, S.SkillName
            FROM RoleSkills RS
            INNER JOIN Skills S
                ON RS.SkillId = S.SkillId
            WHERE RS.RoleId = ?
            ORDER BY S.SkillName
            """,
            role_id
        )

        required_skills = cursor.fetchall()

        # Compare the user's skills with the required skills
        user_skill_ids = {
            skill[0] for skill in user_skills
        }

        matched_skills = []
        missing_skills = []

        for skill in required_skills:

            skill_data = {
                "skillId": skill[0],
                "skillName": skill[1]
            }

            if skill[0] in user_skill_ids:
                matched_skills.append(skill_data)
            else:
                missing_skills.append(skill_data)

        # Calculate the skill match percentage
        total_required = len(required_skills)
        total_matched = len(matched_skills)

        match_percentage = (
            round((total_matched / total_required) * 100)
            if total_required > 0 else 0
        )

        return jsonify({
            "message": "Skill gap report generated successfully!",
            "careerRole": {
                "roleId": role[0],
                "roleName": role[1],
                "description": role[2]
            },
            "resume": {
                "resumeId": resume_id,
                "filename": resume[1]
            },
            "matchedSkills": matched_skills,
            "missingSkills": missing_skills,
            "totalRequiredSkills": total_required,
            "totalMatchedSkills": total_matched,
            "totalMissingSkills": len(missing_skills),
            "matchPercentage": match_percentage
        }), 200

    except Exception:
        current_app.logger.exception(
            "Failed to generate skill gap report."
        )

        return jsonify({
            "message": "Unable to generate skill gap report."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()
