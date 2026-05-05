import { useFormContext } from 'react-hook-form'

import type { FormData, PersonalInfo } from './formTypes'

type PersonalField = {
  key: keyof PersonalInfo
  label: string
  placeholder: string
  type: 'text' | 'email' | 'tel'
}

const personalFields: PersonalField[] = [
  {
    key: 'fullName',
    label: 'Full name',
    placeholder: 'Jane Doe',
    type: 'text',
  },
  {
    key: 'email',
    label: 'Email address',
    placeholder: 'jane@example.com',
    type: 'email',
  },
  {
    key: 'phone',
    label: 'Phone number',
    placeholder: '+1 555 010 1212',
    type: 'tel',
  },
]

// The step receives UI state and actions from App rather than owning wizard state itself.
type PersonalInfoProps = {
  isBusy: boolean
  onNext: () => void
  validateUniqueEmail: (email: string) => true | string
}

export default function PersonalInfoStep({
  isBusy,
  onNext,
  validateUniqueEmail,
}: PersonalInfoProps) {
  // useFormContext reads the shared form instance provided higher up by FormProvider.
  const {
    register,
    formState: { errors },
  } = useFormContext<FormData>()

  return (
    <section className="form-card">
      <p className="step-indicator">Step 1 of 3</p>
      <h2>Personal Information</h2>
      <p className="section-copy">
        Tell us how to reach you. 
      </p>

      <div className="field-grid">
        {personalFields.map((field) => {
          // React Hook Form stores nested errors using the same path shape as the form data.
          const errorMessage = errors.personal?.[field.key]?.message

          return (
            <div className="field" key={field.key}>
              <label htmlFor={`personal-${field.key}`}>{field.label}</label>
              <input
                id={`personal-${field.key}`}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={errorMessage ? `personal-${field.key}-error` : undefined}
                className={errorMessage ? 'field-input field-input-error' : 'field-input'}
                type={field.type}
                placeholder={field.placeholder}
                // register wires this input into the form store and validation pipeline.
                {...register(`personal.${field.key}`, {
                  validate:
                    // The email field adds a custom validator on top of the shared Zod schema.
                    field.key === 'email'
                      ? (value) => validateUniqueEmail(value)
                      : undefined,
                })}
              />
              {errorMessage ? (
                <small className="field-error" id={`personal-${field.key}-error`}>
                  {errorMessage}
                </small>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="actions actions-end">
        {/* The parent controls when this step should be disabled while work is in progress. */}
        <button className="primary-button" onClick={onNext} disabled={isBusy} type="button">
          <span className="button-content">
            {isBusy ? <span className="button-spinner" aria-hidden="true" /> : null}
            {isBusy ? 'Checking...' : 'Continue'}
          </span>
        </button>
      </div>
    </section>
  )
}