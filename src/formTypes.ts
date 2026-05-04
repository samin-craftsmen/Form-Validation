export type PersonalInfo = {
  fullName: string
  email: string
  phone: string
}

export type ExperienceItem = {
  id: string
  years: string
  currentCompany: string
  startDate: string
  endDate: string
  skills: string
  summary: string
}

export type FormData = {
  personal: PersonalInfo
  experience: ExperienceItem[]
}

export const initialPersonalInfo: PersonalInfo = {
  fullName: '',
  email: '',
  phone: '',
}

export function createExperienceItem(): ExperienceItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    years: '',
    currentCompany: '',
    startDate: '',
    endDate: '',
    skills: '',
    summary: '',
  }
}