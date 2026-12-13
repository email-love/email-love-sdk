import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const browser = await chromium.launch(existsSync(chrome) ? { executablePath: chrome } : {})
try {
  for (const production of [false,true]) {
    const port = production ? 5274 : 5273
    const url = 'http://127.0.0.1:' + port
    const server = spawn(process.execPath,['integrations/server.mjs',...(production ? ['--production'] : [])],
      {stdio:'inherit',env:{ ...process.env, PORT:String(port), EMAIL_LOVE_SECRET_KEY:production?'els_sk_test_mock':'' }})
    try {
      for (let i=0; i<150; i++) {
        if (server.exitCode != null) throw Error('Sample server exited')
        if (await fetch(url).then(r=>r.ok,()=>false)) break
        await delay(200)
      }
      for (const suffix of ['','?plain']) {
        const page = await browser.newPage()
        page.setDefaultTimeout(12000)
        const errors = []
        page.on('pageerror',err=>{console.error(err); errors.push(err)})

        const fallback = !production && Boolean(suffix)
        if (fallback) await page.addInitScript(() => { window.Worker = undefined })
        const workers = []
        page.on('worker', w=>workers.push(w.url()))
        await page.route('**/*',route => route.request().url().startsWith(url) ? route.continue() : route.abort())
        let tokens = 0
        await page.route(url + '/token', route => {
          tokens++
          return route.fulfill({json:{token:'demo-'+tokens, badge:false, expiresAt:new Date(Date.now()+600000).toISOString()}})
        })
        await page.goto(url + '/' + suffix)
        const ready = id => page.locator('#message').filter({hasText:id+' • ready'}).waitFor()
        await ready('A')
        await page.waitForFunction(() => [...document.querySelectorAll('iframe')].some(frame =>
          frame.contentDocument?.body?.textContent?.includes('Shop A')))
        assert.equal(await page.locator('#mode').innerText(),(production?'Hosted':'Local') + (suffix?' / JS':' / React'))
        const subject = page.locator('#subject')
        await subject.fill('My saved subject')
        await page.click('#switcher')
        await ready('B')
        assert.equal(await subject.inputValue(),'Draft B')
        await subject.fill('Discard this')
        await page.click('#discard')
        await page.waitForFunction(()=>document.querySelector('#subject').value==='Draft B')
        await page.click('#switcher')
        await ready('A')
        assert.equal(await subject.inputValue(),'My saved subject')
        await subject.fill('Later')
        await page.click('#save')
        await page.selectOption('#history','0')
        await page.click('#restore')
        await page.waitForFunction(()=>document.querySelector('#subject').value==='My saved subject')
        const [download] = await Promise.all([page.waitForEvent('download'),page.click('#export')])
        assert.match(readFileSync(await download.path(),'utf8'),/Shop A/)
        assert.equal(workers.length > 0,!fallback,'Expected renderer path')
        if (production) assert.equal(tokens,4,'One token request per opened draft')
        assert.deepEqual(errors,[])
        await page.close()
        console.log('PASS',production?'production':'dev',suffix||'React')
      }
    } finally { server.kill() }
  }
} finally { await browser.close() }
