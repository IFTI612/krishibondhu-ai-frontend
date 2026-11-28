// Relative-time helpers so seeded data always looks fresh on the day it is first loaded.
export const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString()
export const hoursAgo = (n) => new Date(Date.now() - n * 3600000).toISOString()
export const dateOnly = (iso) => iso.slice(0, 10)
