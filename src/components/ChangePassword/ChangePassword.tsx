import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { isAxiosError } from 'axios'
import { FaEye, FaEyeSlash, FaKey, FaLock, FaShieldAlt } from 'react-icons/fa'
import axiosInstance from '../Register/AxiosInstance'
import { toast } from 'react-toastify'
import { useMutation } from '@tanstack/react-query'

type ChangePasswordValues = {
  password: string
  newPassword: string
}

export default function ChangePassword() {
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [submitMessage, setSubmitMessage] = useState('')

  const schema = z.object({
    password: z.string().nonempty({ message: 'Current password is required' }),
    newPassword: z.string()
      .nonempty({ message: 'New password is required' })
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, {
        message: 'Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character',
      }),
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangePasswordValues>({
    mode: 'onChange',
    defaultValues: {
      password: '',
      newPassword: '',
    },
    resolver: zodResolver(schema),
  })

  const { mutate, isPending } = useMutation({
    mutationFn: (values: ChangePasswordValues) => axiosInstance.patch('/users/change-password', values),
    onSuccess: (response) => {
      const message = response.data?.message ?? 'Password changed successfully.'
      setSubmitMessage(message)
      reset()
      toast.success(message)
    },
    onError: (error) => {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message ?? error.message
        : 'Password change failed. Please try again.'
      setSubmitMessage(message)
      toast.error(message)
    },
  })

  const handleChangePassword = (values: ChangePasswordValues) => {
    setSubmitMessage('')
    mutate(values)
  }

  return (
    <section className="auth-page flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="auth-card rp-fade-up w-full max-w-lg p-6 sm:p-10">
        <div className="mb-7 text-center">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-[var(--rp-accent-soft)] text-xl text-[var(--rp-accent-text)] ring-1 ring-[var(--rp-accent-border)]">
            <FaShieldAlt aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--rp-text)] sm:text-3xl">
            Change password
          </h1>
          <p className="mt-2 text-sm text-[var(--rp-text-muted)]">
            Keep your account secure by using a strong, unique password.
          </p>
        </div>

        <form onSubmit={handleSubmit(handleChangePassword)} noValidate className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
              Current password
            </span>
            <div className="relative">
              <FaLock aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--rp-text-subtle)]" />
              <input
                type={showCurrent ? 'text' : 'password'}
                {...register('password')}
                id="password"
                placeholder="Enter your current password"
                className="rp-input h-12 pl-10 pr-12 text-sm"
              />
              <button
                type="button"
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                aria-pressed={showCurrent}
                onClick={() => setShowCurrent((visible) => !visible)}
                className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--rp-text-subtle)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
              >
                {showCurrent ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
              </button>
            </div>
            {errors.password && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">
                {errors.password.message}
              </p>
            )}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--rp-text-muted)]">
              New password
            </span>
            <div className="relative">
              <FaKey aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[var(--rp-text-subtle)]" />
              <input
                type={showNew ? 'text' : 'password'}
                {...register('newPassword')}
                id="newPassword"
                placeholder="Enter your new password"
                className="rp-input h-12 pl-10 pr-12 text-sm"
              />
              <button
                type="button"
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                aria-pressed={showNew}
                onClick={() => setShowNew((visible) => !visible)}
                className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--rp-text-subtle)] transition hover:bg-[var(--rp-surface-hover)] hover:text-[var(--rp-text)]"
              >
                {showNew ? <FaEyeSlash aria-hidden="true" /> : <FaEye aria-hidden="true" />}
              </button>
            </div>
            {errors.newPassword && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rp-danger)]">
                {errors.newPassword.message}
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
            disabled={isPending}
            className="rp-btn-primary mt-2 h-12 w-full text-sm"
          >
            {isPending ? (
              <>
                <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                <span>Updating password...</span>
              </>
            ) : (
              'Update password'
            )}
          </button>
        </form>
      </div>
    </section>
  )
}
