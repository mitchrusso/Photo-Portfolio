import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
export async function GET() {
  if (process.env.NODE_ENV === 'production') return new Response(null, {status:404})
  const data = await readFile(join(process.cwd(),'scripts/template-qa/fixtures/silent.mp4'))
  return new Response(data, {headers:{'Content-Type':'video/mp4','Cache-Control':'public, max-age=3600'}})
}
