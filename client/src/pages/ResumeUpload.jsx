
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function ResumeUpload() {
  const navigate = useNavigate()

  const [selectedFile, setSelectedFile] = useState(null)
  const [error, setError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [notice, setNotice] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [resumeFilename, setResumeFilename] = useState('')
  const [skills, setSkills] = useState({
    technicalSkills: [],
    softSkills: [],
    totalSkills: 0
  })
  const [skillsLoading, setSkillsLoading] = useState(true)
  const [skillsError, setSkillsError] = useState('')
  const [skillsMessage, setSkillsMessage] = useState('')
  const skillsRequestId = useRef(0)

  const fetchSkills = useCallback(async () => {
    const requestId = ++skillsRequestId.current

    try {
      const response = await fetch(
        'http://localhost:5000/api/skills',
        {
          credentials: 'include'
        }
      )

      const data = await response.json()

      if (response.status === 401) {
        if (requestId === skillsRequestId.current) {
          navigate('/login')
        }
        return
      }

      if (!response.ok) {
        throw new Error(data.message || 'Unable to retrieve skills.')
      }

      if (requestId !== skillsRequestId.current) return

      const technicalSkills = data.technicalSkills || []
      const softSkills = data.softSkills || []

      setSkills({
        technicalSkills,
        softSkills,
        totalSkills: data.totalSkills ?? (
          technicalSkills.length + softSkills.length
        )
      })
      setResumeFilename(data.filename || '')
      setSkillsMessage(data.message || '')
    } catch (skillsFetchError) {
      if (requestId === skillsRequestId.current) {
        setSkillsError(
          skillsFetchError.message || 'Something went wrong.'
        )
      }
    } finally {
      if (requestId === skillsRequestId.current) {
        setSkillsLoading(false)
      }
    }
  }, [navigate])

  const refreshSkills = useCallback(() => {
    setSkillsLoading(true)
    setSkillsError('')
    return fetchSkills()
  }, [fetchSkills])

  useEffect(() => {
    // State updates in fetchSkills occur after its asynchronous API response.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSkills()
  }, [fetchSkills])

  function handleFile(file) {
    if (!file) return

    const isPDF =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')

    if (!isPDF) {
      setError('Please select a PDF file.')
      setSelectedFile(null)
      return
    }

    const maxSize = 5 * 1024 * 1024

    if (file.size > maxSize) {
      setError('File size must be 5 MB or less.')
      setSelectedFile(null)
      return
    }

    setError('')
    setNotice('')
    setSelectedFile(file)
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)

    const file = event.dataTransfer.files[0]
    handleFile(file)
  }

  function handleRemove() {
    setSelectedFile(null)
    setError('')
    setNotice('')

    const fileInput = document.getElementById('resume')

    if (fileInput) {
      fileInput.value = ''
    }
  }

  async function handleUpload() {
    if (!selectedFile) {
      setError('Please select a resume first.')
      return
    }

    setIsUploading(true)
    setError('')
    setNotice('')

    const formData = new FormData()
    formData.append('resume', selectedFile)

    try {
      const response = await fetch(
        'http://localhost:5000/api/resume/upload',
        {
          method: 'POST',
          credentials: 'include',
          body: formData
        }
      )

      const data = await response.json()

      if (response.status === 401) {
        navigate('/login')
        return
      }

      if (!response.ok) {
        throw new Error(data.message || 'Resume upload failed.')
      }

      setNotice(data.message || 'Resume uploaded and analyzed successfully!')
      setResumeFilename(data.filename || selectedFile.name)
      await refreshSkills()
    } catch (error) {
      setError(error.message || 'Something went wrong.')
    } finally {
      setIsUploading(false)
    }
  }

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
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  function renderSkillList(skillList, emptyMessage) {
    if (skillList.length === 0) {
      return <p className="skill-empty">{emptyMessage}</p>
    }

    return (
      <div className="detected-skills-list">
        {skillList.map(skill => (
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
          <a href="/dashboard" onClick={(e) => {
            e.preventDefault()
            navigate('/dashboard')
          }}>
            Dashboard
          </a>

          <a href="/resume/upload" className="active" onClick={(e) => {
            e.preventDefault()
            navigate('/resume/upload')
          }}>
            Resume Analysis
          </a>

          <a href="/skill-gap" onClick={(e) => {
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
            <p className="dashboard-label">
              CAREER DEVELOPMENT
            </p>

            <h1>Resume Analysis</h1>
          </div>
        </header>

        <section className="dashboard-welcome">
          <p>START YOUR JOURNEY</p>

          <h2>Let's understand your skills.</h2>

          <p>
            Upload your resume to identify your skills,
            understand your strengths and discover
            opportunities for improvement.
          </p>
        </section>

        <section className="dashboard-section">
          <h2>Upload Your Resume</h2>

          <div className="dashboard-empty">

            <h3>Choose your resume</h3>

            <p>
              Drag and drop your PDF resume here,
              or browse your files.
            </p>

            <div
              className={`resume-upload-area ${
                isDragging ? 'dragging' : ''
              }`}
              onDragOver={(event) => {
                event.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="upload-icon">↑</div>

              <p>Drag and drop your resume here</p>

              <span>PDF files only</span>

              <label
                htmlFor="resume"
                className="upload-button"
              >
                Browse Files
              </label>

              <input
                type="file"
                id="resume"
                accept=".pdf,application/pdf"
                onChange={(event) =>
                  handleFile(event.target.files[0])
                }
              />
            </div>

            {error && (
              <p className="upload-error">
                {error}
              </p>
            )}

            {selectedFile && (
              <div className="selected-file">

                <div className="file-info">
                  <span className="file-icon">PDF</span>

                  <div>
                    <strong>{selectedFile.name}</strong>

                    <p>
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isUploading}
                >
                  Remove
                </button>

              </div>
            )}

            <button
              type="button"
              className="analyze-button"
              disabled={!selectedFile || isUploading}
              onClick={handleUpload}
            >
              {isUploading
                ? 'Uploading...'
                : 'Analyze Resume'}
            </button>

            {notice && (
              <p className="upload-notice">
                {notice}
              </p>
            )}

          </div>
        </section>

        <section className="dashboard-section">
          <h2>Resume Analysis</h2>

          <div className="dashboard-empty">
            {isUploading ? (
              <>
                <h3>Analyzing your resume</h3>
                <p>{selectedFile?.name}</p>
              </>
            ) : skillsLoading && !resumeFilename ? (
              <p>Loading your latest resume analysis...</p>
            ) : resumeFilename ? (
              <>
                <h3>
                  {skillsLoading
                    ? 'Resume analysis complete; updating detected skills.'
                    : 'Resume analysis complete'}
                </h3>
                <p>
                  Uploaded resume: <strong>{resumeFilename}</strong>
                </p>
                {notice && (
                  <p className="upload-notice">{notice}</p>
                )}
                {skillsError && (
                  <p className="upload-error">{skillsError}</p>
                )}
              </>
            ) : skillsError ? (
              <>
                <h3>Unable to load resume analysis</h3>
                <p>{skillsError}</p>
              </>
            ) : (
              <>
                <h3>No resume uploaded yet</h3>
                <p>
                  {skillsMessage ||
                    'Upload a PDF resume to see its analysis.'}
                </p>
              </>
            )}
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Detected Skills</h2>

          {skillsLoading ? (
            <div className="dashboard-empty">
              <p>Loading your skills...</p>
            </div>
          ) : skillsError ? (
            <div className="dashboard-empty">
              <h3>Unable to load skills</h3>
              <p>{skillsError}</p>
              <button
                type="button"
                className="analyze-button"
                onClick={refreshSkills}
              >
                Try Again
              </button>
            </div>
          ) : !resumeFilename ? (
            <div className="dashboard-empty">
              <h3>No resume uploaded yet</h3>
              <p>Upload a resume to discover your detected skills.</p>
            </div>
          ) : (
            <>
              <div className="skill-section-heading">
                <div>
                  <p className="dashboard-label">YOUR SKILL PROFILE</p>
                  <h2>Detected skills</h2>
                </div>
                <span>
                  {skills.totalSkills}{' '}
                  {skills.totalSkills === 1 ? 'skill' : 'skills'}
                </span>
              </div>

              <div className="skill-gap-details">
                <section className="skill-gap-card">
                  <div className="skill-section-heading">
                    <div>
                      <p className="dashboard-label">TECHNICAL KNOWLEDGE</p>
                      <h2>Technical Skills</h2>
                    </div>
                    <span>{skills.technicalSkills.length} skills</span>
                  </div>
                  {renderSkillList(
                    skills.technicalSkills,
                    'No technical skills detected.'
                  )}
                </section>

                <section className="skill-gap-card">
                  <div className="skill-section-heading">
                    <div>
                      <p className="dashboard-label">PERSONAL STRENGTHS</p>
                      <h2>Soft Skills</h2>
                    </div>
                    <span>{skills.softSkills.length} skills</span>
                  </div>
                  {renderSkillList(
                    skills.softSkills,
                    'No soft skills detected.'
                  )}
                </section>
              </div>

              <div className="skill-refresh">
                <p>
                  Analysis is based on your latest uploaded resume.
                </p>
                <button
                  type="button"
                  className="analyze-button"
                  onClick={refreshSkills}
                >
                  Refresh Analysis
                </button>
              </div>
            </>
          )}
        </section>

      </main>
    </div>
  )
}

export default ResumeUpload
