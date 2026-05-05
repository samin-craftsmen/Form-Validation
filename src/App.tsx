import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form'
import './App.css'
import PersonalInfoStep from './PersonalInfoStep'
import ExperienceStep from './ExperienceStep'
import ReviewSubmitStep from './ReviewSubmitStep'
import {
  hasStoredEmail,
  saveSubmittedApplication,
} from './applicationStorage'
import {
  createExperienceItem,
  initialPersonalInfo,
  type FormData,
} from './formTypes'
import { submitApplicationRequest } from './mockServer'
import { applicationSchema } from './validation'
import type { FieldErrors } from 'react-hook-form'

type Step = 'home' | 'personal' | 'experience' | 'review'
type Toast = {
  message: string
  tone: 'success' | 'error'
}

// React Hook Form uses this object to seed the entire form with initial values.
const initialForm: FormData = {
  personal: initialPersonalInfo,
  experience: [createExperienceItem()],
}

export default function App() {
  // This local React state controls which step is visible.
  const [step, setStep] = useState<Step>('home')
  // This tracks the async submit request, separate from form validation state.
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)
  const [submitError, setSubmitError] = useState('')
  // useForm creates one shared form store for all steps in the wizard.
  const methods = useForm<FormData>({
    defaultValues: initialForm,
    mode: 'onBlur',
    reValidateMode: 'onChange',
    resolver: zodResolver(applicationSchema),
  })
  const {
    getValues,
    handleSubmit,
    reset,
    setError,
    trigger,
    formState: { isValidating },
  } = methods

  // Reset returns the form to its original values when the user starts over.
  function resetApplication() {
    reset({
      personal: initialPersonalInfo,
      experience: [createExperienceItem()],
    })
    setIsSubmitting(false)
    setSubmitError('')
  }

  // This custom validator supplements the Zod schema with an app-level duplicate check.
  function validateUniqueEmail(email: string): true | string {
    if (!email.trim()) {
      return true
    }

    return hasStoredEmail(email)
      ? 'An application with this email already exists.'
      : true
  }

  // Skipping the experience step keeps the current form data and jumps to review.
  function skipExperience() {
    setSubmitError('')
    setStep('review')
  }

  // trigger validates only the personal section before moving to the next screen.
  async function goToExperienceStep() {
    setSubmitError('')
    const isValid = await trigger('personal', { shouldFocus: true })

    if (!isValid) {
      return
    }

    setStep('experience')
  }

  // This does the same targeted validation for the experience array.
  async function goToReviewStep() {
    setSubmitError('')
    const isValid = await trigger('experience', { shouldFocus: true })

    if (!isValid) {
      return
    }

    setStep('review')
  }

  // If final submit validation fails, route the user back to the first failing step.
  function handleInvalidSubmission(errors: FieldErrors<FormData>) {
    setSubmitError('')

    if (errors.personal) {
      setStep('personal')
      return
    }

    if (errors.experience) {
      setStep('experience')
    }
  }

  // handleSubmit passes the fully validated form values into this async submit flow.
  async function submitApplication(values: FormData) {
    setSubmitError('')

    // Re-check uniqueness at submit time in case storage changed after initial validation.
    if (hasStoredEmail(values.personal.email)) {
      setError('personal.email', {
        message: 'An application with this email already exists.',
      })
      setSubmitError('Use a different email address to submit this application.')
      setStep('personal')
      return
    }

    setIsSubmitting(true)

    try {
      // The mock server simulates a real network request.
      await submitApplicationRequest(values)
      // Persist successful applications locally so later submissions can detect duplicates.
      saveSubmittedApplication(values)
      console.log('Submitting application:', values)
      resetApplication()
      setToast({
        message: 'Application submitted successfully.',
        tone: 'success',
      })
      setStep('home')
    } catch {
      setSubmitError('')
      setToast({
        message: 'Submission failed. Please try again later.',
        tone: 'error',
      })
      setStep('home')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (step === 'home') {
    return (
      <main className="page-shell home-screen">
        {toast ? (
          <div
            aria-live={toast.tone === 'error' ? 'assertive' : 'polite'}
            className={
              toast.tone === 'error'
                ? 'toast-notification toast-notification-error'
                : 'toast-notification'
            }
            role={toast.tone === 'error' ? 'alert' : 'status'}
          >
            {toast.message}
          </div>
        ) : null}
        <div className="hero-copy">
          <p className="eyebrow">Careers</p>
          <p className="hero-text">
            Start with your personal information, add one or more experience
            entries, then review everything before you submit.
          </p>
          <button
            className="primary-button"
            onClick={() => {
              setToast(null)
              resetApplication()
              setStep('personal')
            }}
            type="button"
          >
            Apply Now
          </button>
        </div>
      </main>
    )
  }

  if (step === 'personal') {
    return (
      <main className="page-shell">
        {/* FormProvider exposes the same form instance to nested step components. */}
        <FormProvider {...methods}>
          <PersonalInfoStep
            // Children treat validation and submission as one shared "busy" UI state.
            isBusy={isValidating || isSubmitting}
            onNext={goToExperienceStep}
            validateUniqueEmail={validateUniqueEmail}
          />
        </FormProvider>
      </main>
    )
  }

  if (step === 'experience') {
    return (
      <main className="page-shell">
        <FormProvider {...methods}>
          <ExperienceStep
            onBack={() => setStep('personal')}
            onSkip={skipExperience}
            isBusy={isValidating || isSubmitting}
            onNext={goToReviewStep}
          />
        </FormProvider>
      </main>
    )
  }

  // getValues reads the current form snapshot so the review screen can show a summary.
  const reviewData = getValues()

  return (
    <main className="page-shell">
      <FormProvider {...methods}>
        <ReviewSubmitStep
          data={reviewData}
          onBack={() => setStep('experience')}
          isBusy={isValidating || isSubmitting}
          onSubmit={handleSubmit(submitApplication, handleInvalidSubmission)}
          submitError={submitError}
        />
      </FormProvider>
    </main>
  )
}