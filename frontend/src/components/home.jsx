import React, { useContext, useState, useEffect } from 'react'
import { UserContext } from '../context/user.context'
import axios from '../config/axios'
import { useNavigate } from 'react-router-dom'

const Home = () => {
  const { user } = useContext(UserContext)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [projectName, setProjectName] = useState("")
  const [projects, setProjects] = useState([])
  const navigate = useNavigate()

 // file: frontend/src/components/Home.jsx

function createProject(e) {
  e.preventDefault()
  axios.post('/project/create', { name: projectName })
    .then((res) => {
      setIsModalOpen(false)
      setProjectName("")
      // BEFORE:
      // setProjects(prev => [...prev, res.data.project])

      // AFTER:
      setProjects(prev => [...prev, res.data])
    })
    .catch((error) => {
      console.log("Create project error:", error)
    })
}

  useEffect(() => {
    axios.get("/project/all")
      .then(res => {
        setProjects(res.data.projects || [])
      })
      .catch(err => {
        console.error("Error fetching projects:", err)
      })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-white to-cyan-200">
      <main className='p-6'>
        <div className="projects flex flex-wrap gap-4">
          <button
            onClick={() => setIsModalOpen(true)}
            className="project bg-cyan-500 hover:bg-cyan-600 text-white p-4 border border-cyan-700 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            New Project
            <i className="ri-link ml-2"></i>
          </button>

          {Array.isArray(projects) && projects.map((project) => (
            project && project.name && (
              <div
                onClick={() => navigate('/project', { state: { project } })}
                key={project._id}
                className='project cursor-pointer bg-gray-100 hover:bg-gray-200 text-black p-4 border border-gray-300 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105'
              >
                <h1 className="text-lg font-semibold">{project.name}</h1>
                <div className='flex gap-2 text-sm text-gray-600'>
                  <p><i className='ri-user-line'></i><small> collaborators</small></p>
                  {Array.isArray(project.users) ? project.users.length : 0}
                </div>
              </div>
            )
          ))}
        </div>

        {isModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity duration-300 z-50">
            <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md animate-fadeIn">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">Create New Project</h2>
              <form onSubmit={createProject}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700">Project Name</label>
                  <input
                    onChange={(e) => setProjectName(e.target.value)}
                    value={projectName}
                    type="text"
                    className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                    required
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-all duration-200"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default Home
