
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function SkillAnalysis() {
  const navigate = useNavigate()

  const [skills, setSkills] = useState({
    technicalSkills: [],
    softSkills: [],
    totalSkills: 0
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function fetchSkills() {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(
        'http://localhost:5000/api/skills',
        {
          credentials: 'include'
        }
      )

      const data = await response.json()

      if (response.status === 401) {
        navigate('/login')
        return
      }

      if (!response.ok) {
        throw new Error(data.message || 'Unable to retrieve skills.')
      }

      setSkills({
        technicalSkills: data.technicalSkills || [],
        softSkills: data.softSkills || [],
        totalSkills: data.totalSkills || 0
      })

      setMessage(data.message || '')

    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSkills()
  }, [])

  async function handleLogout() {
    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/logout',
        {
          method: 'POST',
          credentials: 'include'
        }
      )

      if (response.ok) {
        navigate('/login')
      } else {
        console.error('Unable to logout.')
      }
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  function renderSkillList(skillList) {
    if (skillList.length === 0) {
      return <p className="skill-empty">No skills detected yet.</p>
    }

    return (
      <div className="detected-skills-list">
        {skillList.map(skill => (
          <div className="detected-skill" key={skill.skillId}>
            <span>{skill.skillName}</span>
            <span className="skill-type">{skill.skillType}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">

        <a href="/" className="logo">
          Skill<span>Gap</span>
        </a>

        <nav className="dashboard-nav">
          <a href="/dashboard" onClick={(e) => {
            e.preventDefault()
            navigate('/dashboard')
          }}>
            Dashboard
          </a>

          <a href="/resume/upload" onClick={(e) => {
            e.preventDefault()
            navigate('/resume/upload')
          }}>
            Resume Analysis
          </a>

          <a href="/skills" className="active" onClick={(e) => {
            e.preventDefault()
            navigate('/skills')
          }}>
            Skill Analysis
          </a>

          <a href="#career">Career Roles</a>
          <a href="#learning">Learning Recommendations</a>
          <a href="#roadmap">Career Roadmap</a>
          <a href="#reports">Reports</a>
        </nav>

        <div className="sidebar-bottom">
          <a href="#profile">My Profile</a>
          <a href="#settings">Settings</a>

          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <p className="dashboard-label">YOUR WORKSPACE</p>
            <h1>Skill Analysis</h1>
          </div>

          <div className="dashboard-user">
            <span className="user-avatar">U</span>
            <span>User</span>
          </div>
        </header>

        <section className="skill-analysis-intro">
          <p className="dashboard-label">YOUR SKILL PROFILE</p>
          <h2>Understand the skills in your resume.</h2>
          <p>
            Review the technical and soft skills identified
            from your latest uploaded resume.
          </p>
        </section>

        {loading && (
          <div className="dashboard-empty">
            <p>Loading your skills...</p>
          </div>
        )}

        {!loading && error && (
          <div className="dashboard-empty">
            <h3>Unable to load skills</h3>
            <p>{error}</p>

            <button
              type="button"
              className="analyze-button"
              onClick={fetchSkills}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <section className="skill-summary">
              <div>
                <p className="dashboard-label">TOTAL DETECTED SKILLS</p>
                <h2>{skills.totalSkills}</h2>
              </div>

              <div>
                <p className="dashboard-label">TECHNICAL SKILLS</p>
                <h2>{skills.technicalSkills.length}</h2>
              </div>

              <div>
                <p className="dashboard-label">SOFT SKILLS</p>
                <h2>{skills.softSkills.length}</h2>
              </div>
            </section>

            {message.includes('No resume found') ? (
              <section className="dashboard-empty">
                <h3>No resume uploaded yet</h3>
                <p>
                  Upload your resume to discover your existing skills.
                </p>

                <button
                  type="button"
                  className="analyze-button"
                  onClick={() => navigate('/resume/upload')}
                >
                  Upload Your Resume
                </button>
              </section>
            ) : (
              <>
                <section className="skill-category-section">
                  <div className="skill-section-heading">
                    <div>
                      <p className="dashboard-label">TECHNICAL KNOWLEDGE</p>
                      <h2>Technical Skills</h2>
                    </div>
                    <span>{skills.technicalSkills.length} skills</span>
                  </div>

                  {renderSkillList(skills.technicalSkills)}
                </section>

                <section className="skill-category-section">
                  <div className="skill-section-heading">
                    <div>
                      <p className="dashboard-label">PERSONAL STRENGTHS</p>
                      <h2>Soft Skills</h2>
                    </div>
                    <span>{skills.softSkills.length} skills</span>
                  </div>

                  {renderSkillList(skills.softSkills)}
                </section>

                <div className="skill-refresh">
                  <p>
                    Analysis is based on your latest uploaded resume.
                  </p>

                  <button
                    type="button"
                    className="analyze-button"
                    onClick={fetchSkills}
                  >
                    Refresh Analysis
                  </button>
                </div>
              </>
            )}
          </>
        )}

      </main>
    </div>
  )
}

export default SkillAnalysis
