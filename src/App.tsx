import { useState } from 'react'
import './App.css'
import PersonalInfoStep from './PersonalInfoStep'
import ExperienceStep from './ExperienceStep'
import ReviewSubmitStep from './ReviewSubmitStep'

type Step = 'home' | 'personal' | 'experience' | 'review'

type FormData = {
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

const initialForm: FormData = {
  personal: {
    fullName: '',
    email: '',
    phone: '',
  },
  experience: {
    years: '',
    currentCompany: '',
    skills: '',
  },
}

export default function App() {
  const [step, setStep] = useState<Step>('home')
  const [formData, setFormData] = useState<FormData>(initialForm)

  function updatePersonal(values: Partial<FormData['personal']>) {
    setFormData((prev) => ({
      ...prev,
      personal: { ...prev.personal, ...values },
    }))
  }

  function updateExperience(values: Partial<FormData['experience']>) {
    setFormData((prev) => ({
      ...prev,
      experience: { ...prev.experience, ...values },
    }))
  }

  function submitApplication() {
    console.log('Submitting application:', formData)
  }

  if (step === 'home') {
    return (
      <main>
        <h1>Form Validation</h1>
        <button onClick={() => setStep('personal')}>Apply</button>
      </main>
    )
  }

  if (step === 'personal') {
    return (
      <PersonalInfoStep
        values={formData.personal}
        onChange={updatePersonal}
        onNext={() => setStep('experience')}
      />
    )
  }

  if (step === 'experience') {
    return (
      <ExperienceStep
        values={formData.experience}
        onChange={updateExperience}
        onBack={() => setStep('personal')}
        onNext={() => setStep('review')}
      />
    )
  }

  return (
    <ReviewSubmitStep
      data={formData}
      onBack={() => setStep('experience')}
      onSubmit={submitApplication}
    />
  )
}