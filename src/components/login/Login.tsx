import { useContext, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { isAxiosError } from 'axios'
import { FaArrowRight, FaBolt, FaComments, FaEnvelope, FaEye, FaEyeSlash, FaLock, FaUsers } from 'react-icons/fa'
import axiosInstance from '../Register/AxiosInstance'
import { toast } from 'react-toastify'
import { UserContext } from '../Context/UserContext.tsx'
import BrandLogo from '../UI/BrandLogo'

export default function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [submitMessage, setSubmitMessage] = useState('')
  const navigate = useNavigate()
  const userContext = useContext(UserContext)

  if (!userContext) {
    throw new Error('Login must be rendered inside UserContextProvider.')
  }

  const schema = z.object({
    email: z.string()
      .nonempty({ message: 'Email is required' })
      .email({ message: 'Enter a valid email address' }),
    password: z.string()
      .nonempty({ message: 'Password is required' }),
  })

  type LoginValues = z.infer<typeof schema>

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: zodResolver(schema),
  })

  const handleLogin = async (values: LoginValues) => {
    setSubmitMessage('')
    try {
      const { data } = await axiosInstance.post('/users/signin', values)
      const responseData = data?.data
      const token = responseData?.token

      if (typeof token !== 'string' || !token.trim()) {
        throw new Error('Sign-in response did not include a valid token.')
      }

      localStorage.setItem('userToken', token)
      userContext.setUserToken(token)
      const message = data?.message ?? 'Signed in successfully.'
      setSubmitMessage(message)
      toast.success(message)
      navigate('/')
    } catch (error) {
      const message = isAxiosError(error)
        ? error.response?.data?.message ?? error.message
        : error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.'
      setSubmitMessage(message)
      toast.error(message)
    }
  }

  return (
    <section className="auth-page flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="auth-card rp-fade-up grid w-full max-w-4xl overflow-hidden md:grid-cols-[1fr_1.15fr]">
        {/* Brand Panel */}
        <div
          className="relative hidden flex-col justify-between overflow-hidden p-9 text-white md:flex"
          style={{ background: 'var(--rp-cover-gradient)' }}
        >
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 size-64 rounded-full bg-indigo-400/20 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <BrandLogo className="size-10 ring-1 ring-white/25" />
            <span className="font-display text-xl font-extrabold tracking-tight">Orbit.</span>
          </div>

          <div className="relative my-10">
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight">
              Your community, in one clean feed.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-blue-100/90">
              Share moments, follow inspiring creators, and join real conversations — all in a fast, distraction-free space.
            </p>
            <ul className="mt-7 space-y-3.5 text-sm text-blue-50">
              <li className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-white/12 ring-1 ring-white/15">
                  <FaBolt aria-hidden="true" className="text-xs text-amber-300" />
                </span>
                Real-time likes, comments & alerts
              </li>
              <li className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-white/12 ring-1 ring-white/15">
                  <FaUsers aria-hidden="true" className="text-xs text-sky-300" />
                </span>
                Discover and follow new people
              </li>
              <li className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg bg-white/12 ring-1 ring-white/15">
                  <FaComments aria-hidden="true" className="text-xs text-emerald-300" />
                </span>
                Nested replies & saved posts
              </li>
            </ul>
          </div>

          <p className="relative text-xs text-blue-100/70">Welcome back to Orbit.</p>
        </div>

        {/* Form Panel */}
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <div className="mb-7">
            <span className="rp-badge-accent inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold">
              Welcome back
            </span>
            <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[var(--rp-text)] sm:text-3xl">
              Sign in to your account
            </h1>
            <p className="mt-2 text-sm text-[var(--rp-text-muted)]">
              Enter your email and password to continue to your feed.
            </p>
          </div>

          <form onSubmit={handleSubmit(handleLogin)} noValidate className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                Email address
              </span>
              <div className="relative">
                <FaEnvelope
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--rp-text-subtle)]"
                />
                <input
                  type="email"
                  {...register('email')}
                  name="email"
                  id="email"
                  placeholder="you@example.com"
                  className="rp-input h-12 pl-10 pr-4 text-sm"
                />
              </div>
              {errors.email && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">
                  {errors.email.message}
                </p>
              )}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                Password
              </span>
              <div className="relative">
                <FaLock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--rp-text-subtle)]"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  name="password"
                  id="password"
                  placeholder="Enter your password"
                  className="rp-input h-12 pl-10 pr-12 text-sm"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--rp-text-subtle)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
                >
                  {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                </button>
              </div>
              {errors.password && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">
                  {errors.password.message}
                </p>
              )}
            </label>

            {submitMessage && (
              <p
                role="status"
                className="rounded-xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)] px-3.5 py-2.5 text-center text-xs font-medium text-[var(--rp-text-muted)]"
              >
                {submitMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="rp-btn-primary mt-2 h-12 w-full text-sm"
            >
              {isSubmitting ? (
                <>
                  <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <FaArrowRight aria-hidden="true" className="text-xs" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--rp-text-muted)]">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-[var(--rp-accent-text)] hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
