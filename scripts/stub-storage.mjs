// Imported first by Node tests so stores see a storage object when they initialise.
const make = () => { const d = {}; return { getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = String(v) }, removeItem: (k) => { delete d[k] } } }
globalThis.localStorage = make()
globalThis.sessionStorage = make()
