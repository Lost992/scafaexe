import { useState, useEffect } from 'react'
import LocalIcon from '../components/LocalIcon'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import { statusAPI } from '../api/api'

export default function Diagnostics() {
  const [loading, setLoading] = useState(true)
  const [systemStatus, setSystemStatus] = useState(null)
  const [healthChecks, setHealthChecks] = useState([])

  useEffect(() => {
    loadDiagnostics()
  }, [])

  const loadDiagnostics = async () => {
    try {
      setLoading(true)
      const response = await statusAPI.get()
      setSystemStatus(response.data)
      
      // Mock health checks - will be replaced with actual API call
      setHealthChecks([
        { name: 'API Service', status: 'healthy', message: 'Running normally' },
        { name: 'Database Connection', status: 'healthy', message: 'Connected' },
        { name: 'Network Interfaces', status: 'warning', message: '2 interfaces configured' },
        { name: 'Data Collection', status: 'healthy', message: 'Active' },
      ])
    } catch (error) {
      console.error('Error loading diagnostics:', error)
      toast.error('Failed to load system diagnostics')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    if (status === 'healthy') {
      return <span className="badge bg-success">Healthy</span>
    } else if (status === 'warning') {
      return <span className="badge bg-warning text-dark">Warning</span>
    } else if (status === 'error') {
      return <span className="badge bg-danger">Error</span>
    }
    return <span className="badge bg-secondary">Unknown</span>
  }

  return (
    <>
      <div className="yoo-height-b30 yoo-height-lg-b30" />
      <div className="container-fluid">
        <div className="yoo-uikits-heading">
          <h2 className="yoo-uikits-title">System Diagnostics</h2>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <div className="row">
          <div className="col-md-6 mb-4">
            <div className="yoo-card yoo-style1">
              <div className="yoo-card-heading">
                <div className="yoo-card-heading-left">
                  <h2 className="yoo-card-title">
                    <span className="yoo-card-title-icon yoo-green-bg">
                      <LocalIcon icon="ion:heart-outline" width="16" height="16" />
                    </span>
                    System Health
                  </h2>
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
                    <div>
                      {healthChecks.map((check, index) => (
                        <div key={index} className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                          <div>
                            <strong>{check.name}</strong>
                            <div className="text-muted small">{check.message}</div>
                          </div>
                          {getStatusBadge(check.status)}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-6 mb-4">
            <div className="yoo-card yoo-style1">
              <div className="yoo-card-heading">
                <div className="yoo-card-heading-left">
                  <h2 className="yoo-card-title">
                    <span className="yoo-card-title-icon yoo-blue-bg">
                      <LocalIcon icon="ion:information-circle-outline" width="16" height="16" />
                    </span>
                    System Information
                  </h2>
                </div>
              </div>
              <div className="yoo-card-body">
                <div className="yoo-padd-lr-20">
                  <div className="yoo-height-b20 yoo-height-lg-b20" />
                  
                  {systemStatus && (
                    <div>
                      <div className="mb-3">
                        <strong>Service Status:</strong>
                        <div className="mt-1">
                          {systemStatus.is_running ? (
                            <span className="badge bg-success">Running</span>
                          ) : (
                            <span className="badge bg-danger">Stopped</span>
                          )}
                        </div>
                      </div>
                      {systemStatus.pid && (
                        <div className="mb-3">
                          <strong>Process ID:</strong> {systemStatus.pid}
                        </div>
                      )}
                      {systemStatus.last_read_time && (
                        <div className="mb-3">
                          <strong>Last Read:</strong> {systemStatus.last_read_time}
                        </div>
                      )}
                      {systemStatus.total_tags_read !== undefined && (
                        <div className="mb-3">
                          <strong>Total Tags Read:</strong> {systemStatus.total_tags_read}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="yoo-card yoo-style1">
          <div className="yoo-card-heading">
            <div className="yoo-card-heading-left">
              <h2 className="yoo-card-title">
                <span className="yoo-card-title-icon yoo-orange-bg">
                  <LocalIcon icon="ion:bug-outline" width="16" height="16" />
                </span>
                Diagnostic Tools
              </h2>
            </div>
          </div>
          <div className="yoo-card-body">
            <div className="yoo-padd-lr-20">
              <div className="yoo-height-b20 yoo-height-lg-b20" />
              
              <div className="alert alert-info">
                <Icon icon="ion:information-circle-outline" width="20" height="20" className="me-2" />
                <strong>Advanced Diagnostics:</strong> Additional diagnostic tools and detailed system information will be available here.
              </div>

              <div className="d-flex gap-2 mt-3">
                <button className="btn btn-primary" onClick={loadDiagnostics}>
                  <Icon icon="ion:refresh-outline" width="16" height="16" className="me-2" />
                  Refresh Diagnostics
                </button>
                <button className="btn btn-secondary" disabled>
                  <Icon icon="ion:download-outline" width="16" height="16" className="me-2" />
                  Export Diagnostics Report
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
