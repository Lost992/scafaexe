import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import TextInput from '../../components/Inputs/TextInput'
import { usersAPI } from '../../api/api'
import toast from 'react-hot-toast'

export default function UserEdit() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    about: '',
    role: ''
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [loadingUser, setLoadingUser] = useState(true)
  const [roles] = useState([
    { name: 'admin', title: 'Admin' },
    { name: 'user', title: 'User' }
  ])

  useEffect(() => {
    loadUser()
  }, [id])

  const loadUser = async () => {
    try {
      setLoadingUser(true)
      const response = await usersAPI.getById(id)
      const user = response.data
      setFormData({
        name: user.name || '',
        email: user.email || '',
        password: '',
        about: user.about || '',
        role: user.role_name || user.role || ''
      })
    } catch (error) {
      toast.error('Failed to load user')
      navigate('/users')
    } finally {
      setLoadingUser(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)

    try {
      await usersAPI.update(id, formData)
      toast.success('User updated successfully')
      navigate('/users')
    } catch (error) {
      const errorData = error.response?.data
      setErrors(errorData?.errors || { general: errorData?.message || 'Failed to update user' })
      toast.error(errorData?.message || 'Failed to update user')
    } finally {
      setLoading(false)
    }
  }

  if (loadingUser) {
    return (
      <>
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="yoo-height-b30 yoo-height-lg-b30" />
      <div className="container-fluid">
        <div className="yoo-uikits-heading">
          <h2 className="yoo-uikits-title">Edit User</h2>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <form className="row" onSubmit={handleSubmit}>
          <div className="col-lg-8">
            <div className="yoo-card yoo-style1">
              <div className="yoo-card-heading">
                <div className="yoo-card-heading-left">
                  <h2 className="yoo-card-title">User Details</h2>
                </div>
              </div>
              <div className="yoo-card-body">
                <div className="yoo-padd-lr-20">
                  <div className="yoo-height-b20 yoo-height-lg-b20" />
                  
                  {errors.general && (
                    <div className="alert alert-danger">{errors.general}</div>
                  )}

                  <TextInput
                    title="Name *"
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    error={errors.name}
                    required
                  />

                  <TextInput
                    title="Email *"
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    error={errors.email}
                    required
                  />

                  <TextInput
                    title="Password (leave blank to keep current)"
                    type="password"
                    id="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    error={errors.password}
                  />

                  <TextInput
                    title="About *"
                    type="text"
                    id="about"
                    value={formData.about}
                    onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                    error={errors.about}
                    required
                  />

                  <div className="form-group form-group-md">
                    <label>Role *</label>
                    <select
                      className={`form-control ${errors.role ? 'is-invalid' : ''}`}
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      required
                    >
                      <option value="">Select Role</option>
                      {roles.map((role) => (
                        <option key={role.name} value={role.name}>
                          {role.title}
                        </option>
                      ))}
                    </select>
                    {errors.role && <div className="invalid-feedback">{errors.role}</div>}
                  </div>

                  <div>
                    <button type="submit" className="btn btn-success" disabled={loading}>
                      {loading ? 'Updating...' : 'Update'}
                    </button>
                  </div>
                  <div className="yoo-height-b20 yoo-height-lg-b20" />
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  )
}

