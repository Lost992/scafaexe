import { useTheme } from '../../contexts/ThemeContext'
import { Icon } from '@iconify/react'

export default function ThemeToggle() {
  const { theme, toggleTheme, isDark } = useTheme()

  return (
    <li>
      <div className="yoo-toggle-body yoo-profile-nav yoo-style1">
        <div
          className="yoo-toggle-btn yoo-ex-nav-btn yoo-message-btn"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleTheme()
          }}
          role="button"
          tabIndex={0}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              toggleTheme()
            }
          }}
        >
          {isDark ? (
            <Icon icon="ion:sunny-outline" width="20" height="20" style={{ color: '#ffa500' }} />
          ) : (
            <Icon icon="ion:moon-outline" width="20" height="20" />
          )}
        </div>
      </div>
    </li>
  )
}

