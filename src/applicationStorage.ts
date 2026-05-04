import type { FormData } from './formTypes'

export type SubmittedApplication = FormData & {
  submittedAt: string
}

const STORAGE_KEY = 'submitted-applications'

function isStoredApplication(value: unknown): value is SubmittedApplication {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<SubmittedApplication>

  return Boolean(
    candidate.submittedAt &&
      candidate.personal &&
      typeof candidate.personal.fullName === 'string' &&
      typeof candidate.personal.email === 'string' &&
      typeof candidate.personal.phone === 'string' &&
      Array.isArray(candidate.experience),
  )
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function getStoredApplications(): SubmittedApplication[] {
  if (typeof window === 'undefined') {
    return []
  }

  const rawValue = window.localStorage.getItem(STORAGE_KEY)
  if (!rawValue) {
    return []
  }

  try {
    const parsed = JSON.parse(rawValue)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isStoredApplication)
  } catch {
    return []
  }
}

export function hasStoredEmail(email: string): boolean {
  const normalizedEmail = normalizeEmail(email)

  return getStoredApplications().some(
    (application) =>
      normalizeEmail(application.personal.email) === normalizedEmail,
  )
}

export function saveSubmittedApplication(data: FormData): SubmittedApplication {
  const nextApplication: SubmittedApplication = {
    ...data,
    submittedAt: new Date().toISOString(),
  }

  const applications = [...getStoredApplications(), nextApplication]
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))

  return nextApplication
}