import React, { useState, useRef, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Icon } from "@iconify/react"
import ProfileDropdown from "./ProfileDropdown"
import ThemeToggle from "./ThemeToggle"

export default function Header() {
    const [isLanguageActive, setLanguageActive] = useState(false)
    const outsideClickRef = useRef(null)

    const toggleLanguage = () => {
        setLanguageActive((prevState) => !prevState)
    }

    useEffect(() => {
        const handleOnClickOutside = (e) => {
            if (outsideClickRef.current && !outsideClickRef.current.contains(e.target)) {
                setLanguageActive(false)
            }
        }

        document.addEventListener("click", handleOnClickOutside, true)

        return () => {
            document.removeEventListener("click", handleOnClickOutside, true)
        }
    }, [])

    return (
        <header className="yoo-header yoo-style1 yoo-sticky-menu" ref={outsideClickRef}>
            <div className="yoo-main-header">
                <div className="yoo-main-header-in">
                    <div className="yoo-main-header-left">
                        <Link to="/" className="yoo-logo-link yoo-light-logo">
                            <span style={{ fontSize: '20px', fontWeight: 'bold' }}>SCADA LINKER</span>
                        </Link>
                    </div>
                    <div className="yoo-main-header-right">
                        <div className="yoo-nav-wrap yoo-fade-up"></div>
                        <ul className="yoo-ex-nav yoo-style1 yoo-flex yoo-mp0">
                            {/* Theme Toggle */}
                            <ThemeToggle />
                            {/* Profile Dropdown */}
                            <li>
                                <ProfileDropdown />
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </header>
    )
}

