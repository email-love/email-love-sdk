// Local demo only. Production endpoints must authenticate and authorize the current app user.
import { createServer, build, preview } from 'vite'
import { fileURLToPath } from 'node:url'
const secret = process.env.EMAIL_LOVE_SECRET_KEY
if (secret && !secret.startsWith('els_sk_test_')) throw Error('Only test keys are accepted by this demo')
const port = Number(process.env.PORT || 5173)
const server = {host:'127.0.0.1', port, strictPort:true, cors:false}
const tokenRoute = app => {
  app.middlewares.use('/token', async (req, res) => {
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Type','application/json')
    if (!secret || req.method !== 'POST' || req.headers.origin !== 'http://127.0.0.1:' + port) {
      res.statusCode = 403
      return res.end('{}')
    }
    try {
      const response = await fetch('https://app.emaillove.com/api/sdk/v1/tokens', {
        method:'POST', headers:{Authorization:'Bearer ' + secret,'Content-Type':'application/json'},
        body:JSON.stringify({user:'local-example'}), signal: AbortSignal.timeout(10000)
      })
      res.statusCode = response.status
      if (response.headers.has('Retry-After')) res.setHeader('Retry-After',response.headers.get('Retry-After'))
      res.end(JSON.stringify(await response.json()))
    } catch { res.statusCode = 502; res.end(JSON.stringify({error:'Token endpoint unavailable'})) }
  })
}
const config = {
  root:fileURLToPath(new URL('.',import.meta.url)), configFile:false, server, preview:server,
  define:{__HOSTED__:JSON.stringify(Boolean(secret))},
  resolve:{dedupe:['react','react-dom']},
  optimizeDeps:{exclude:['@email-love/editor']},
  plugins:[{name:'local-token', configureServer:tokenRoute, configurePreviewServer:tokenRoute}]
}
if (process.argv.includes('--production')) {
  await build(config)
  ;(await preview(config)).printUrls()
} else {
  const app = await createServer(config)
  await app.listen()
  app.printUrls()
}
