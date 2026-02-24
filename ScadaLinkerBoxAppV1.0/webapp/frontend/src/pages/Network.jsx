import { useState, useEffect } from 'react'
import { networkAPI } from '../api/api'
import TextInput from '../components/Inputs/TextInput'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import LocalIcon from '../components/LocalIcon'

export default function Network() {
  const [interfaces, setInterfaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingInterface, setEditingInterface] = useState(null)
  const [testResult, setTestResult] = useState(null)
  const [testingInterface, setTestingInterface] = useState(null)
  const [formData, setFormData] = useState({
    interface_name: '',
    purpose: 'OT',
    ip_address: '',
    subnet_mask: '',
    gateway: '',
    dns_servers: '',
    is_dhcp: false,
    description: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    loadInterfaces()
  }, [])

  const loadInterfaces = async () => {
    try {
      setLoading(true)
      const response = await networkAPI.getAllInterfaces()
      setInterfaces(response.data.interfaces || [])
    } catch (error) {
      console.error('Error loading interfaces:', error)
      toast.error('Failed to load network interfaces')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (iface = null) => {
    if (iface) {
      setEditingInterface(iface)
      setFormData({
        interface_name: iface.name || iface.interface_name || '',
        purpose: iface.purpose || 'OT',
        ip_address: iface.ip_address || iface.configured_ip || '',
        subnet_mask: iface.subnet_mask || iface.configured_subnet || '',
        gateway: iface.gateway || iface.configured_gateway || '',
        dns_servers: iface.dns_servers || '',
        is_dhcp: iface.is_dhcp || false,
        description: iface.description || '',
      })
    } else {
      setEditingInterface(null)
      setFormData({
        interface_name: '',
        purpose: 'OT',
        ip_address: '',
        subnet_mask: '',
        gateway: '',
        dns_servers: '',
        is_dhcp: false,
        description: '',
      })
    }
    setErrors({})
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingInterface(null)
    setErrors({})
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    // Validation
    if (!formData.interface_name) {
      setErrors({ interface_name: 'Interface name is required' })
      return
    }

    if (!formData.is_dhcp && (!formData.ip_address || !formData.subnet_mask)) {
      setErrors({ 
        ip_address: !formData.ip_address ? 'IP address is required for static configuration' : '',
        subnet_mask: !formData.subnet_mask ? 'Subnet mask is required for static configuration' : ''
      })
      return
    }

    try {
      if (editingInterface) {
        await networkAPI.updateInterface(editingInterface.name || editingInterface.interface_name, formData)
        toast.success('Network interface updated successfully')
      } else {
        await networkAPI.createInterface(formData)
        toast.success('Network interface configured successfully')
      }
      handleCloseModal()
      loadInterfaces()
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.detail || 
                          error.message || 
                          'Failed to save network interface'
      toast.error(errorMessage)
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors)
      }
    }
  }

  const handleDelete = async (interfaceName) => {
    if (!window.confirm(`Are you sure you want to delete configuration for ${interfaceName}?`)) return

    try {
      await networkAPI.deleteInterface(interfaceName)
      toast.success('Network interface configuration deleted')
      loadInterfaces()
    } catch (error) {
      toast.error('Failed to delete network interface')
    }
  }

  const handleTest = async (interfaceName) => {
    try {
      setTestingInterface(interfaceName)
      setTestResult(null)
      const response = await networkAPI.testInterface(interfaceName)
      setTestResult({
        success: response.data.success,
        message: response.data.message,
        target: response.data.target,
      })
    } catch (error) {
      setTestResult({
        success: false,
        message: error.response?.data?.message || 'Test failed',
      })
    } finally {
      setTestingInterface(null)
    }
  }

  const getStatusBadge = (status) => {
    const statusLower = (status || 'unknown').toLowerCase()
    if (statusLower === 'up') {
      return <span className="badge bg-success">Up</span>
    } else if (statusLower === 'down') {
      return <span className="badge bg-danger">Down</span>
    } else {
      return <span className="badge bg-secondary">Unknown</span>
    }
  }

  const getPurposeBadge = (purpose) => {
    if (purpose === 'OT') {
      return <span className="badge bg-warning text-dark">OT Network</span>
    } else if (purpose === 'IT') {
      return <span className="badge bg-info text-dark">IT Network</span>
    }
    return <span className="badge bg-secondary">{purpose}</span>
  }

  return (
    <>
      <div className="yoo-height-b30 yoo-height-lg-b30" />
      <div className="container-fluid">
        <div className="yoo-uikits-heading">
          <h2 className="yoo-uikits-title">Network Configuration</h2>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <div className="yoo-card yoo-style1">
          <div className="yoo-card-heading">
            <div className="yoo-card-heading-left">
              <h2 className="yoo-card-title">
                <span className="yoo-card-title-icon yoo-blue-bg">
                  <LocalIcon icon="ion:server-network-outline" width="16" height="16" />
                </span>
                Network Interfaces
              </h2>
            </div>
            <div className="yoo-card-heading-right">
              <button
                onClick={() => handleOpenModal()}
                className="btn btn-success btn-sm"
              >
                <span className="yoo-add">+</span> Configure Interface
              </button>
            </div>
          </div>
          <div className="yoo-card-body">
            <div className="yoo-padd-lr-20">
              <div className="yoo-height-b20 yoo-height-lg-b20" />

              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>Interface</th>
                        <th>Purpose</th>
                        <th>IP Address</th>
                        <th>Subnet Mask</th>
                        <th>Gateway</th>
                        <th>Status</th>
                        <th>DHCP</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {interfaces.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center py-5">
                            No network interfaces configured
                          </td>
                        </tr>
                      ) : (
                        interfaces.map((iface, index) => (
                          <tr key={iface.name || iface.interface_name || index}>
                            <td>
                              <strong>{iface.name || iface.interface_name}</strong>
                              {iface.description && (
                                <div className="text-muted small">{iface.description}</div>
                              )}
                            </td>
                            <td>{getPurposeBadge(iface.purpose)}</td>
                            <td>{iface.ip_address || iface.configured_ip || '-'}</td>
                            <td>{iface.subnet_mask || iface.configured_subnet || '-'}</td>
                            <td>{iface.gateway || iface.configured_gateway || '-'}</td>
                            <td>{getStatusBadge(iface.status)}</td>
                            <td>
                              {iface.is_dhcp ? (
                                <span className="badge bg-primary">DHCP</span>
                              ) : (
                                <span className="badge bg-secondary">Static</span>
                              )}
                            </td>
                            <td>
                              <div className="d-flex" style={{ gap: '5px' }}>
                                <button
                                  onClick={() => handleTest(iface.name || iface.interface_name)}
                                  className="badge badge-info"
                                  disabled={testingInterface === (iface.name || iface.interface_name)}
                                  title="Test Connectivity"
                                >
                                  {testingInterface === (iface.name || iface.interface_name) ? (
                                    <div className="spinner-border spinner-border-sm" role="status" />
                                  ) : (
                                    <Icon icon="ion:flash-outline" width="16" height="16" />
                                  )}
                                </button>
                                <button
                                  onClick={() => handleOpenModal(iface)}
                                  className="badge badge-primary"
                                  title="Edit"
                                >
                                  <Icon icon="ion:create-outline" width="16" height="16" />
                                </button>
                                <button
                                  onClick={() => handleDelete(iface.name || iface.interface_name)}
                                  className="badge badge-danger"
                                  title="Delete"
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
                </div>
              )}

              {testResult && (
                <div className={`alert alert-${testResult.success ? 'success' : 'danger'} mt-3`}>
                  <strong>{testResult.success ? 'Success' : 'Failed'}:</strong> {testResult.message}
                  {testResult.target && <div className="small">Target: {testResult.target}</div>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Modal */}
      {showModal && (
        <div className="modal show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingInterface ? 'Edit Network Interface' : 'Configure Network Interface'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleCloseModal}
                ></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <TextInput
                        title="Interface Name *"
                        type="text"
                        id="interface_name"
                        name="interface_name"
                        value={formData.interface_name}
                        onChange={handleChange}
                        error={errors.interface_name}
                        required
                        disabled={!!editingInterface}
                        placeholder="e.g., eth0, eth1"
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Purpose *</label>
                      <select
                        className={`form-select ${errors.purpose ? 'is-invalid' : ''}`}
                        name="purpose"
                        value={formData.purpose}
                        onChange={handleChange}
                        required
                      >
                        <option value="OT">OT Network (SCADA)</option>
                        <option value="IT">IT Network (Database)</option>
                      </select>
                      {errors.purpose && (
                        <div className="invalid-feedback">{errors.purpose}</div>
                      )}
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="is_dhcp"
                        name="is_dhcp"
                        checked={formData.is_dhcp}
                        onChange={handleChange}
                      />
                      <label className="form-check-label" htmlFor="is_dhcp">
                        Use DHCP (Automatic IP Configuration)
                      </label>
                    </div>
                  </div>

                  {!formData.is_dhcp && (
                    <>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <TextInput
                            title="IP Address *"
                            type="text"
                            id="ip_address"
                            name="ip_address"
                            value={formData.ip_address}
                            onChange={handleChange}
                            error={errors.ip_address}
                            required={!formData.is_dhcp}
                            placeholder="e.g., 192.168.1.100"
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <TextInput
                            title="Subnet Mask *"
                            type="text"
                            id="subnet_mask"
                            name="subnet_mask"
                            value={formData.subnet_mask}
                            onChange={handleChange}
                            error={errors.subnet_mask}
                            required={!formData.is_dhcp}
                            placeholder="e.g., 255.255.255.0"
                          />
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <TextInput
                            title="Gateway"
                            type="text"
                            id="gateway"
                            name="gateway"
                            value={formData.gateway}
                            onChange={handleChange}
                            error={errors.gateway}
                            placeholder="e.g., 192.168.1.1"
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <TextInput
                            title="DNS Servers"
                            type="text"
                            id="dns_servers"
                            name="dns_servers"
                            value={formData.dns_servers}
                            onChange={handleChange}
                            error={errors.dns_servers}
                            placeholder="e.g., 8.8.8.8, 8.8.4.4"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="mb-3">
                    <TextInput
                      title="Description"
                      type="text"
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      error={errors.description}
                      placeholder="Optional description"
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCloseModal}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingInterface ? 'Update' : 'Configure'} Interface
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
