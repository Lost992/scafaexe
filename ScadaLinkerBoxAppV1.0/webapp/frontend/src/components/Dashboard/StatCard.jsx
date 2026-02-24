import { Icon } from "@iconify/react"

/**
 * StatCard Component
 * Reusable statistics card for dashboard
 * 
 * @param {string} title - Card title
 * @param {number|string} value - Main value to display
 * @param {string} icon - Iconify icon name
 * @param {string} bgColor - Background color class
 * @param {string} shadowColor - Shadow color class
 * @param {string} subtitle - Optional subtitle
 * @param {string} trend - Optional trend indicator (+5, -2, etc.)
 */
export default function StatCard({ 
    title, 
    value, 
    icon, 
    bgColor = "yoo-blue-bg", 
    shadowColor = "yoo-blue-shadow",
    subtitle = null,
    trend = null
}) {
    return (
        <div className={`yoo-iconbox yoo-style1 yoo-color1 ${bgColor} ${shadowColor}`}>
            <div className="yoo-iconbox-in">
                <div className="yoo-iconbox-title">{title}</div>
                <div className="yoo-iconbox-number">
                    {value}
                    {trend && (
                        <small style={{ fontSize: '14px', marginLeft: '8px', opacity: 0.9 }}>
                            {trend}
                        </small>
                    )}
                </div>
                {subtitle && (
                    <div style={{ fontSize: '12px', marginTop: '4px', opacity: 0.85 }}>
                        {subtitle}
                    </div>
                )}
                <div className="yoo-iconbox-icon">
                    <Icon icon={icon} width="40" height="40" />
                </div>
            </div>
        </div>
    )
}

