type ReviewProps = {
  data: {
    personal: {
      fullName: string
      email: string
      phone: string
    }
    experience: {
      years: string
      currentCompany: string
      skills: string
    }
  }
  onBack: () => void
  onSubmit: () => void
}

export default function ReviewSubmitStep({
  data,
  onBack,
  onSubmit,
}: ReviewProps) {
  return (
    <section>
      <h2>Review & Submit</h2>

      <p>Name: {data.personal.fullName}</p>
      <p>Email: {data.personal.email}</p>
      <p>Phone: {data.personal.phone}</p>

      <p>Years: {data.experience.years}</p>
      <p>Company: {data.experience.currentCompany}</p>
      <p>Skills: {data.experience.skills}</p>

      <button onClick={onBack}>Back</button>
      <button onClick={onSubmit}>Submit</button>
    </section>
  )
}