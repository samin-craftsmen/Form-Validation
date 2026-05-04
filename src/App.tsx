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

const initialForm: FormData = {
  personal: initialPersonalInfo,
  experience: [createExperienceItem()],
}

export default function App() {
  const [step, setStep] = useState<Step>('home')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)
  const [submitError, setSubmitError] = useState('')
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

  function resetApplication() {
    reset({
      personal: initialPersonalInfo,
      experience: [createExperienceItem()],
    })
    setIsSubmitting(false)
    setSubmitError('')
  }

  function validateUniqueEmail(email: string): true | string {
    if (!email.trim()) {
      return true
    }

    return hasStoredEmail(email)
      ? 'An application with this email already exists.'
      : true
  }

  function skipExperience() {
    setSubmitError('')
    setStep('review')
  }

  async function goToExperienceStep() {
    setSubmitError('')
    const isValid = await trigger('personal', { shouldFocus: true })

    if (!isValid) {
      return
    }

    setStep('experience')
  }

  async function goToReviewStep() {
    setSubmitError('')
    const isValid = await trigger('experience', { shouldFocus: true })

    if (!isValid) {
      return
    }

    setStep('review')
  }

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

  async function submitApplication(values: FormData) {
    setSubmitError('')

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
      await submitApplicationRequest(values)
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
        <FormProvider {...methods}>
          <PersonalInfoStep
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