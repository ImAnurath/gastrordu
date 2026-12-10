import '@testing-library/jest-dom/vitest'

// Node 25+ has its own `localStorage` global (undefined without --localstorage-file)
// that shadows jsdom's; hand jsdom's Storage back to the tests. (Reading Node's getter
// would print an ExperimentalWarning, so it is replaced without being checked.)
const dom = (globalThis as { jsdom?: { window: Window } }).jsdom
if (dom) {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    enumerable: true,
    get: () => dom.window.localStorage,
  })
}
