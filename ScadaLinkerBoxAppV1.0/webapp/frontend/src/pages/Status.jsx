import { useState, useEffect } from 'react'
import { statusAPI } from '../api/api'
import LocalIcon from '../components/LocalIcon'
import toast from 'react-hot-toast'

export default function Status() {
    const [status, setStatus] = useState(null)
    const [loading, setLoading] = useState(true)
    const [autoRefresh, setAutoRefresh] = useState(true)

    const fetchStatus = async () => {
        try {
            const response = await statusAPI.get()
            setStatus(response.data)
        } catch (error) {
            console.error('Error fetching status:', error)
            toast.error('Failed to fetch SCADA LINKER status')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStatus()
        
        // Auto refresh every 5 seconds if enabled
        let interval = null
        if (autoRefresh) {
            interval = setInterval(() => {
                fetchStatus()
            }, 5000)
        }

        return () => {
            if (interval) clearInterval(interval)
        }
    }, [autoRefresh])

    const formatDateTime = (dateTimeStr) => {
        if (!dateTimeStr) return 'N/A'
        try {
            const date = new Date(dateTimeStr)
            return date.toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            })
        } catch (e) {
            return dateTimeStr
        }
    }

    const getStatusBadge = (isRunning) => {
        if (isRunning) {
            return (
                <span className="badge bg-success" style={{ fontSize: '14px', padding: '8px 16px' }}>
                    <LocalIcon icon="ion:checkmark-circle" width="16" height="16" style={{ marginRight: '5px' }} />
                    Running
                </span>
            )
        } else {
            return (
                <span className="badge bg-danger" style={{ fontSize: '14px', padding: '8px 16px' }}>
                    <LocalIcon icon="ion:close-circle" width="16" height="16" style={{ marginRight: '5px' }} />
                    Stopped
                </span>
            )
        }
    }

    if (loading) {
        return (
            <>
                <div className="yoo-height-b30 yoo-height-lg-b30" />
                <div className="container-fluid">
                    <div className="text-center" style={{ padding: '50px' }}>
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3">Loading status...</p>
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
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h2 className="yoo-uikits-title">
                                SCADA LINKER Status
                            </h2>
                            <p style={{ color: '#6C757D', marginTop: '8px' }}>
                                Monitor the status of SCADA LINKER tag reading service
                            </p>
                        </div>
                        <div className="d-flex gap-3 align-items-center">
                            <button
                                className="btn btn-outline-primary btn-sm me-2"
                                onClick={fetchStatus}
                                disabled={loading}
                            >
                                <LocalIcon icon="ion:refresh" width="16" height="16" style={{ marginRight: '5px' }} />
                                Refresh
                            </button>
                            <div className="form-check form-switch">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id="autoRefresh"
                                    checked={autoRefresh}
                                    onChange={(e) => setAutoRefresh(e.target.checked)}
                                />
                                <label className="form-check-label" htmlFor="autoRefresh">
                                    Auto Refresh
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="yoo-height-b30 yoo-height-lg-b30" />

            <div className="container-fluid">
                {/* Main Status Card */}
                <div className="yoo-card yoo-style1" style={{ marginBottom: '30px' }}>
                    <div className="yoo-card-heading">
                        <div className="yoo-card-heading-left">
                            <h2 className="yoo-card-title">
                                <span className="yoo-card-title-icon yoo-blue-bg">
                                    <LocalIcon icon="ion:server-outline" width="16" height="16" />
                                </span>
                                Service Status
                            </h2>
                        </div>
                    </div>
                    <div className="yoo-card-body">
                        <div className="yoo-padd-lr-20">
                            <div className="yoo-height-b20 yoo-height-lg-b20" />
                            <div className="row">
                                <div className="col-md-6">
                                    <div className="mb-4">
                                        <label className="form-label text-muted" style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600' }}>
                                            Current Status
                                        </label>
                                        <div className="mt-2">
                                            {getStatusBadge(status?.is_running)}
                                        </div>
                                    </div>
                                    {status?.pid && (
                                        <div className="mb-4">
                                            <label className="form-label text-muted" style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600' }}>
                                                Process ID
                                            </label>
                                            <div className="mt-2">
                                                <code style={{ fontSize: '16px', padding: '8px 12px', background: '#f8f9fa', borderRadius: '4px' }}>
                                                    {status.pid}
                                                </code>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="col-md-6">
                                    <div className="mb-4">
                                        <label className="form-label text-muted" style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600' }}>
                                            Last Updated
                                        </label>
                                        <div className="mt-2">
                                            <span style={{ fontSize: '14px' }}>
                                                {formatDateTime(status?.updated_at)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Timeline Card */}
                <div className="yoo-card yoo-style1" style={{ marginBottom: '30px' }}>
                    <div className="yoo-card-heading">
                        <div className="yoo-card-heading-left">
                            <h2 className="yoo-card-title">
                                <span className="yoo-card-title-icon yoo-green-bg">
                                    <LocalIcon icon="ion:time-outline" width="16" height="16" />
                                </span>
                                Timeline
                            </h2>
                        </div>
                    </div>
                    <div className="yoo-card-body">
                        <div className="yoo-padd-lr-20">
                            <div className="yoo-height-b20 yoo-height-lg-b20" />
                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <div className="d-flex align-items-start">
                                        <div className="me-3">
                                            <div className="bg-success rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                                <LocalIcon icon="ion:play" width="20" height="20" color="white" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="form-label text-muted" style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600', marginBottom: '4px' }}>
                                                Last Start Time
                                            </label>
                                            <div style={{ fontSize: '14px', fontWeight: '500' }}>
                                                {formatDateTime(status?.last_start_time)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <div className="d-flex align-items-start">
                                        <div className="me-3">
                                            <div className="bg-danger rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                                <LocalIcon icon="ion:stop" width="20" height="20" color="white" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="form-label text-muted" style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600', marginBottom: '4px' }}>
                                                Last Stop Time
                                            </label>
                                            <div style={{ fontSize: '14px', fontWeight: '500' }}>
                                                {formatDateTime(status?.last_stop_time)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <div className="d-flex align-items-start">
                                        <div className="me-3">
                                            <div className="bg-info rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                                <LocalIcon icon="ion:reader-outline" width="20" height="20" color="white" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="form-label text-muted" style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600', marginBottom: '4px' }}>
                                                Last Read Time
                                            </label>
                                            <div style={{ fontSize: '14px', fontWeight: '500' }}>
                                                {formatDateTime(status?.last_read_time)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <div className="d-flex align-items-start">
                                        <div className="me-3">
                                            <div className="bg-warning rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                                <LocalIcon icon="ion:stats-chart-outline" width="20" height="20" color="white" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="form-label text-muted" style={{ fontSize: '12px', textTransform: 'uppercase', fontWeight: '600', marginBottom: '4px' }}>
                                                Total Tags Read
                                            </label>
                                            <div style={{ fontSize: '20px', fontWeight: '600', color: '#007bff' }}>
                                                {status?.total_tags_read?.toLocaleString() || '0'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Error Card (if any) */}
                {status?.last_error && (
                    <div className="yoo-card yoo-style1">
                        <div className="yoo-card-heading">
                            <div className="yoo-card-heading-left">
                                <h2 className="yoo-card-title">
                                    <span className="yoo-card-title-icon yoo-red-bg">
                                        <LocalIcon icon="ion:warning-outline" width="16" height="16" />
                                    </span>
                                    Last Error
                                </h2>
                            </div>
                        </div>
                        <div className="yoo-card-body">
                            <div className="yoo-padd-lr-20">
                                <div className="yoo-height-b20 yoo-height-lg-b20" />
                                <div className="alert alert-danger" role="alert">
                                    <LocalIcon icon="ion:alert-circle" width="20" height="20" style={{ marginRight: '8px' }} />
                                    {status.last_error}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}

