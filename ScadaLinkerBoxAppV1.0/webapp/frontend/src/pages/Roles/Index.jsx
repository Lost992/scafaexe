import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { rolesAPI } from '../../api/api'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import moment from 'moment'

export default function RolesIndex() {
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRoles, setSelectedRoles] = useState([])
  const [selectAll, setSelectAll] = useState(false)

  useEffect(() => {
    loadRoles()
  }, [searchQuery])

  const loadRoles = async () => {
    try {
      setLoading(true)
      const response = await rolesAPI.getAll({ search: searchQuery })
      setRoles(response.data.data || response.data)
    } catch (error) {
      toast.error('Failed to load roles')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return

    try {
      await rolesAPI.delete(id)
      toast.success('Role deleted successfully')
      loadRoles()
    } catch (error) {
      toast.error('Failed to delete role')
    }
  }

  const handleBulkDelete = async () => {
    if (!selectedRoles.length) return
    if (!window.confirm(`Are you sure you want to delete ${selectedRoles.length} roles?`)) return

    try {
      await rolesAPI.bulkDelete(selectedRoles)
      toast.success('Roles deleted successfully')
      setSelectedRoles([])
      setSelectAll(false)
      loadRoles()
    } catch (error) {
      toast.error('Failed to delete roles')
    }
  }

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedRoles([])
    } else {
      setSelectedRoles(roles.map(r => r.id))
    }
    setSelectAll(!selectAll)
  }

  const toggleSelectRole = (id) => {
    if (selectedRoles.includes(id)) {
      setSelectedRoles(selectedRoles.filter(rid => rid !== id))
    } else {
      setSelectedRoles([...selectedRoles, id])
    }
  }

  return (
    <>
      <div className="yoo-height-b30 yoo-height-lg-b30" />
      <div className="container-fluid">
        <div className="yoo-uikits-heading">
          <h2 className="yoo-uikits-title">All Roles</h2>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <div className="yoo-card yoo-style1">
          <div className="yoo-card-heading">
            <div className="yoo-card-heading-left">
              <h2 className="yoo-card-title">
                <span className="yoo-card-title-icon yoo-green-bg">
                  <Icon icon="ion:shield-outline" width="16" height="16" />
                </span>
                Roles
              </h2>
            </div>
          </div>
          <div className="yoo-card-body">
            <div className="yoo-padd-lr-20">
              <div className="yoo-height-b20 yoo-height-lg-b20" />
              
              <div className="dataTables_heading">
                <div className="dataTables_heading_left">
                  {selectedRoles.length > 0 && (
                    <button
                      onClick={handleBulkDelete}
                      className="btn btn-danger btn-sm"
                    >
                      Delete Selected ({selectedRoles.length})
                    </button>
                  )}
                </div>
                <div className="dataTables_heading_right">
                  <div className="dataTables_filter">
                    <input
                      type="search"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button className="dataTables_filter_btn">
                      <Icon icon="ion:search" />
                    </button>
                  </div>
                  <Link to="/roles/create" className="btn btn-success btn-sm yoo-table-btn1">
                    <span className="yoo-add">+</span> Create New
                  </Link>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : (
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          checked={selectAll}
                          onChange={toggleSelectAll}
                        />
                      </th>
                      <th>Title</th>
                      <th>Description</th>
                      <th>Created At</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roles.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          No roles found
                        </td>
                      </tr>
                    ) : (
                      roles.map((role) => (
                        <tr key={role.id}>
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedRoles.includes(role.id)}
                              onChange={() => toggleSelectRole(role.id)}
                            />
                          </td>
                          <td>{role.title}</td>
                          <td>{role.description}</td>
                          <td>{moment(role.created_at).format('ll')}</td>
                          <td>
                            <div className="d-flex" style={{ gap: '5px' }}>
                              <Link
                                to={`/roles/${role.id}/edit`}
                                className="badge badge-primary"
                              >
                                <Icon icon="ion:create-outline" width="16" height="16" />
                              </Link>
                              <button
                                onClick={() => handleDelete(role.id)}
                                className="badge badge-danger"
                                disabled={role.name === 'admin' || role.name === 'user'}
                              >
                                <Icon icon="ion:trash-outline" width="16" height="16" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

