
from flask import Blueprint, jsonify, session, current_app
from db import get_connection

career_roles_bp = Blueprint("career_roles", __name__)


@career_roles_bp.route("/api/career-roles", methods=["GET"])
def get_career_roles():
    if "user_id" not in session:
        return jsonify({
            "message": "Please log in to view career roles."
        }), 401

    connection = None
    cursor = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                CR.RoleId,
                CR.RoleName,
                CR.Description,
                S.SkillId,
                S.SkillName
            FROM CareerRoles CR
            LEFT JOIN RoleSkills RS ON CR.RoleId = RS.RoleId
            LEFT JOIN Skills S ON RS.SkillId = S.SkillId
            ORDER BY CR.RoleId, S.SkillName
        """)

        rows = cursor.fetchall()
        roles = {}

        for row in rows:
            role_id = row[0]

            if role_id not in roles:
                roles[role_id] = {
                    "roleId": role_id,
                    "roleName": row[1],
                    "description": row[2],
                    "requiredSkills": []
                }

            if row[3] is not None:
                roles[role_id]["requiredSkills"].append({
                    "skillId": row[3],
                    "skillName": row[4]
                })

        return jsonify({
            "careerRoles": list(roles.values()),
            "totalRoles": len(roles)
        }), 200

    except Exception:
        current_app.logger.exception("Failed to retrieve career roles.")
        return jsonify({
            "message": "Unable to retrieve career roles."
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()
