import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { usersAPI } from '../../api/api'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import moment from 'moment'

export default function UsersIndex() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedUsers, setSelectedUsers] = useState([])
  const [selectAll, setSelectAll] = useState(false)

  useEffect(() => {
    loadUsers()
  }, [searchQuery])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const response = await usersAPI.getAll({ search: searchQuery })
      setUsers(response.data.data || response.data)
    } catch (error) {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return

    try {
      await usersAPI.delete(id)
      toast.success('User deleted successfully')
      loadUsers()
    } catch (error) {
      toast.error('Failed to delete user')
    }
  }

  const handleBulkDelete = async () => {
    if (!selectedUsers.length) return
    if (!window.confirm(`Are you sure you want to delete ${selectedUsers.length} users?`)) return

    try {
      await usersAPI.bulkDelete(selectedUsers)
      toast.success('Users deleted successfully')
      setSelectedUsers([])
      setSelectAll(false)
      loadUsers()
    } catch (error) {
      toast.error('Failed to delete users')
    }
  }

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedUsers([])
    } else {
      setSelectedUsers(users.map(u => u.id))
    }
    setSelectAll(!selectAll)
  }

  const toggleSelectUser = (id) => {
    if (selectedUsers.includes(id)) {
      setSelectedUsers(selectedUsers.filter(uid => uid !== id))
    } else {
      setSelectedUsers([...selectedUsers, id])
    }
  }

  return (
    <>
      <div className="yoo-height-b30 yoo-height-lg-b30" />
      <div className="container-fluid">
        <div className="yoo-uikits-heading">
          <h2 className="yoo-uikits-title">All Users</h2>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <div className="yoo-card yoo-style1">
          <div className="yoo-card-heading">
            <div className="yoo-card-heading-left">
              <h2 className="yoo-card-title">
                <span className="yoo-card-title-icon yoo-green-bg">
                  <Icon icon="ion:people-outline" width="16" height="16" />
                </span>
                Users
              </h2>
            </div>
          </div>
          <div className="yoo-card-body">
            <div className="yoo-padd-lr-20">
              <div className="yoo-height-b20 yoo-height-lg-b20" />
              
              <div className="dataTables_heading">
                <div className="dataTables_heading_left">
                  {selectedUsers.length > 0 && (
                    <button
                      onClick={handleBulkDelete}
                      className="btn btn-danger btn-sm"
                    >
                      Delete Selected ({selectedUsers.length})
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
                  <Link to="/users/create" className="btn btn-success btn-sm yoo-table-btn1">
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
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-5">
                          No users found
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user.id}>
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedUsers.includes(user.id)}
                              onChange={() => toggleSelectUser(user.id)}
                            />
                          </td>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td>{user.role_name || user.role || 'User'}</td>
                          <td>{moment(user.created_at).format('ll')}</td>
                          <td>
                            <div className="d-flex" style={{ gap: '5px' }}>
                              <Link
                                to={`/users/${user.id}/edit`}
                                className="badge badge-primary"
                              >
                                <Icon icon="ion:create-outline" width="16" height="16" />
                              </Link>
                              <button
                                onClick={() => handleDelete(user.id)}
                                className="badge badge-danger"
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

