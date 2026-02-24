import { useState, useEffect } from 'react'
import { Icon } from "@iconify/react"
import StatCard from "../components/Dashboard/StatCard"
import { statusAPI } from '../api/api'
import LocalIcon from '../components/LocalIcon'
import { Link } from 'react-router-dom'

export default function Dashboard() {
    const [status, setStatus] = useState(null)
    const [statusLoading, setStatusLoading] = useState(true)

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const response = await statusAPI.get()
                setStatus(response.data)
            } catch (error) {
                console.error('Error fetching status:', error)
            } finally {
                setStatusLoading(false)
            }
        }
        fetchStatus()
        
        // Refresh every 10 seconds
        const interval = setInterval(fetchStatus, 10000)
        return () => clearInterval(interval)
    }, [])

    // Format number with thousands separator
    const formatNumber = (num) => {
        if (!num) return '0'
        return new Intl.NumberFormat('en-US').format(num)
    }

    return (
        <>
            <div className="yoo-height-b30 yoo-height-lg-b30" />
            <div className="container-fluid">
                <div className="yoo-uikits-heading">
                    <h2 className="yoo-uikits-title">
                        SCADA LINKER Dashboard
                    </h2>
                    <p style={{ color: '#6C757D', marginTop: '8px' }}>
                        Real-time monitoring and management of OPC tags and database connections
                    </p>
                </div>
            </div>
            <div className="yoo-height-b30 yoo-height-lg-b30" />

            <div className="container-fluid">
                {/* Statistics Cards */}
                <div className="yoo-card yoo-style1" style={{ marginBottom: '30px' }}>
                    <div className="yoo-card-heading">
                        <div className="yoo-card-heading-left">
                            <h2 className="yoo-card-title">
                                <span className="yoo-card-title-icon yoo-blue-bg">
                                    <Icon icon="ion:stats-chart-outline" width="16" height="16" />
                                </span>
                                Statistics
                            </h2>
                        </div>
                    </div>
                    <div className="yoo-card-body">
                        <div className="yoo-padd-lr-20">
                            <div className="yoo-height-b20 yoo-height-lg-b20" />
                            <div className="row">
                                <div className="col-xl-3 col-sm-6">
                                    <StatCard
                                        title="TOTAL TAGS"
                                        value={formatNumber(0)}
                                        icon="ion:pricetags-outline"
                                        bgColor="yoo-blue-bg"
                                        shadowColor="yoo-blue-shadow"
                                        subtitle="Active OPC tags"
                                    />
                                    <div className="yoo-height-b20 yoo-height-lg-b20" />
                                </div>
                                <div className="col-xl-3 col-sm-6">
                                    <StatCard
                                        title="ACTIVE TAGS"
                                        value={formatNumber(0)}
                                        icon="ion:flash-outline"
                                        bgColor="yoo-green-bg"
                                        shadowColor="yoo-green-shadow"
                                        subtitle="Currently active"
                                    />
                                    <div className="yoo-height-b20 yoo-height-lg-b20" />
                                </div>
                                <div className="col-xl-3 col-sm-6">
                                    <StatCard
                                        title="DATABASE"
                                        value="Connected"
                                        icon="ion:server-outline"
                                        bgColor="yoo-purple-bg"
                                        shadowColor="yoo-purple-shadow"
                                        subtitle="MS SQL Server"
                                    />
                                    <div className="yoo-height-b20 yoo-height-lg-b20" />
                                </div>
                                <div className="col-xl-3 col-sm-6">
                                    <StatCard
                                        title="LAST UPDATE"
                                        value="--:--:--"
                                        icon="ion:time-outline"
                                        bgColor="yoo-orange-bg"
                                        shadowColor="yoo-orange-shadow"
                                        subtitle="Data collection"
                                    />
                                    <div className="yoo-height-b20 yoo-height-lg-b20" />
                                </div>
                            </div>
                            <div className="yoo-height-b15 yoo-height-lg-b15" />
                        </div>
                    </div>
                </div>

                {/* SCADA LINKER Status Card */}
                <div className="yoo-card yoo-style1" style={{ marginBottom: '30px' }}>
                    <div className="yoo-card-heading">
                        <div className="yoo-card-heading-left">
                            <h2 className="yoo-card-title">
                                <span className="yoo-card-title-icon yoo-green-bg">
                                    <LocalIcon icon="ion:server-outline" width="16" height="16" />
                                </span>
                                SCADA LINKER Status
                            </h2>
                        </div>
                        <div className="yoo-card-heading-right">
                            <Link to="/status" className="btn btn-sm btn-outline-primary">
                                View Details
                                <LocalIcon icon="ion:arrow-forward" width="14" height="14" style={{ marginLeft: '5px' }} />
                            </Link>
                        </div>
                    </div>
                    <div className="yoo-card-body">
                        <div className="yoo-padd-lr-20">
                            <div className="yoo-height-b20 yoo-height-lg-b20" />
                            {statusLoading ? (
                                <div className="text-center" style={{ padding: '20px' }}>
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="row">
                                    <div className="col-md-3">
                                        <div className="text-center">
                                            <div className="mb-2">
                                                {status?.is_running ? (
                                                    <span className="badge bg-success" style={{ fontSize: '16px', padding: '10px 20px' }}>
                                                        <LocalIcon icon="ion:checkmark-circle" width="20" height="20" style={{ marginRight: '8px' }} />
                                                        Running
                                                    </span>
                                                ) : (
                                                    <span className="badge bg-danger" style={{ fontSize: '16px', padding: '10px 20px' }}>
                                                        <LocalIcon icon="ion:close-circle" width="20" height="20" style={{ marginRight: '8px' }} />
                                                        Stopped
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-muted" style={{ fontSize: '12px' }}>
                                                Service Status
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-3">
                                        <div className="text-center">
                                            <div className="mb-2" style={{ fontSize: '24px', fontWeight: '600', color: '#007bff' }}>
                                                {status?.total_tags_read?.toLocaleString() || '0'}
                                            </div>
                                            <div className="text-muted" style={{ fontSize: '12px' }}>
                                                Total Tags Read
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-3">
                                        <div className="text-center">
                                            <div className="mb-2" style={{ fontSize: '14px', fontWeight: '500' }}>
                                                {status?.last_read_time ? new Date(status.last_read_time).toLocaleString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                }) : 'N/A'}
                                            </div>
                                            <div className="text-muted" style={{ fontSize: '12px' }}>
                                                Last Read Time
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-3">
                                        <div className="text-center">
                                            <div className="mb-2" style={{ fontSize: '14px', fontWeight: '500' }}>
                                                {status?.pid ? `PID: ${status.pid}` : 'N/A'}
                                            </div>
                                            <div className="text-muted" style={{ fontSize: '12px' }}>
                                                Process ID
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div className="yoo-height-b15 yoo-height-lg-b15" />
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

