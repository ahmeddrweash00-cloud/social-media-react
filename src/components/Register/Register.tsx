import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { isAxiosError } from 'axios'
import {
  FaArrowRight,
  FaAt,
  FaCalendarAlt,
  FaCheck,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaUser,
} from 'react-icons/fa'
import axiosInstance from './AxiosInstance'
import { toast } from 'react-toastify'
import BrandLogo from '../UI/BrandLogo'

export default function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [submitMessage, setSubmitMessage] = useState('')
  const navigate = useNavigate()

  const schema = z.object({
    name: z.string()
      .nonempty({ message: 'Name is required' })
      .min(3, { message: 'Name must be at least 3 characters long' })
      .max(15, { message: 'Name must be at most 15 characters long' }),
    username: z.string()
      .nonempty({ message: 'Username is required' })
      .min(3, { message: 'Username must be at least 3 characters long' })
      .max(15, { message: 'Username must be at most 15 characters long' }),
    email: z.string()
      .nonempty({ message: 'Email is required' })
      .email({ message: 'Enter a valid email address' }),
    dateOfBirth: z.string()
      .nonempty({ message: 'Date of birth is required' })
      .regex(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'Date of birth must be in the format YYYY-MM-DD',
      })
      .refine((value) => {
        const [year, month, day] = value.split('-').map(Number)
        const userDate = new Date(year, month - 1, day)
        const isValidDate = userDate.getFullYear() === year
          && userDate.getMonth() === month - 1
          && userDate.getDate() === day
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        return isValidDate && userDate < today
      }, { message: 'Date of birth must be a valid date in the past' }),
    gender: z.enum(['', 'male', 'female']).refine((value) => value !== '', {
      message: 'Gender is required',
    }),
    password: z.string()
      .nonempty({ message: 'Password is required' })
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, {
        message: 'Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character',
      }),
    confirmPassword: z.string().nonempty({ message: 'Confirm password is required' }),
  }).refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

  type RegisterValues = z.infer<typeof schema>

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    mode: 'onChange',
    defaultValues: {
      name: '',
      username: '',
      email: '',
      dateOfBirth: '',
      gender: undefined,
      password: '',
      confirmPassword: '',
    },
    resolver: zodResolver(schema),
  })

  const passwordValue = watch('password')
  const confirmPasswordValue = watch('confirmPassword')
  const passwordRequirements = [
    { label: '8+ characters', met: passwordValue.length >= 8 },
    { label: 'Lowercase letter', met: /[a-z]/.test(passwordValue) },
    { label: 'Uppercase letter', met: /[A-Z]/.test(passwordValue) },
    { label: 'Number', met: /\d/.test(passwordValue) },
    { label: 'Special (@$!%*?&)', met: /[@$!%*?&]/.test(passwordValue) },
    { label: 'Allowed chars only', met: /^[A-Za-z\d@$!%*?&]*$/.test(passwordValue) },
  ]

  const handleRegister = async (values: RegisterValues) => {
    setSubmitMessage('')
    try {
      const { confirmPassword, ...accountData } = values
      const response = await axiosInstance.post('/users/signup', {
        ...accountData,
        rePassword: confirmPassword,
      })
      setSubmitMessage(response.data?.message ?? 'Account created successfully.')
      toast.success('Account created successfully!')
      navigate('/login')
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ?? error.message
        : 'An unexpected error occurred. Please try again.'
      setSubmitMessage(message)
      toast.error(message)
    }
  }

  return (
    <section className="auth-page flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="auth-card rp-fade-up w-full max-w-2xl p-6 sm:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex w-fit items-center gap-2.5">
            <BrandLogo className="size-8" />
            <span className="rp-badge-accent rounded-full px-3 py-1 text-xs font-semibold">
              Join Orbit
            </span>
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--rp-text)] sm:text-3xl">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-[var(--rp-text-muted)]">
            Fill in your details to start sharing on Orbit.
          </p>
        </div>

        <form onSubmit={handleSubmit(handleRegister)} noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                Name
              </span>
              <div className="relative">
                <FaUser aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--rp-text-subtle)]" />
                <input
                  type="text"
                  {...register('name')}
                  name="name"
                  id="name"
                  placeholder="Enter your name"
                  className="rp-input h-11 pl-10 pr-4 text-sm"
                />
              </div>
              {errors.name && <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">{errors.name.message}</p>}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                Username
              </span>
              <div className="relative">
                <FaAt aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--rp-text-subtle)]" />
                <input
                  type="text"
                  {...register('username')}
                  name="username"
                  id="username"
                  placeholder="Choose a username"
                  className="rp-input h-11 pl-10 pr-4 text-sm"
                />
              </div>
              {errors.username && <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">{errors.username.message}</p>}
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                Email address
              </span>
              <div className="relative">
                <FaEnvelope aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--rp-text-subtle)]" />
                <input
                  type="email"
                  {...register('email')}
                  name="email"
                  id="email"
                  placeholder="you@example.com"
                  className="rp-input h-11 pl-10 pr-4 text-sm"
                />
              </div>
              {errors.email && <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">{errors.email.message}</p>}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                Date of birth
              </span>
              <div className="relative">
                <FaCalendarAlt aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--rp-text-subtle)]" />
                <input
                  type="date"
                  {...register('dateOfBirth')}
                  name="dateOfBirth"
                  id="dateOfBirth"
                  className="rp-input h-11 pl-10 pr-3 text-sm"
                  aria-label="Date of birth"
                />
              </div>
              {errors.dateOfBirth && <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">{errors.dateOfBirth.message}</p>}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                Gender
              </span>
              <select
                {...register('gender')}
                name="gender"
                id="gender"
                className="rp-input h-11 px-3.5 text-sm"
              >
                <option value="" disabled>Select your gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
              {errors.gender && <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">{errors.gender.message}</p>}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                Password
              </span>
              <div className="relative">
                <FaLock aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--rp-text-subtle)]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  name="password"
                  id="password"
                  placeholder="Create a password"
                  className="rp-input h-11 pl-10 pr-11 text-sm"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-2.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--rp-text-subtle)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
                >
                  {showPassword ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
                </button>
              </div>
              {errors.password && !passwordValue && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">{errors.password.message}</p>
              )}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
                Confirm password
              </span>
              <div className="relative">
                <FaLock aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--rp-text-subtle)]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('confirmPassword')}
                  name="confirmPassword"
                  id="confirmPassword"
                  placeholder="Repeat password"
                  className="rp-input h-11 pl-10 pr-4 text-sm"
                />
              </div>
              {confirmPasswordValue ? (
                <p
                  role="status"
                  className={`mt-1.5 text-xs font-medium ${
                    passwordValue === confirmPasswordValue ? 'text-[var(--rp-success)]' : 'text-[var(--rp-danger)]'
                  }`}
                >
                  {passwordValue === confirmPasswordValue ? 'Passwords match.' : 'Passwords do not match.'}
                </p>
              ) : (
                errors.confirmPassword && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">
                    {errors.confirmPassword.message}
                  </p>
                )
              )}
            </label>
          </div>

          {passwordValue && (
            <ul
              aria-label="Password requirements"
              className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)] p-3.5 sm:grid-cols-3"
            >
              {passwordRequirements.map(({ label, met }) => (
                <li
                  key={label}
                  className={`flex items-center gap-1.5 text-xs font-medium ${
                    met ? 'text-[var(--rp-success)]' : 'text-[var(--rp-text-subtle)]'
                  }`}
                >
                  <span
                    className={`flex size-4 shrink-0 items-center justify-center rounded-full text-[9px] ${
                      met
                        ? 'bg-[var(--rp-success-soft)] text-[var(--rp-success)]'
                        : 'border border-[var(--rp-border-strong)]'
                    }`}
                  >
                    {met && <FaCheck aria-hidden="true" />}
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          )}

          {submitMessage && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-[var(--rp-border)] bg-[var(--rp-surface-2)] px-3.5 py-2.5 text-center text-xs font-medium text-[var(--rp-text-muted)]"
            >
              {submitMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="rp-btn-primary mt-6 h-12 w-full text-sm"
          >
            {isSubmitting ? (
              <>
                <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create account</span>
                <FaArrowRight aria-hidden="true" className="text-xs" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--rp-text-muted)]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--rp-accent-text)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  )
}
