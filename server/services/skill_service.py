
import re


# Technical skills and their common variations
TECHNICAL_SKILLS = {
    "Python": ["python"],
    "Java": ["java"],
    "JavaScript": ["javascript", "js"],
    "C++": ["c++"],
    "C": ["c programming", "c language"],
    "SQL": ["sql", "structured query language"],
    "HTML": ["html"],
    "CSS": ["css"],
    "React": ["react", "react.js"],
    "Node.js": ["node.js", "nodejs"],
    "Flask": ["flask"],
    "Django": ["django"],
    "Machine Learning": ["machine learning", "ml"],
    "Deep Learning": ["deep learning"],
    "Artificial Intelligence": ["artificial intelligence", "ai"],
    "Data Science": ["data science"],
    "Data Analysis": ["data analysis"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "TensorFlow": ["tensorflow"],
    "PyTorch": ["pytorch"],
    "Git": ["git", "github"],
    "Microsoft Excel": ["microsoft excel", "excel"],
    "Power BI": ["power bi"],
    "Tableau": ["tableau"],
    "MongoDB": ["mongodb"],
    "MySQL": ["mysql"],
    "SQL Server": ["sql server"],
    "REST API": ["rest api", "restful api"],
    "Problem Solving": ["problem solving"]
}


# Soft skills and their common variations
SOFT_SKILLS = {
    "Communication": ["communication", "verbal communication"],
    "Leadership": ["leadership", "team leadership"],
    "Teamwork": ["teamwork", "team work", "collaboration"],
    "Time Management": ["time management"],
    "Adaptability": ["adaptability", "adaptable"],
    "Critical Thinking": ["critical thinking"],
    "Creativity": ["creativity", "creative thinking"],
    "Decision Making": ["decision making"],
    "Presentation Skills": ["presentation skills"],
    "Work Ethic": ["work ethic"],
    "Conflict Resolution": ["conflict resolution"],
    "Active Listening": ["active listening"]
}


def contains_skill(text, keywords):
    """
    Check whether a skill keyword appears in the resume text.
    """

    for keyword in keywords:
        pattern = r"(?<!\w)" + re.escape(keyword) + r"(?!\w)"

        if re.search(pattern, text, re.IGNORECASE):
            return True

    return False


def extract_skills(resume_text):
    """
    Identify technical and soft skills in resume text.

    Returns a list of detected skills.
    """

    detected_skills = []

    for skill_name, keywords in TECHNICAL_SKILLS.items():
        if contains_skill(resume_text, keywords):
            detected_skills.append({
                "skillName": skill_name,
                "skillType": "Technical"
            })

    for skill_name, keywords in SOFT_SKILLS.items():
        if contains_skill(resume_text, keywords):
            detected_skills.append({
                "skillName": skill_name,
                "skillType": "Soft"
            })

    return detected_skills
