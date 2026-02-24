import { Link } from 'react-router-dom'

export default function AuthLayout({ children }) {
  return (
    <div className="cs_auth_card">
      <div className="cs_card_left">
        <div className="cs_card_card_out">
          <Link to="/" className="cs_login_logo">
            SCADA LINKER
          </Link>
          {children}
        </div>
      </div>
      <div 
        className="cs_card_right cs_bg_filed" 
        style={{ 
          backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }} 
      />
    </div>
  )
}

