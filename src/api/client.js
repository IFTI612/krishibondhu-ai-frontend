// Simulated network latency. Phase 2: replace with a fetch wrapper (base URL, auth header, error handling).
export const delay = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))
