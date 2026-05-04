import { z } from 'zod'

import type { ExperienceItem, FormData, PersonalInfo } from './formTypes'

export type PersonalErrors = Partial<Record<keyof PersonalInfo, string>>
export type ExperienceFieldKey = keyof Pick<
  ExperienceItem,
  'years' | 'currentCompany' | 'startDate' | 'endDate' | 'skills' | 'summary'
>
export type ExperienceErrors = Record<
  string,
  Partial<Record<ExperienceFieldKey | 'form', string>>
>

export const personalInfoSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required.'),
  email: z.email('Enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required.')
    .regex(/^[+\d()\s-]{7,}$/, 'Enter a valid phone number.'),
})

export const experienceItemSchema = z
  .object({
    id: z.string(),
    years: z
      .string()
      .trim()
      .min(1, 'Years of experience is required.')
      .regex(/^\d+$/, 'Years must be a whole number.'),
    currentCompany: z.string().trim().min(1, 'Current company is required.'),
    startDate: z.string().trim().min(1, 'Start date is required.'),
    endDate: z.string().trim().min(1, 'End date is required.'),
    skills: z.string().trim().min(1, 'Key skills are required.'),
    summary: z.string().trim(),
  })
  .superRefine((value, context) => {
    if (!value.startDate || !value.endDate) {
      return
    }

    if (value.endDate < value.startDate) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date must be on or after the start date.',
      })
    }
  })

export const experienceStepSchema = z.object({
  experience: z.array(experienceItemSchema),
})

export const applicationSchema = z.object({
  personal: personalInfoSchema,
  experience: z.array(experienceItemSchema),
}) satisfies z.ZodType<FormData>

export function getPersonalErrors(values: PersonalInfo): PersonalErrors {
  const result = personalInfoSchema.safeParse(values)
  if (result.success) {
    return {}
  }

  const errors: PersonalErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof PersonalInfo | undefined
    if (key && !errors[key]) {
      errors[key] = issue.message
    }
  }

  return errors
}

export function getExperienceErrors(values: ExperienceItem[]): ExperienceErrors {
  const result = experienceStepSchema.safeParse({ experience: values })
  if (result.success) {
    return {}
  }

  const errors: ExperienceErrors = {}

  for (const issue of result.error.issues) {
    const [, index, field] = issue.path
    if (typeof index !== 'number') {
      continue
    }

    const item = values[index]
    if (!item) {
      continue
    }

    if (!errors[item.id]) {
      errors[item.id] = {}
    }

    const fieldKey = (typeof field === 'string' ? field : 'form') as
      | ExperienceFieldKey
      | 'form'

    if (!errors[item.id][fieldKey]) {
      errors[item.id][fieldKey] = issue.message
    }
  }

  return errors
}