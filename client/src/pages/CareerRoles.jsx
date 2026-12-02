
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function CareerRoles() {
  const navigate = useNavigate()

  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchCareerRoles() {
      try {
        const response = await fetch(
          'http://127.0.0.1:5000/api/career-roles',
          { credentials: 'include' }
        )

        const data = await response.json()

        if (response.status === 401) {
          navigate('/login')
          return
        }

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load career roles.')
        }

        setRoles(data.careerRoles || [])
      } catch (err) {
        setError(err.message || 'Something went wrong.')
      } finally {
        setLoading(false)
      }
    }

    fetchCareerRoles()
  }, [navigate])

  return (
    <main className="career-roles-page">
      <div className="career-roles-container">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>

        <h1>Career Roles</h1>
        <p>Explore career paths and the skills required for each role.</p>

        {loading && <p>Loading career roles...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && roles.length === 0 && (
          <p>No career roles available.</p>
        )}

        <div className="career-roles-grid">
          {roles.map(role => (
            <article className="career-role-card" key={role.roleId}>
              <h2>{role.roleName}</h2>
              <p>{role.description}</p>

              <h3>
                Required Skills ({role.requiredSkills.length})
              </h3>

              <div className="career-role-skills">
                {role.requiredSkills.map(skill => (
                  <span key={skill.skillId}>
                    {skill.skillName}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  )
}

export default CareerRoles
