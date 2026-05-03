type ExperienceProps = {
  values: {
    years: string
    currentCompany: string
    skills: string
  }
  onChange: (values: Partial<ExperienceProps['values']>) => void
  onBack: () => void
  onNext: () => void
}

export default function ExperienceStep({
  values,
  onChange,
  onBack,
  onNext,
}: ExperienceProps) {
  const isValid = values.years.trim() && values.skills.trim()

  return (
    <section>
      <h2>Experience</h2>

      <input
        placeholder="Years of experience"
        value={values.years}
        onChange={(e) => onChange({ years: e.target.value })}
      />

      <input
        placeholder="Current company"
        value={values.currentCompany}
        onChange={(e) => onChange({ currentCompany: e.target.value })}
      />

      <textarea
        placeholder="Skills"
        value={values.skills}
        onChange={(e) => onChange({ skills: e.target.value })}
      />

      <button onClick={onBack}>Back</button>
      <button onClick={onNext} disabled={!isValid}>
        Next
      </button>
    </section>
  )
}