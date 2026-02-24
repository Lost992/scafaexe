import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import AuthLayout from '../components/Layout/AuthLayout'
import TextInput from '../components/Inputs/TextInput'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    about: '',
    agreed: false
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    if (formData.password !== formData.password_confirmation) {
      setErrors({ password_confirmation: 'Passwords do not match' })
      return
    }

    if (!formData.agreed) {
      setErrors({ agreed: 'You must accept the terms and conditions' })
      return
    }

    setLoading(true)

    const result = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      password_confirmation: formData.password_confirmation,
      about: formData.about
    })

    if (result.success) {
      toast.success('Registration successful!')
      navigate('/')
    } else {
      setErrors(result.errors || { general: result.error })
      toast.error(result.error || 'Registration failed')
    }

    setLoading(false)
  }

  return (
    <AuthLayout>
      <div className="cs_card_card_in">
        <h1 className="cs_fs_30 cs_medium cs_mb_30">Create your account</h1>

        {errors.general && (
          <div className="alert alert-danger" role="alert">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <TextInput
            title="Name *"
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
            required
          />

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
            title="About *"
            type="text"
            id="about"
            value={formData.about}
            onChange={(e) => setFormData({ ...formData, about: e.target.value })}
            error={errors.about}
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

          <TextInput
            title="Confirm Password *"
            type="password"
            id="password_confirmation"
            value={formData.password_confirmation}
            onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
            error={errors.password_confirmation}
            required
          />

          <div className="cs_mb_15">
            <div className="cs_custom_checkbox">
              <input
                className="cs_custom_checkbox_input"
                type="checkbox"
                id="agreed"
                checked={formData.agreed}
                onChange={(e) => setFormData({ ...formData, agreed: e.target.checked })}
              />
              <label htmlFor="agreed" className="cs_custom_checkbox_label">
                I accept the{' '}
                <Link to="/terms" className="cs_card_text_btn">
                  Terms and Conditions
                </Link>
              </label>
            </div>
            {errors.agreed && <span style={{ color: 'red' }}>{errors.agreed}</span>}
          </div>

          <div className="cs_mb_20">
            <button
              type="submit"
              disabled={loading}
              className="cs_btn cs_style_1 cs_type_2 cs_primary_bg cs_white_color cs_w_100_sm w-100"
            >
              {loading ? 'Registering...' : 'Register'}
              <span>
                <Icon icon="ion:arrow-forward" width="16" height="16" />
              </span>
            </button>
          </div>

          <p className="mb-0 cs_primary_color">
            Already have an account?{' '}
            <Link to="/login" className="cs_card_text_btn">
              Sign In Now
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  )
}

