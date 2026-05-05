import type { FormData } from './formTypes'

export type SubmittedApplication = FormData & {
  submittedAt: string
}

const STORAGE_KEY = 'submitted-applications'

// This type guard filters unknown JSON values into the shape the app expects.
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

// Email comparisons should ignore case and accidental surrounding whitespace.
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

// Read and validate persisted submissions from localStorage.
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

// Duplicate detection works off normalized email values from local storage.
export function hasStoredEmail(email: string): boolean {
  const normalizedEmail = normalizeEmail(email)

  return getStoredApplications().some(
    (application) =>
      normalizeEmail(application.personal.email) === normalizedEmail,
  )
}

// Successful submissions are appended locally so the mock app can remember them between refreshes.
export function saveSubmittedApplication(data: FormData): SubmittedApplication {
  const nextApplication: SubmittedApplication = {
    ...data,
    submittedAt: new Date().toISOString(),
  }

  const applications = [...getStoredApplications(), nextApplication]
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))

  return nextApplication
}