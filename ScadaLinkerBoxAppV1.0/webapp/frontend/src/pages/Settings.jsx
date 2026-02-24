import React, { useState, useEffect } from 'react'
import { settingsAPI } from '../api/api'
import TextInput from '../components/Inputs/TextInput'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'

function Settings() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [showTestModal, setShowTestModal] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [formData, setFormData] = useState({
    server_address: '',
    port: '1433',
    database_name: '',
    username: '',
    password: '',
    sql_version: 'SQL Server 2019',
    custom_driver: '',
  })
  const [availableDrivers, setAvailableDrivers] = useState([])
  const [sqlVersions, setSqlVersions] = useState([])
  const [loadingDrivers, setLoadingDrivers] = useState(false)

  useEffect(() => {
    loadSettings()
    loadDrivers()
  }, [])

  const loadDrivers = async () => {
    try {
      setLoadingDrivers(true)
      const response = await settingsAPI.getDrivers()
      setAvailableDrivers(response.data.available_drivers || [])
      setSqlVersions(response.data.sql_versions || [])
    } catch (err) {
      console.error('Failed to load drivers:', err)
    } finally {
      setLoadingDrivers(false)
    }
  }

  const loadSettings = async () => {
    try {
      setLoading(true)
      const response = await settingsAPI.get()
      const data = response.data
      // If password is masked, keep existing password or use empty
      if (data.password === '***') {
        data.password = formData.password || ''
      }
      setFormData(prev => ({ ...prev, ...data }))
      setError(null)
    } catch (err) {
      if (err.response?.status === 404) {
        // No settings found, use defaults
        setError(null)
      } else {
        setError(err.response?.data?.detail || 'Failed to load settings')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      await settingsAPI.save(formData)
      toast.success('Settings saved successfully!')
      setSuccess('Settings saved successfully!')
      setError(null)
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.response?.data?.message || 'Failed to save settings'
      toast.error(errorMsg)
      setError(errorMsg)
      setSuccess(null)
    }
  }

  const handleTest = async () => {
    try {
      setTestResult(null)
      setShowTestModal(true)
      const response = await settingsAPI.test(formData)
      setTestResult({
        success: response.data.success,
        message: response.data.message || response.data.error,
        driver_used: response.data.driver_used,
        server_version: response.data.server_version
      })
      if (response.data.success) {
        toast.success(response.data.message)
      } else {
        toast.error(response.data.message)
      }
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.response?.data?.message || 'Connection test failed'
      setTestResult({
        success: false,
        message: errorMsg,
        driver_used: null
      })
      toast.error(errorMsg)
    }
  }

  if (loading) {
    return (
      <>
        <div className="text-center py-5">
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
          <h2 className="yoo-uikits-title">Database Connection Settings</h2>
          <p style={{ color: '#6C757D', marginTop: '8px' }}>
            Configure SQL Server connection for writing tags logs
          </p>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <div className="yoo-card yoo-style1">
          <div className="yoo-card-heading">
            <div className="yoo-card-heading-left">
              <h2 className="yoo-card-title">
                <span className="yoo-card-title-icon yoo-blue-bg">
                  <Icon icon="ion:server-outline" width="16" height="16" />
                </span>
                SQL Server Connection
              </h2>
            </div>
          </div>
          <div className="yoo-card-body">
            <div className="yoo-padd-lr-20">
              <div className="yoo-height-b20 yoo-height-lg-b20" />
              
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}
              {success && (
                <div className="alert alert-success" role="alert">
                  {success}
                </div>
              )}

              <form onSubmit={handleSave}>
                <div className="row">
                  <div className="col-lg-6">
                    <TextInput
                      title="Server Address *"
                      type="text"
                      id="server_address"
                      value={formData.server_address}
                      onChange={(e) => setFormData({ ...formData, server_address: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-lg-6">
                    <TextInput
                      title="Port *"
                      type="text"
                      id="port"
                      value={formData.port}
                      onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-lg-6">
                    <TextInput
                      title="Database Name *"
                      type="text"
                      id="database_name"
                      value={formData.database_name}
                      onChange={(e) => setFormData({ ...formData, database_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-lg-6">
                    <div className="form-group form-group-md">
                      <label>SQL Server Version *</label>
                      <select
                        className="form-control"
                        value={formData.sql_version}
                        onChange={(e) => setFormData({ ...formData, sql_version: e.target.value })}
                        required
                      >
                        {sqlVersions.length > 0 ? (
                          sqlVersions.map(version => (
                            <option key={version} value={version}>{version}</option>
                          ))
                        ) : (
                          <>
                            <option value="SQL Server 2008">SQL Server 2008</option>
                            <option value="SQL Server 2008 R2">SQL Server 2008 R2</option>
                            <option value="SQL Server 2012">SQL Server 2012</option>
                            <option value="SQL Server 2014">SQL Server 2014</option>
                            <option value="SQL Server 2016">SQL Server 2016</option>
                            <option value="SQL Server 2017">SQL Server 2017</option>
                            <option value="SQL Server 2019">SQL Server 2019</option>
                            <option value="SQL Server 2022">SQL Server 2022</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-lg-6">
                    <TextInput
                      title="Username *"
                      type="text"
                      id="username"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-lg-6">
                    <TextInput
                      title="Password *"
                      type="password"
                      id="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-lg-12">
                    <div className="form-group form-group-md">
                      <label>Custom ODBC Driver (Optional)</label>
                      <select
                        className="form-control"
                        value={formData.custom_driver}
                        onChange={(e) => setFormData({ ...formData, custom_driver: e.target.value })}
                      >
                        <option value="">Auto-detect (Recommended)</option>
                        {availableDrivers.map(driver => (
                          <option key={driver} value={driver}>{driver}</option>
                        ))}
                      </select>
                      {loadingDrivers && (
                        <small className="text-muted">Loading available drivers...</small>
                      )}
                      {!loadingDrivers && availableDrivers.length === 0 && (
                        <small className="text-warning">No ODBC drivers found. Will try pymssql as fallback.</small>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <button type="submit" className="btn btn-success">
                    <Icon icon="ion:save-outline" width="16" height="16" style={{ marginRight: '5px' }} />
                    Save Settings
                  </button>
                  <button type="button" className="btn btn-primary ml-2" onClick={handleTest}>
                    <Icon icon="ion:checkmark-circle-outline" width="16" height="16" style={{ marginRight: '5px' }} />
                    Test Connection
                  </button>
                </div>
                <div className="yoo-height-b20 yoo-height-lg-b20" />
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Test Result Modal */}
      {showTestModal && (
        <div className="modal show" style={{ display: 'block' }} onClick={() => setShowTestModal(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Connection Test Result</h5>
                <button type="button" className="btn-close" onClick={() => setShowTestModal(false)}></button>
              </div>
              <div className="modal-body">
                {testResult ? (
                  <div className={`alert ${testResult.success ? 'alert-success' : 'alert-danger'}`}>
                    <Icon 
                      icon={testResult.success ? 'ion:checkmark-circle' : 'ion:close-circle'} 
                      width="20" 
                      height="20" 
                      style={{ marginRight: '8px' }} 
                    />
                    <strong>{testResult.success ? 'Success!' : 'Failed!'}</strong>
                    <p className="mb-0 mt-2">{testResult.message}</p>
                    {testResult.driver_used && (
                      <p className="mb-0 mt-2">
                        <small>Driver used: <strong>{testResult.driver_used}</strong></small>
                      </p>
                    )}
                    {testResult.server_version && (
                      <p className="mb-0 mt-2">
                        <small>Server Version: {testResult.server_version.substring(0, 100)}...</small>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="spinner-border" role="status">
                      <span className="visually-hidden">Testing connection...</span>
                    </div>
                    <p className="mt-2">Testing connection...</p>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTestModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Settings

