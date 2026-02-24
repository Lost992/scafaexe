import { useState, useEffect, Fragment } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import TextInput from '../../components/Inputs/TextInput'
import { rolesAPI, permissionsAPI } from '../../api/api'
import toast from 'react-hot-toast'

export default function RoleEdit() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    permissions: []
  })
  const [permissions, setPermissions] = useState({})
  const [role, setRole] = useState(null)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    try {
      setLoadingData(true)
      const [roleResponse, permissionsResponse] = await Promise.all([
        rolesAPI.getById(id),
        permissionsAPI.getAll()
      ])
      
      const roleData = roleResponse.data
      const permissionsData = permissionsResponse.data
      
      setRole(roleData)
      setPermissions(permissionsData.crud_permissions || {})
      
      // Load role permissions
      const rolePermissionsResponse = await permissionsAPI.getByRole(id)
      const permissionIds = rolePermissionsResponse.data.map(p => p.id.toString())
      
      setFormData({
        title: roleData.title || '',
        description: roleData.description || '',
        permissions: permissionIds
      })
    } catch (error) {
      toast.error('Failed to load role data')
      navigate('/roles')
    } finally {
      setLoadingData(false)
    }
  }

  const toggleSelectAll = (item) => {
    const actionIds = Object.values(item.actions).map((action) => action.id.toString())
    const areSelected = actionIds.every((id) => formData.permissions.includes(id))

    if (areSelected) {
      setFormData({
        ...formData,
        permissions: formData.permissions.filter((id) => !actionIds.includes(id))
      })
    } else {
      const newPermissions = [...formData.permissions]
      actionIds.forEach((id) => {
        if (!newPermissions.includes(id)) {
          newPermissions.push(id)
        }
      })
      setFormData({ ...formData, permissions: newPermissions })
    }
  }

  const handleCheckboxChange = (actionId) => {
    const id = actionId.toString()
    const index = formData.permissions.indexOf(id)
    
    if (index === -1) {
      setFormData({
        ...formData,
        permissions: [...formData.permissions, id]
      })
    } else {
      setFormData({
        ...formData,
        permissions: formData.permissions.filter((pid) => pid !== id)
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)

    try {
      await rolesAPI.update(id, formData)
      toast.success('Role updated successfully')
      navigate('/roles')
    } catch (error) {
      const errorData = error.response?.data
      setErrors(errorData?.errors || { general: errorData?.message || 'Failed to update role' })
      toast.error(errorData?.message || 'Failed to update role')
    } finally {
      setLoading(false)
    }
  }

  if (loadingData) {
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

  const permissionArray = Object.values(permissions)
  const isReadOnly = role?.name === 'admin' || role?.name === 'user'

  return (
    <>
      <div className="yoo-height-b30 yoo-height-lg-b30" />
      <div className="container-fluid">
        <div className="yoo-uikits-heading">
          <h2 className="yoo-uikits-title">Edit Role</h2>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <form className="row" onSubmit={handleSubmit}>
          <div className="col-lg-8">
            <div className="yoo-card yoo-style1">
              <div className="yoo-card-heading">
                <div className="yoo-card-heading-left">
                  <h2 className="yoo-card-title">Role Details</h2>
                </div>
              </div>
              <div className="yoo-card-body">
                <div className="yoo-padd-lr-20">
                  <div className="yoo-height-b20 yoo-height-lg-b20" />
                  
                  {errors.general && (
                    <div className="alert alert-danger">{errors.general}</div>
                  )}

                  <TextInput
                    title="Role Title *"
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    error={errors.title}
                    required
                    readOnly={isReadOnly}
                  />

                  <TextInput
                    title="Description *"
                    type="text"
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    error={errors.description}
                    required
                    readOnly={isReadOnly}
                  />

                  <div className="pb-2">
                    <strong>Permissions</strong>
                  </div>

                  {permissionArray.map((item, index) => (
                    <Fragment key={`g-${index}`}>
                      <div className="yoo-card-heading">
                        <div className="yoo-card-heading-left" style={{ display: 'flex', gap: '15px' }}>
                          <div
                            className={`yoo-check-mark-all ${
                              Object.values(item.actions).every((action) =>
                                formData.permissions.includes(action.id.toString())
                              )
                                ? 'active'
                                : ''
                            }`}
                            onClick={() => !isReadOnly && toggleSelectAll(item)}
                            style={{ cursor: isReadOnly ? 'not-allowed' : 'pointer' }}
                          >
                            <span className="yoo-first" />
                            <span className="yoo-last" />
                          </div>
                          <h2 className="yoo-card-title">{item.title}</h2>
                        </div>
                      </div>
                      <div className="permission-group">
                        <div className="yoo-padd-lr-20">
                          <div className="yoo-height-b20 yoo-height-lg-b20" />
                          {Object.entries(item.actions).map(([key, action]) => (
                            <div key={key} className="custom-control custom-checkbox form-check-inline">
                              <input
                                className="custom-control-input"
                                type="checkbox"
                                id={`inlineCheckbox-${action.id}`}
                                value={action.id}
                                checked={formData.permissions.includes(action.id.toString())}
                                onChange={() => !isReadOnly && handleCheckboxChange(action.id)}
                                disabled={isReadOnly}
                              />
                              <label
                                className="custom-control-label text-capitalize"
                                htmlFor={`inlineCheckbox-${action.id}`}
                              >
                                <span className="custom-control-shadow" /> {key}
                              </label>
                            </div>
                          ))}
                          <div className="yoo-height-b20 yoo-height-lg-b20" />
                        </div>
                      </div>
                    </Fragment>
                  ))}

                  <div className="mt-3">
                    <button type="submit" className="btn btn-success" disabled={loading || isReadOnly}>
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

