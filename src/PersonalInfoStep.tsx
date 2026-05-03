type PersonalInfoProps = {
  values: {
    fullName: string
    email: string
    phone: string
  }
  onChange: (values: Partial<PersonalInfoProps['values']>) => void
  onNext: () => void
}

export default function PersonalInfoStep({
  values,
  onChange,
  onNext,
}: PersonalInfoProps) {
  const isValid =
    values.fullName.trim() &&
    values.email.trim() &&
    values.phone.trim()

  return (
    <section>
      <h2>Personal Information</h2>

      <input
        placeholder="Full name"
        value={values.fullName}
        onChange={(e) => onChange({ fullName: e.target.value })}
      />

      <input
        placeholder="Email"
        value={values.email}
        onChange={(e) => onChange({ email: e.target.value })}
      />

      <input
        placeholder="Phone"
        value={values.phone}
        onChange={(e) => onChange({ phone: e.target.value })}
      />

      <button onClick={onNext} disabled={!isValid}>
        Next
      </button>
    </section>
  )
}