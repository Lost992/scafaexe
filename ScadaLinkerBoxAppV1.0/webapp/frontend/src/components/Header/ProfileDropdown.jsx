import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Icon } from "@iconify/react"
import { useAuth } from "../../contexts/AuthContext"

export default function ProfileDropdown() {
    const { user, logout } = useAuth()
    const [isCollapse, setIsCollapse] = useState(false)
    const navigate = useNavigate()
    const outsideClickDetectorRef = useRef(null)

    const handleDropdown = () => {
        setIsCollapse(!isCollapse)
    }

    const hideOnClickOutside = (e) => {
        if (outsideClickDetectorRef.current && !outsideClickDetectorRef.current.contains(e.target)) {
            setIsCollapse(false)
        }
    }

    const handleLogout = (e) => {
        e.preventDefault()
        logout()
    }

    useEffect(() => {
        document.addEventListener("click", hideOnClickOutside, true)
        return () => {
            document.removeEventListener("click", hideOnClickOutside, true)
        }
    }, [])

    return (
        <div className={`yoo-toggle-body yoo-profile-nav yoo-style1 ${isCollapse && "active"}`} onClick={() => handleDropdown()}>
            <div className="yoo-toggle-btn yoo-profile-nav-btn">
                <div className="yoo-profile-nav-text">
                    <span>Welcome,</span>
                    <h4>{user?.name || 'Admin'}</h4>
                </div>
                <div className="yoo-profile-nav-img">
                    <Icon icon="ion:person-circle" width="40" height="40" />
                </div>
            </div>
            <ul className={`yoo-dropdown yoo-style1 ${isCollapse && "active"}`} ref={outsideClickDetectorRef}>
                <li>
                    <Link to="/settings">
                        <Icon
                            icon="ion:settings-outline"
                            width="20"
                            height="20"
                            style={{ marginRight: "6px" }}
                        />
                        Settings
                    </Link>
                </li>
                <li className="yoo-dropdown-cta">
                    <a href="#" onClick={handleLogout}>
                        Sign Out
                    </a>
                </li>
            </ul>
        </div>
    )
}

