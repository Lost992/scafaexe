import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import AuthLayout from '../components/Layout/AuthLayout'
import TextInput from '../components/Inputs/TextInput'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)

    const result = await login(formData.email, formData.password, formData.remember)

    if (result.success) {
      toast.success('Login successful!')
      navigate('/')
    } else {
      setErrors({ general: result.error })
      toast.error(result.error || 'Login failed')
    }

    setLoading(false)
  }

  return (
    <AuthLayout>
      <div className="cs_card_card_in">
        <h1 className="cs_fs_30 cs_medium cs_mb_30">Login with your account</h1>
        
        {errors.general && (
          <div className="alert alert-danger" role="alert">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <TextInput
            title="Email *"
            type="email"
            id="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={errors.email}
            required
          />

          <TextInput
            title="Password *"
            type="password"
            id="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            error={errors.password}
            required
          />

          <div className="cs_card_row_1 cs_mb_15">
            <div>
              <div className="cs_custom_checkbox">
                <input
                  className="cs_custom_checkbox_input"
                  type="checkbox"
                  id="remember"
                  checked={formData.remember}
                  onChange={(e) => setFormData({ ...formData, remember: e.target.checked })}
                />
                <label htmlFor="remember" className="cs_custom_checkbox_label">
                  Remember me
                </label>
              </div>
            </div>
          </div>

          <div className="cs_mb_20">
            <button
              type="submit"
              disabled={loading}
              className="cs_btn cs_style_1 cs_type_2 cs_primary_bg cs_white_color cs_w_100_sm w-100"
            >
              {loading ? 'Logging in...' : 'Login'}
              <span>
                <Icon icon="ion:arrow-forward" width="16" height="16" />
              </span>
            </button>
          </div>

          <p className="mb-0 cs_primary_color">
            Don't have an account?{' '}
            <Link to="/register" className="cs_card_text_btn">
              Sign Up Now
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  )
}

