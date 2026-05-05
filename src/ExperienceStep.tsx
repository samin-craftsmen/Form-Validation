import { useFieldArray, useFormContext } from 'react-hook-form'

import { createExperienceItem, type ExperienceItem, type FormData } from './formTypes'

type ExperienceField = {
  key: keyof Pick<
    ExperienceItem,
    'years' | 'currentCompany' | 'startDate' | 'endDate' | 'skills' | 'summary'
  >
  label: string
  placeholder: string
  type: 'text' | 'number' | 'textarea' | 'date'
  required?: boolean
}

const experienceFields: ExperienceField[] = [
  {
    key: 'years',
    label: 'Years of experience',
    placeholder: '5',
    type: 'number',
    required: true,
  },
  {
    key: 'currentCompany',
    label: 'Current company',
    placeholder: 'Acme Inc.',
    type: 'text',
    required: true,
  },
  {
    key: 'startDate',
    label: 'Start date',
    placeholder: '',
    type: 'date',
    required: true,
  },
  {
    key: 'endDate',
    label: 'End date',
    placeholder: '',
    type: 'date',
    required: true,
  },
  {
    key: 'skills',
    label: 'Key skills',
    placeholder: 'React, TypeScript, accessibility',
    type: 'textarea',
    required: true,
  },
  {
    key: 'summary',
    label: 'Impact summary',
    placeholder: 'Briefly describe your role and outcomes.',
    type: 'textarea',
  },
]

// This step receives navigation callbacks and one derived busy flag from App.
type ExperienceProps = {
  onBack: () => void
  onSkip: () => void
  isBusy: boolean
  onNext: () => void
}

export default function ExperienceStep({
  onBack,
  onSkip,
  isBusy,
  onNext,
}: ExperienceProps) {
  // control is required by useFieldArray, while register/errors handle the individual inputs.
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<FormData>()
  // useFieldArray manages a repeatable list inside the form without separate React state.
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'experience',
    // RHF adds this synthetic key so React list rendering stays stable.
    keyName: 'fieldId',
  })

  return (
    <section className="form-card">
      <p className="step-indicator">Step 2 of 3</p>
      <div className="section-header">
        <div>
          <h2>Experience</h2>
          <p className="section-copy">
            This step uses an array field. Add as many experience blocks as you
            need and each block is rendered from the same field definition array.
          </p>
        </div>
        <button
          className="secondary-button"
          // append inserts a brand-new experience object into the array.
          onClick={() => append(createExperienceItem())}
          type="button"
        >
          Add Experience
        </button>
      </div>

      <div className="stacked-list">
        {fields.length === 0 ? (
          <article className="experience-card" key="no-experience">
            <h3>No job experience added</h3>
            <p className="section-copy">
              You chose to skip this step. If needed, you can still add a job
              entry before reviewing the application.
            </p>
          </article>
        ) : null}
        {fields.map((item, index) => (
          // fields is the RHF-managed array snapshot used to render each repeated block.
          <article className="experience-card" key={item.fieldId}>
            <div className="experience-card-header">
              <h3>Experience {index + 1}</h3>
              <button
                className="text-button"
                // remove deletes a single item by index and shifts the remaining items.
                onClick={() => remove(index)}
                type="button"
              >
                Remove
              </button>
            </div>

            <div className="field-grid">
              {experienceFields.map((field) => {
                // Nested array errors mirror the same experience[index].field structure.
                const errorMessage = errors.experience?.[index]?.[field.key]?.message

                return (
                  <div className="field" key={`${item.id}-${field.key}`}>
                    <label htmlFor={`experience-${item.id}-${field.key}`}>
                      {field.label}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        id={`experience-${item.id}-${field.key}`}
                        aria-invalid={Boolean(errorMessage)}
                        aria-describedby={
                          errorMessage
                            ? `experience-${item.id}-${field.key}-error`
                            : undefined
                        }
                        className={errorMessage ? 'field-input field-input-error' : 'field-input'}
                        rows={4}
                        placeholder={field.placeholder}
                        // register binds each repeated textarea to experience[index].fieldName.
                        {...register(`experience.${index}.${field.key}`)}
                      />
                    ) : (
                      <input
                        id={`experience-${item.id}-${field.key}`}
                        aria-invalid={Boolean(errorMessage)}
                        aria-describedby={
                          errorMessage
                            ? `experience-${item.id}-${field.key}-error`
                            : undefined
                        }
                        className={errorMessage ? 'field-input field-input-error' : 'field-input'}
                        type={field.type}
                        placeholder={field.placeholder}
                        // register does the same for repeated input elements.
                        {...register(`experience.${index}.${field.key}`)}
                      />
                    )}
                    {errorMessage ? (
                      <small
                        className="field-error"
                        id={`experience-${item.id}-${field.key}-error`}
                      >
                        {errorMessage}
                      </small>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </article>
        ))}
      </div>

      <div className="actions">
        <button className="secondary-button" onClick={onBack} type="button">
          Back
        </button>
        <button
          className="secondary-button"
          onClick={() => {
            // replace([]) clears the array in the form store when the user skips the step.
            replace([])
            onSkip()
          }}
          type="button"
        >
          Skip Experience
        </button>
        <button className="primary-button" onClick={onNext} disabled={isBusy} type="button">
          <span className="button-content">
            {isBusy ? <span className="button-spinner" aria-hidden="true" /> : null}
            {isBusy ? 'Checking...' : 'Review Application'}
          </span>
        </button>
      </div>
    </section>
  )
}