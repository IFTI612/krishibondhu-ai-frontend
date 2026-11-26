// Tiny class-name joiner (no extra dependency).
export const cn = (...parts) => parts.filter(Boolean).join(' ')
