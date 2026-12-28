import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3'

// Run with the private pilot storage env loaded. Uses existing Wrangler login;
// creates only absent release objects, never changes subscriber media.
const e = process.env
const config = await readFile(`${e.HOME}/.wrangler/config/default.toml`, 'utf8')
const token = config.match(/^oauth_token\s*=\s*"([^"]+)"/m)?.[1]
if (!token) throw new Error('Existing Cloudflare login required')
const client = new S3Client({ region: 'auto', endpoint: e.CLOUDFLARE_R2_ENDPOINT, credentials: {
  accessKeyId: e.CLOUDFLARE_R2_ACCESS_KEY_ID, secretAccessKey: e.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
} })
const releases = [
  ['arm64', 122040803, 'fcddd8dceda487512c7e0793b353ddc3ad1bc03f611c1a55e9b1513577c5d2dc'],
  ['x64', 129313566, '1f659978a2047a9a5b57b3aaf191f37c2e477be0c5e926635ea45361b391e3f4'],
]
for (const [arch, size, sha] of releases) {
  const key = `releases/archive-desktop/0.1.0/PhotoView-Archive-0.1.0-mac-${arch}.dmg`
  const url = `https://api.cloudflare.com/client/v4/accounts/${e.CLOUDFLARE_R2_ACCOUNT_ID}/r2/buckets/photoviewpro-media/objects/${key}`
  const headers = { Authorization: `Bearer ${token}` }
  const existing = await fetch(url, { headers })
  if (existing.ok) {
    const bytes = Buffer.from(await existing.arrayBuffer())
    if (bytes.length !== size || createHash('sha256').update(bytes).digest('hex') !== sha) throw new Error(`${arch}: existing release differs; not overwriting`)
    console.log(`${arch}: production bytes already verified`)
    continue
  }
  if (existing.status !== 404) throw new Error(`Production read failed: ${existing.status}`)
  const source = await client.send(new GetObjectCommand({ Bucket: e.CLOUDFLARE_R2_BUCKET, Key: key }))
  const bytes = await source.Body.transformToByteArray()
  if (bytes.length !== size || createHash('sha256').update(bytes).digest('hex') !== sha) throw new Error(`${arch}: source integrity failed`)
  const put = await fetch(url, { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/x-apple-diskimage' }, body: bytes })
  if (!put.ok) throw new Error(`Production upload failed: ${put.status}`)
  const check = await fetch(url, { headers })
  if (!check.ok) throw new Error(`Production verification failed: ${check.status}`)
  const copied = Buffer.from(await check.arrayBuffer())
  if (copied.length !== size || createHash('sha256').update(copied).digest('hex') !== sha) throw new Error(`${arch}: production integrity failed`)
  console.log(`${arch}: copied to private production storage; ${size} bytes; SHA-256 verified`)
}
