import type { FormData } from './formTypes'

const FAILURE_RATE = 0.3
const RESPONSE_DELAY_MS = 900

// A small helper that lets the mock request feel like a real network call.
function delay(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

// This simulates an API call by waiting and occasionally throwing an error.
export async function submitApplicationRequest(_data: FormData): Promise<void> {
  await delay(RESPONSE_DELAY_MS)

  if (Math.random() < FAILURE_RATE) {
    throw new Error('The application could not be submitted. Please try again.')
  }
}