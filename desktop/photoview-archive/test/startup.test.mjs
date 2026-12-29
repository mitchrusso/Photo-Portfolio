import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const main = await readFile(new URL('../src/main.mjs', import.meta.url), 'utf8')
test('macOS activation cannot open the window before startup registers its handlers', async () => {
  const listeners = new Map()
  const events = []
  let finishCredentials
  const credentials = new Promise(resolve => { finishCredentials = resolve })
  let startup
  const context = {
    DesktopConfigStore: class {
      async loadSettings() { return { autoLaunch: false } }
      loadToken() { return credentials }
    },
    safeStorage: {},
    app: {
      whenReady: () => ({ then: callback => { startup = callback() } }),
      on: (name, callback) => listeners.set(name, callback),
      getPath: () => '/isolated-test',
      setLoginItemSettings() {},
    },
    registerIpc: () => events.push('handlers'),
    createWindow: () => { events.push('window'); context.window = { show() { events.push('show') }, focus() {} } },
    Tray: class { on() {} }, trayImage() {}, updateTrayMenu() {}, bootEngine() {},
    desktopReady: false, window: null, store: null, settings: null, token: null, tray: null,
  }
  vm.runInNewContext(main.slice(main.indexOf('app.whenReady()')), context)
  listeners.get('activate')()
  assert.deepEqual(events, [])
  finishCredentials(null)
  await startup
  assert.deepEqual(events, ['handlers', 'window'])
  listeners.get('activate')()
  assert.deepEqual(events, ['handlers', 'window', 'show'])
})
