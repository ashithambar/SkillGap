
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const careerRoles = [
  { roleId: 1, roleName: 'Python Developer' },
  { roleId: 2, roleName: 'Data Analyst' },
  { roleId: 3, roleName: 'Machine Learning Engineer' },
  { roleId: 4, roleName: 'Full Stack Developer' },
  { roleId: 5, roleName: 'AI Engineer' }
]

function SkillGapReport() {
  const navigate = useNavigate()

  const [selectedRole, setSelectedRole] = useState('1')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function fetchReport(roleId = selectedRole) {
    setLoading(true)
    setError('')
    setMessage('')
    setReport(null)

    try {
      const response = await fetch(
        `http://localhost:5000/api/skill-gap/${roleId}`,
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
        throw new Error(
          data.message || 'Unable to generate skill gap report.'
        )
      }

      if (data.message === 'Please upload a resume first.') {
        setMessage(data.message)
        return
      }

      setReport(data)

    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReport(selectedRole)
  }, [selectedRole])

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

  function renderSkillList(skills, emptyMessage) {
    if (!skills || skills.length === 0) {
      return <p className="skill-empty">{emptyMessage}</p>
    }

    return (
      <div className="detected-skills-list">
        {skills.map(skill => (
          <div className="detected-skill" key={skill.skillId}>
            <span>{skill.skillName}</span>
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
          <a href="/dashboard" onClick={e => {
            e.preventDefault()
            navigate('/dashboard')
          }}>
            Dashboard
          </a>

          <a href="/resume/upload" onClick={e => {
            e.preventDefault()
            navigate('/resume/upload')
          }}>
            Resume Analysis
          </a>

          <a href="/skills" onClick={e => {
            e.preventDefault()
            navigate('/skills')
          }}>
            Skill Analysis
          </a>

          <a href="/skill-gap" className="active" onClick={e => {
            e.preventDefault()
            navigate('/skill-gap')
          }}>
            Skill Gap Report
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
            <h1>Skill Gap Report</h1>
          </div>

          <div className="dashboard-user">
            <span className="user-avatar">U</span>
            <span>User</span>
          </div>
        </header>

        <section className="skill-gap-intro">
          <p className="dashboard-label">CAREER SKILL COMPARISON</p>

          <h2>Discover the skills you need to develop.</h2>

          <p>
            Compare the skills identified in your resume with
            the requirements of your selected career role.
          </p>
        </section>

        <section className="skill-gap-selector">
          <label htmlFor="career-role">
            Select your target career
          </label>

          <select
            id="career-role"
            value={selectedRole}
            onChange={e => setSelectedRole(e.target.value)}
          >
            {careerRoles.map(role => (
              <option key={role.roleId} value={role.roleId}>
                {role.roleName}
              </option>
            ))}
          </select>
        </section>

        {loading && (
          <div className="dashboard-empty">
            <p>Generating your skill gap report...</p>
          </div>
        )}

        {!loading && error && (
          <div className="dashboard-empty">
            <h3>Unable to generate report</h3>
            <p>{error}</p>

            <button
              type="button"
              className="analyze-button"
              onClick={() => fetchReport()}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && message && (
          <section className="dashboard-empty">
            <h3>No resume uploaded yet</h3>

            <p>{message}</p>

            <button
              type="button"
              className="analyze-button"
              onClick={() => navigate('/resume/upload')}
            >
              Upload Your Resume
            </button>
          </section>
        )}

        {!loading && !error && report && (
          <>
            <section className="skill-gap-summary">
              <div className="skill-gap-percentage">
                <p className="dashboard-label">SKILL MATCH</p>

                <h2>{report.matchPercentage}%</h2>

                <p>
                  {report.totalMatchedSkills} of{' '}
                  {report.totalRequiredSkills} required skills matched
                </p>
              </div>

              <div className="skill-gap-progress">
                <div className="skill-gap-progress-track">
                  <div
                    className="skill-gap-progress-fill"
                    style={{
                      width: `${report.matchPercentage}%`
                    }}
                  />
                </div>

                <p>
                  Selected role: <strong>{report.careerRole.roleName}</strong>
                </p>
              </div>
            </section>

            <section className="skill-gap-details">
              <div className="skill-gap-card">
                <div className="skill-section-heading">
                  <div>
                    <p className="dashboard-label">SKILLS FOUND</p>
                    <h2>Matched Skills</h2>
                  </div>

                  <span>{report.totalMatchedSkills} skills</span>
                </div>

                {renderSkillList(
                  report.matchedSkills,
                  'No matching skills found yet.'
                )}
              </div>

              <div className="skill-gap-card">
                <div className="skill-section-heading">
                  <div>
                    <p className="dashboard-label">AREAS TO DEVELOP</p>
                    <h2>Missing Skills</h2>
                  </div>

                  <span>{report.totalMissingSkills} skills</span>
                </div>

                {renderSkillList(
                  report.missingSkills,
                  'No missing skills. All listed requirements are matched!'
                )}
              </div>
            </section>

            <div className="skill-refresh">
              <p>
                This comparison is based on your latest uploaded resume.
              </p>

              <button
                type="button"
                className="analyze-button"
                onClick={() => fetchReport()}
              >
                Refresh Report
              </button>
            </div>
          </>
        )}

      </main>
    </div>
  )
}

export default SkillGapReport
