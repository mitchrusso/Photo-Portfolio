import assert from "node:assert/strict"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"

import { DesktopConfigStore } from "../src/config-store.mjs"

test("pairing tokens are encrypted through the asynchronous operating-system vault", async () => {
  const userDataPath = await mkdtemp(join(tmpdir(), "photoview-vault-"))
  const safeStorage = {
    decryptStringAsync: async (value) => Buffer.from(value).toString("utf8").replace("encrypted:", ""),
    encryptStringAsync: async (value) => Buffer.from(`encrypted:${value}`),
    isAsyncEncryptionAvailable: async () => true,
  }
  const store = new DesktopConfigStore({ safeStorage, userDataPath })
  try {
    await store.saveToken("pva_source.secret")
    assert.equal(await store.loadToken(), "pva_source.secret")
    assert.equal((await readFile(join(userDataPath, "pairing-token.bin"))).toString("utf8"), "encrypted:pva_source.secret")
  } finally {
    await rm(userDataPath, { force: true, recursive: true })
  }
})

test("pairing tokens are never persisted when the operating-system vault is unavailable", async () => {
  const userDataPath = await mkdtemp(join(tmpdir(), "photoview-vault-"))
  const store = new DesktopConfigStore({
    safeStorage: { isAsyncEncryptionAvailable: async () => false },
    userDataPath,
  })
  try {
    await assert.rejects(() => store.saveToken("pva_source.secret"), /credential vault is unavailable/i)
  } finally {
    await rm(userDataPath, { force: true, recursive: true })
  }
})

for (const emptyFile of [false, true]) {
  test(`unconnected startup skips the credential vault (${emptyFile ? "empty" : "missing"} credential)`, async () => {
    const userDataPath = await mkdtemp(join(tmpdir(), "photoview-unconnected-"))
    let vaultCalls = 0
    const store = new DesktopConfigStore({ userDataPath, safeStorage: {
      isAsyncEncryptionAvailable: async () => { vaultCalls++; return true },
      decryptStringAsync: async () => { vaultCalls++; return "unexpected" },
    } })
    try {
      if (emptyFile) await writeFile(store.secretPath, "")
      assert.equal(await store.loadToken(), null)
      assert.equal(vaultCalls, 0)
    } finally { await rm(userDataPath, { recursive: true, force: true }) }
  })
}
