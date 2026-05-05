import type { FormData } from './formTypes'

type ReviewProps = {
  data: FormData
  onBack: () => void
  isBusy: boolean
  onSubmit: () => void
  submitError?: string
}

export default function ReviewSubmitStep({
  data,
  onBack,
  isBusy,
  onSubmit,
  submitError,
}: ReviewProps) {
  return (
    <section className="form-card review-card">
      <p className="step-indicator">Step 3 of 3</p>
      <h2>Review & Submit</h2>
      <p className="section-copy">
        Check the final summary before sending your application.
      </p>
      {submitError ? <p className="field-error">{submitError}</p> : null}

      <div className="review-grid">
        <div className="review-panel">
          <h3>Personal Information</h3>
          <p>
            <strong>Name:</strong> {data.personal.fullName}
          </p>
          <p>
            <strong>Email:</strong> {data.personal.email}
          </p>
          <p>
            <strong>Phone:</strong> {data.personal.phone}
          </p>
        </div>

        <div className="review-panel">
          <h3>Experience</h3>
          <div className="stacked-list compact-list">
            {/* An empty array means the user explicitly skipped the experience step. */}
            {data.experience.length === 0 ? (
              <article className="review-experience">
                <h4>No job experience</h4>
                <p>The applicant skipped the experience step.</p>
              </article>
            ) : null}
            {/* The review screen renders the current form snapshot rather than separate local state. */}
            {data.experience.map((item, index) => (
              <article className="review-experience" key={item.id}>
                <h4>Experience {index + 1}</h4>
                <p>
                  <strong>Years:</strong> {item.years}
                </p>
                <p>
                  <strong>Company:</strong> {item.currentCompany}
                </p>
                <p>
                  <strong>Start Date:</strong> {item.startDate}
                </p>
                <p>
                  <strong>End Date:</strong> {item.endDate}
                </p>
                <p>
                  <strong>Skills:</strong> {item.skills}
                </p>
                {item.summary.trim() ? (
                  <p>
                    <strong>Summary:</strong> {item.summary}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="actions">
        <button className="secondary-button" onClick={onBack} type="button">
          Back
        </button>
        {/* App passes the handleSubmit wrapper here, so clicking runs final validation first. */}
        <button className="primary-button" disabled={isBusy} onClick={onSubmit} type="button">
          <span className="button-content">
            {isBusy ? <span className="button-spinner" aria-hidden="true" /> : null}
            {isBusy ? 'Submitting...' : 'Submit Application'}
          </span>
        </button>
      </div>
    </section>
  )
}