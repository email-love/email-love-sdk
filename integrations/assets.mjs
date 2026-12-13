// Build a manifest without making network requests. With --copy, package approved starter pictures.
import { starterDesignSystem, starterEmails } from '@email-love/core/starter'
import { placeholderSizes, placeholderFile } from '../packages/core/src/edsPlaceholderImages.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
const copy = process.argv.includes('--copy')
const base = process.env.ASSET_BASE
if (copy && (!base || new URL(base).protocol !== 'https:' || new URL(base).origin !== base))
  throw Error('Set ASSET_BASE to your HTTPS origin without a trailing slash.')
const source = JSON.stringify({designSystem:starterDesignSystem(), emails:starterEmails()})
const urls = [...new Set(source.match(/https?:[^"<>\\ ]+/g))].sort()
const app = 'https://app.emaillove.com'
for (const style of ['color','black','white','plain']) {
  for (const network of ['facebook','instagram','linkedin','pinterest','threads','tiktok','x','youtube'])
    urls.push(app + '/eds2-assets/social/' + style + '/' + network + '.png')
}
for (const name of ['carousel-previous','carousel-next','accordion-open','accordion-close'])
  urls.push(app + '/eds2-assets/ueds/icons/' + name + '.png')
urls.push(app + '/eds2-assets/ueds/images/hero-placeholder.png')
for (const [width, height] of placeholderSizes())
  urls.push(app + '/eds2-assets/ueds/images/placeholders/' + placeholderFile(width, height))
const manifest = [...new Set(urls)].sort().map(url => {
  const {origin, pathname} = new URL(url)
  const image = ['https://app.emaillove.com','https://composa.b-cdn.net'].includes(origin)
    && /^\/[a-zA-Z0-9_./-]+\.(?:png|jpg|jpeg|gif|webp|svg)$/i.test(pathname)
  return {url, path:image ? pathname : null}
})
const out = 'integrations/dist-assets'
await mkdir(out,{recursive:true})
await writeFile(join(out,'manifest.json'),JSON.stringify(manifest,null,2))
console.log(manifest.length,'addresses. Review fonts and hyperlinks separately.')
if (copy) {
  let json = source
  const files = manifest.filter(item=>item.path)
  const queue = [...files]
  async function worker() {
    while (queue.length) {
      const item = queue.shift()
      const r = await fetch(item.url,{redirect:'error',signal:AbortSignal.timeout(30000)})
      if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw Error('Check asset ' + item.url)
      const bytes = new Uint8Array(await r.arrayBuffer())
      item.sha256 = createHash('sha256').update(bytes).digest('hex')
      const file = join(out,'static',item.path)
      await mkdir(join(file,'..'),{recursive:true})
      await writeFile(file,bytes)
    }
  }
  await Promise.all(Array.from({length:4},worker))
  for (const item of files) json = json.replaceAll(item.url,base + item.path)
  await writeFile(join(out,'starter.json'),json)
  await writeFile(join(out,'manifest.json'),JSON.stringify(manifest,null,2))
  console.log(files.length,'pictures copied. Check other addresses before going live.')
}
