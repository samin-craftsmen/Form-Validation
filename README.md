# Form Validation

A React + TypeScript + Vite project that demonstrates a multi-step job application form with client-side validation, dynamic experience entries, and local persistence.

## Overview

This app walks a user through a three-step application flow:

1. Enter personal information.
2. Add one or more experience entries, or skip the section.
3. Review all entered data and submit the application.

Submitted applications are stored in `localStorage`, and the form prevents duplicate submissions for the same email address.

## Features

- Multi-step application flow with step-based navigation.
- Form state management with `react-hook-form`.
- Schema validation with `zod` and `@hookform/resolvers`.
- Dynamic array fields for work experience using `useFieldArray`.
- Duplicate email detection against saved submissions in browser storage.
- Review screen before final submission.
- Simulated async submission flow with loading states.

## Validation Rules

### Personal information

- Full name is required.
- Email must be a valid email address.
- Phone number is required and must match a basic phone pattern.

### Experience

Each experience entry includes:

- Years of experience: required, whole number only.
- Current company: required.
- Start date: required.
- End date: required and must be on or after the start date.
- Key skills: required.
- Impact summary: optional.

## Storage Behavior

- Submitted applications are saved in browser `localStorage`.
- The storage key is `submitted-applications`.
- Email comparison is normalized by trimming whitespace and converting to lowercase.

## Tech Stack

- React 19
- TypeScript
- Vite
- React Hook Form
- Zod
- ESLint

## Getting Started

### Prerequisites

- Node.js 20+ recommended
- npm

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Run ESLint

```bash
npm run lint
```

### Preview the production build

```bash
npm run preview
```

## Project Structure

```text
src/
  App.tsx                  Main step controller and submission flow
  PersonalInfoStep.tsx     Personal details form step
  ExperienceStep.tsx       Dynamic experience array step
  ReviewSubmitStep.tsx     Final review and submit step
  validation.ts            Zod schemas and validation helpers
  formTypes.ts             Shared form data types and defaults
  applicationStorage.ts    localStorage helpers for submitted applications
```

## Notes

- This project currently uses browser storage only. There is no backend or database.
- The submit flow includes a small artificial delay to demonstrate pending UI states.
