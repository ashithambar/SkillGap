
import { useNavigate } from 'react-router-dom'

function Dashboard() {
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/logout',
        {
          method: 'POST',
          credentials: 'include'
        }
      )

      const data = await response.json()

      if (response.ok) {
        navigate('/login')
      } else {
        console.error(data.message)
      }

    } catch (error) {
      console.error('Unable to logout:', error)
    }
  }

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">

        <a href="/" className="logo">
          Skill<span>Gap</span>
        </a>

        <nav className="dashboard-nav">

          <a
            href="/dashboard"
            className="active"
            onClick={(event) => {
              event.preventDefault()
              navigate('/dashboard')
            }}
          >
            Dashboard
          </a>

          <a
            href="/resume/upload"
            onClick={(event) => {
              event.preventDefault()
              navigate('/resume/upload')
            }}
          >
            Resume Analysis
          </a>

          <a
            href="/skills"
            onClick={(event) => {
              event.preventDefault()
              navigate('/skills')
            }}
          >
            Skill Analysis
          </a>

          <a
            href="/skill-gap"
            onClick={(event) => {
              event.preventDefault()
              navigate('/skill-gap')
            }}
          >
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
            <h1>Dashboard</h1>
          </div>

          <div className="dashboard-user">
            <span className="user-avatar">U</span>
            <span>User</span>
          </div>
        </header>

        <section className="dashboard-welcome">
          <p>WELCOME TO SKILLGAP</p>

          <h2>Build your career with confidence.</h2>

          <p>
            Understand your skills, discover career opportunities,
            and create a learning path towards your goals.
          </p>
        </section>

        <section className="dashboard-section" id="resume">
          <h2>Get Started</h2>

          <div className="dashboard-empty">
            <h3>Your career analysis starts here.</h3>

            <p>
              Upload your resume to begin identifying your skills
              and discovering opportunities for growth.
            </p>

            <button
              type="button"
              className="analyze-button"
              onClick={() => navigate('/resume/upload')}
            >
              Upload Your Resume
            </button>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Recent Activity</h2>

          <div className="dashboard-empty">
            <h3>No activity yet</h3>

            <p>
              Your resume analyses and career recommendations
              will appear here.
            </p>
          </div>
        </section>

      </main>
    </div>
  )
}

export default Dashboard
