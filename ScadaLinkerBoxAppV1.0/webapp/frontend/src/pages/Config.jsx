import { useState, useEffect } from 'react'
import LocalIcon from '../components/LocalIcon'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'

export default function Config() {
  const [loading, setLoading] = useState(false)

  const handleExport = () => {
    toast.info('Export configuration feature coming soon')
  }

  const handleImport = () => {
    toast.info('Import configuration feature coming soon')
  }

  return (
    <>
      <div className="yoo-height-b30 yoo-height-lg-b30" />
      <div className="container-fluid">
        <div className="yoo-uikits-heading">
          <h2 className="yoo-uikits-title">Configuration Management</h2>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <div className="row">
          <div className="col-md-6 mb-4">
            <div className="yoo-card yoo-style1">
              <div className="yoo-card-heading">
                <div className="yoo-card-heading-left">
                  <h2 className="yoo-card-title">
                    <span className="yoo-card-title-icon yoo-green-bg">
                      <LocalIcon icon="ion:download-outline" width="16" height="16" />
                    </span>
                    Export Configuration
                  </h2>
                </div>
              </div>
              <div className="yoo-card-body">
                <div className="yoo-padd-lr-20">
                  <div className="yoo-height-b20 yoo-height-lg-b20" />
                  
                  <p className="text-muted">
                    Export all system configuration including:
                  </p>
                  <ul className="text-muted">
                    <li>Tag configurations</li>
                    <li>Network settings</li>
                    <li>Database connection settings</li>
                    <li>User and role configurations</li>
                    <li>Notification rules</li>
                  </ul>

                  <button 
                    className="btn btn-success w-100 mt-3"
                    onClick={handleExport}
                    style={{ minHeight: '44px' }}
                  >
                    <Icon icon="ion:download-outline" width="16" height="16" className="me-2" />
                    Export Configuration
                  </button>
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
                      <LocalIcon icon="ion:cloud-upload-outline" width="16" height="16" />
                    </span>
                    Import Configuration
                  </h2>
                </div>
              </div>
              <div className="yoo-card-body">
                <div className="yoo-padd-lr-20">
                  <div className="yoo-height-b20 yoo-height-lg-b20" />
                  
                  <div className="alert alert-warning">
                    <Icon icon="ion:warning-outline" width="20" height="20" className="me-2" />
                    <strong>Warning:</strong> Importing configuration will overwrite existing settings.
                    Make sure to backup your current configuration first.
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Select Configuration File</label>
                    <input 
                      type="file" 
                      className="form-control" 
                      accept=".json,.yaml,.yml"
                      disabled
                      style={{ cursor: 'not-allowed' }}
                    />
                    <small className="form-text text-muted">
                      Supported formats: JSON, YAML
                    </small>
                  </div>

                  <button 
                    className="btn btn-primary w-100"
                    onClick={handleImport}
                    style={{ minHeight: '44px' }}
                  >
                    <Icon icon="ion:cloud-upload-outline" width="16" height="16" className="me-2" />
                    Import Configuration
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="yoo-card yoo-style1">
          <div className="yoo-card-heading">
            <div className="yoo-card-heading-left">
              <h2 className="yoo-card-title">
                <span className="yoo-card-title-icon yoo-purple-bg">
                  <LocalIcon icon="ion:settings-outline" width="16" height="16" />
                </span>
                Configuration Backup
              </h2>
            </div>
          </div>
          <div className="yoo-card-body">
            <div className="yoo-padd-lr-20">
              <div className="yoo-height-b20 yoo-height-lg-b20" />
              
              <div className="alert alert-info">
                <Icon icon="ion:information-circle-outline" width="20" height="20" className="me-2" />
                <strong>Automatic Backups:</strong> System configuration is automatically backed up daily.
                Manual backups can be created using the export function above.
              </div>

              <div className="d-flex gap-2 flex-wrap">
                <button className="btn btn-secondary" disabled style={{ cursor: 'not-allowed' }}>
                  <Icon icon="ion:time-outline" width="16" height="16" className="me-2" />
                  View Backup History
                </button>
                <button className="btn btn-secondary" disabled style={{ cursor: 'not-allowed' }}>
                  <Icon icon="ion:restore-outline" width="16" height="16" className="me-2" />
                  Restore from Backup
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
