import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

const renderer = await readFile(new URL("../src/renderer/app.js", import.meta.url), "utf8")
async function screen(initial, overrides = {}) {
  const elements = new Map()
  const handlers = {}
  const get = (id) => {
    if (!elements.has(id)) elements.set(id, { hidden: false, value: "", textContent: "", style: {}, classList: { add() {}, remove() {} }, querySelector() { return get(`${id}-label`) }, addEventListener(type, fn) { handlers[`${id}:${type}`] = fn } })
    return elements.get(id)
  }
  const api = { getState: async () => initial, onSnapshot(fn) { this.snapshot = fn }, onActivity() {}, ...overrides }
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
  await new AsyncFunction("window", "document", "setTimeout", "clearTimeout", renderer)({ photoViewArchive: api }, { getElementById: get, addEventListener() {} }, () => 0, () => {})
  return { get, handlers, api }
}
test("setup shows the connection form and hides the workspace", async () => {
  const s = await screen({ connected: false })
  assert.equal(s.get("onboarding").hidden, false)
  assert.equal(s.get("workspace").hidden, true)
})
test("failed connection preserves the code and allows retry", async () => {
  const s = await screen({ connected: false }, { connect: async () => { throw new Error("Code was revoked. Create a new connection code.") } })
  s.get("token-input").value = "private-test-code"
  const submitter = {}
  await s.handlers["connect-form:submit"]({ preventDefault() {}, submitter })
  assert.match(s.get("connect-error").textContent, /revoked/)
  assert.equal(s.get("token-input").value, "private-test-code")
  assert.equal(submitter.disabled, false)
})
test("connecting uses the configured service and advances to folder selection without starting uploads", async () => {
  let input
  const s = await screen({ connected: false }, { connect: async (value) => { input = value; return { connected: true, settings: { paused: true, roots: [] } } } })
  s.get("token-input").value = "private-test-code"
  await s.handlers["connect-form:submit"]({ preventDefault() {}, submitter: {} })
  assert.deepEqual(input, { api: "https://photoview.io", token: "private-test-code" })
  assert.equal(s.get("token-input").value, "")
  assert.equal(s.get("onboarding").hidden, true)
  assert.equal(s.get("workspace").hidden, false)
  assert.equal(s.get("start-backup-button").disabled, true)
  s.api.snapshot({ connected: true, settings: { paused: true, roots: [{ id: "1", label: "Photos", path: "/photos", enabled: true }] } })
  assert.equal(s.get("start-backup-button").disabled, false)
  assert.equal(s.get("start-backup-button").textContent, "Step 3: Start backing up")
})
