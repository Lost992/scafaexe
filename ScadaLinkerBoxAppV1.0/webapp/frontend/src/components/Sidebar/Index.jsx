import { Link, useLocation } from "react-router-dom"
import { useState } from "react"
import LocalIcon from "../LocalIcon"

export default function Sidebar() {
    const location = useLocation()
    const [toggle, setToggle] = useState(false)
    const [isHovered, setIsHovered] = useState(false)
    const [activeMenu, setActiveMenu] = useState(null)

    const handleToggle = () => {
        const body = document.body
        if (toggle) {
            setToggle(false)
            body.classList.remove("yoo-sidebar-active")
        } else {
            setToggle(true)
            body.classList.add("yoo-sidebar-active")
        }
    }

    const toggleMenu = (menu) => {
        setActiveMenu(activeMenu === menu ? null : menu)
    }

    const isActive = (path) => {
        return location.pathname === path
    }

    return (
        <>
            <div
                className="yoo-sidebarheader-toggle"
                onClick={handleToggle}
                role="button"
                tabIndex={0}
                aria-label="Toggle Sidebar"
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        handleToggle()
                    }
                }}
            >
                <div className="yoo-button-bar1" />
                <div className="yoo-button-bar2" />
                <div className="yoo-button-bar3" />
            </div>
            <div
                className={`yoo-sidebarheader yoo-with-boxed-icon${isHovered ? " yoo-hover-active" : ""}`}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <div className="yoo-sidebarheader-in">
                    <div
                        className="yoo-sidebar-nav"
                        role="navigation"
                        aria-label="Main Navigation"
                    >
                        <ul
                            className="yoo-sidebar-nav-list yoo-mp0"
                            role="menubar"
                        >
                            <li className={isActive("/") ? "active" : ""}>
                                <Link to="/">
                                    <span className="yoo-sidebar-link-title">
                                        <span className="yoo-sidebar-link-icon yoo-indigo-bg">
                                            <LocalIcon icon="ion:cube-outline" width="20" height="20" />
                                        </span>
                                        <span className="yoo-sidebar-link-text">Dashboard</span>
                                    </span>
                                </Link>
                            </li>

                            {/* Status Menu */}
                            <li className={isActive("/status") ? "active" : ""}>
                                <Link to="/status">
                                    <span className="yoo-sidebar-link-title">
                                        <span className="yoo-sidebar-link-icon yoo-green-bg">
                                            <LocalIcon icon="ion:server-outline" width="20" height="20" />
                                        </span>
                                        <span className="yoo-sidebar-link-text">Status</span>
                                    </span>
                                </Link>
                            </li>

                            {/* Tags Menu */}
                            <li className={`yoo-sidebar-has-children ${activeMenu === "tags" ? "active" : ""}`}>
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault()
                                        toggleMenu("tags")
                                    }}
                                >
                                    <span className="yoo-sidebar-link-title">
                                        <span className="yoo-sidebar-link-icon yoo-pink-bg">
                                            <LocalIcon icon="ion:pricetags-outline" width="20" height="20" />
                                        </span>
                                        <span className="yoo-sidebar-link-text">Tags</span>
                                    </span>
                                    <span className="yoo-dropdown-arrow">
                                        <LocalIcon icon={activeMenu === "tags" ? "ion:chevron-down" : "ion:chevron-forward"} width="16" height="16" />
                                    </span>
                                </a>
                                <ul className={`yoo-sidebar-nav-dropdown ${activeMenu === "tags" ? "active" : ""}`}>
                                    <li className={isActive("/tags") ? "active" : ""}>
                                        <Link to="/tags">
                                            <span className="yoo-sidebar-link-title">
                                                <span className="yoo-sidebar-link-text">All Tags</span>
                                            </span>
                                        </Link>
                                    </li>
                                </ul>
                            </li>

                            {/* Users Menu */}
                            <li className={`yoo-sidebar-has-children ${activeMenu === "users" ? "active" : ""}`}>
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault()
                                        toggleMenu("users")
                                    }}
                                >
                                    <span className="yoo-sidebar-link-title">
                                        <span className="yoo-sidebar-link-icon yoo-light-blue-bg">
                                            <LocalIcon icon="ion:people-outline" width="20" height="20" />
                                        </span>
                                        <span className="yoo-sidebar-link-text">Users</span>
                                    </span>
                                    <span className="yoo-dropdown-arrow">
                                        <LocalIcon icon={activeMenu === "users" ? "ion:chevron-down" : "ion:chevron-forward"} width="16" height="16" />
                                    </span>
                                </a>
                                <ul className={`yoo-sidebar-nav-dropdown ${activeMenu === "users" ? "active" : ""}`}>
                                    <li className={isActive("/users") ? "active" : ""}>
                                        <Link to="/users">
                                            <span className="yoo-sidebar-link-title">
                                                <span className="yoo-sidebar-link-text">All Users</span>
                                            </span>
                                        </Link>
                                    </li>
                                    <li className={isActive("/users/create") ? "active" : ""}>
                                        <Link to="/users/create">
                                            <span className="yoo-sidebar-link-title">
                                                <span className="yoo-sidebar-link-text">Add New</span>
                                            </span>
                                        </Link>
                                    </li>
                                    <li className={isActive("/roles") ? "active" : ""}>
                                        <Link to="/roles">
                                            <span className="yoo-sidebar-link-title">
                                                <span className="yoo-sidebar-link-text">Role & Permission</span>
                                            </span>
                                        </Link>
                                    </li>
                                </ul>
                            </li>

                            {/* Settings Menu */}
                            <li className={`yoo-sidebar-has-children ${activeMenu === "settings" ? "active" : ""}`}>
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault()
                                        toggleMenu("settings")
                                    }}
                                >
                                    <span className="yoo-sidebar-link-title">
                                        <span className="yoo-sidebar-link-icon yoo-blue-bg">
                                            <LocalIcon icon="ion:cog-outline" width="20" height="20" />
                                        </span>
                                        <span className="yoo-sidebar-link-text">Settings</span>
                                    </span>
                                    <span className="yoo-dropdown-arrow">
                                        <LocalIcon icon={activeMenu === "settings" ? "ion:chevron-down" : "ion:chevron-forward"} width="16" height="16" />
                                    </span>
                                </a>
                                <ul className={`yoo-sidebar-nav-dropdown ${activeMenu === "settings" ? "active" : ""}`}>
                                    <li className={isActive("/settings") ? "active" : ""}>
                                        <Link to="/settings">
                                            <span className="yoo-sidebar-link-title">
                                                <span className="yoo-sidebar-link-text">Database Settings</span>
                                            </span>
                                        </Link>
                                    </li>
                                    <li className={isActive("/network") ? "active" : ""}>
                                        <Link to="/network">
                                            <span className="yoo-sidebar-link-title">
                                                <span className="yoo-sidebar-link-text">Network Configuration</span>
                                            </span>
                                        </Link>
                                    </li>
                                </ul>
                            </li>

                            {/* Notifications Menu */}
                            <li className={isActive("/notifications") ? "active" : ""}>
                                <Link to="/notifications">
                                    <span className="yoo-sidebar-link-title">
                                        <span className="yoo-sidebar-link-icon yoo-purple-bg">
                                            <LocalIcon icon="ion:notifications-outline" width="20" height="20" />
                                        </span>
                                        <span className="yoo-sidebar-link-text">Notifications</span>
                                    </span>
                                </Link>
                            </li>

                            {/* Diagnostics Menu */}
                            <li className={isActive("/diagnostics") ? "active" : ""}>
                                <Link to="/diagnostics">
                                    <span className="yoo-sidebar-link-title">
                                        <span className="yoo-sidebar-link-icon yoo-orange-bg">
                                            <LocalIcon icon="ion:bug-outline" width="20" height="20" />
                                        </span>
                                        <span className="yoo-sidebar-link-text">Diagnostics</span>
                                    </span>
                                </Link>
                            </li>

                            {/* Config Menu */}
                            <li className={isActive("/config") ? "active" : ""}>
                                <Link to="/config">
                                    <span className="yoo-sidebar-link-title">
                                        <span className="yoo-sidebar-link-icon yoo-teal-bg">
                                            <LocalIcon icon="ion:settings-outline" width="20" height="20" />
                                        </span>
                                        <span className="yoo-sidebar-link-text">Config</span>
                                    </span>
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    )
}

