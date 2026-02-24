import { useState, useEffect } from 'react'
import LocalIcon from '../components/LocalIcon'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'

export default function Notifications() {
  const [loading, setLoading] = useState(false)

  return (
    <>
      <div className="yoo-height-b30 yoo-height-lg-b30" />
      <div className="container-fluid">
        <div className="yoo-uikits-heading">
          <h2 className="yoo-uikits-title">Notification Rules</h2>
        </div>
        <div className="yoo-height-b20 yoo-height-lg-b20" />
        
        <div className="yoo-card yoo-style1">
          <div className="yoo-card-heading">
            <div className="yoo-card-heading-left">
              <h2 className="yoo-card-title">
                <span className="yoo-card-title-icon yoo-purple-bg">
                  <LocalIcon icon="ion:notifications-outline" width="16" height="16" />
                </span>
                Notification Management
              </h2>
            </div>
          </div>
          <div className="yoo-card-body">
            <div className="yoo-padd-lr-20">
              <div className="yoo-height-b20 yoo-height-lg-b20" />
              
              <div className="alert alert-info">
                <Icon icon="ion:information-circle-outline" width="20" height="20" className="me-2" />
                <strong>Coming Soon:</strong> Notification rules management will be available here.
                Configure email and LINE notifications, set up alert rules, and manage recipient groups.
              </div>

              <div className="text-center py-5">
                <Icon icon="ion:notifications-outline" width="64" height="64" className="text-muted mb-3" />
                <h4>Notification Rules</h4>
                <p className="text-muted">This feature is under development</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
