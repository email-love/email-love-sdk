import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'

const local = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser = await chromium.launch(existsSync(local) ? {executablePath:local} : {})
const url = 'http://127.0.0.1:5280'
const server = spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','5280','-H','127.0.0.1'],
  {cwd:'integrations/next',stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}})
try {
  for (let i=0; i<100; i++) {
    if (server.exitCode != null) throw Error('Next server exited')
    if (await fetch(url).then(r=>r.ok,()=>false)) break
    await delay(200)
  }
  const page = await browser.newPage()
  await page.route('**/*', route => route.request().url().startsWith(url) ? route.continue() : route.abort())
  await page.addInitScript(() => localStorage.setItem('next-email', JSON.stringify({
    subject:'Test',preheader:'',blocks:[{component:'ueds_basic_button',version:1,id:'button',fields:{button_label:'Test worker'}}]
  })))
  await page.goto(url)
  await page.getByRole('button',{name:'Save draft'}).click()
  await page.locator('output').filter({hasText:'Saved'}).waitFor()
  await page.waitForFunction(() => [...document.querySelectorAll('iframe')].some(frame =>
    frame.contentDocument?.body?.textContent?.includes('Test worker')))
  if (!page.workers().length) throw Error('Next.js did not start the renderer worker')
} finally {
  server.kill()
  await browser.close()
}
