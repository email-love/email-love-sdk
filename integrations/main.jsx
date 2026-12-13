import React from 'react'
import { createRoot } from 'react-dom/client'
import Editor, { mountEmailLoveEditor } from '@email-love/editor'
import { hostedEditor, readTokenResponse } from '@email-love/editor/hosted'
import '@email-love/editor/style.css'

const el = id => document.getElementById(id)
const say = message => { el('message').value = message }
const report = error => say([error.code, error.message].filter(Boolean).join(' • '))
const vanilla = new URLSearchParams(location.search).has('plain')
const root = vanilla ? null : createRoot(el('editor'))
const controls = [...document.querySelectorAll('header button, header select, header input')]
let draft = 'A', session, mounted, stop, sequence = 0
el('mode').textContent = (__HOSTED__ ? 'Hosted' : 'Local') + (vanilla ? ' / JS' : ' / React')
const versions = id => JSON.parse(localStorage.getItem('draft-' + id) || '[]')
function list(id) {
  const rows = versions(id)
  el('history').replaceChildren(...rows.map((row,i) => new Option('v' + row.rev, i)).reverse())
}
function storage(id) {
  let rev = 0
  return {
    open() {
      const last = versions(id).at(-1)
      rev = last?.rev || 0
      return last?.document || { subject:'Draft ' + id, preheader:'', blocks:[
        {id:'button',component:'ueds_basic_button',version:1,fields:{button_label:'Shop ' + id}}
      ]}
    },
    save(document) {
      return navigator.locks.request('draft-' + id, () => {
        const rows = versions(id)
        if ((rows.at(-1)?.rev || 0) !== rev) throw Object.assign(Error('Newer version in another tab. Export your work or discard to reload.'), {retry:false})
        rows.push({rev:rev+1,document})
        localStorage.setItem('draft-' + id,JSON.stringify(rows.slice(-20)))
        rev++
        list(id)
      })
    }
  }
}
async function open(id, discard = false) {
  if (session) {
    if (vanilla) await mounted.destroy({save:!discard})
    else await session.close({save:!discard})
    stop()
    session = null
  }
  draft = id
  const key = ++sequence
  list(id)
  el('switcher').textContent = 'Open ' + (id === 'A' ? 'B' : 'A')
  const services = __HOSTED__ ? hostedEditor({getToken:async () => {
    try { return await readTokenResponse(await fetch('/token',{method:'POST'})) }
    catch (error) { report(error); throw error }
  }}) : {images:{upload:async () => {
    const url = prompt('Provide the public HTTPS URL of this picture. The local demo does not upload files.')
    if (!url) throw Error('Picture canceled')
    return url
  }}}
  await new Promise((resolve,reject) => {
    const options = {...services, name:'Draft ' + id, email:storage(id), autosaveAfter:null,
      onChange(document) { el('subject').value = document.subject },
      onError(error) { report(error); if (!session && error.code !== 'COMPONENT_PROBLEMS') reject(error) },
      onOpen(value) {
        session = value
        el('subject').value = value.getJSON().subject
        stop = value.subscribe(({status,error}) => error ? report(error) : say(id + ' • ' + status))
        say(id + ' • ready')
        resolve()
      }}
    if (vanilla) mounted = mountEmailLoveEditor(el('editor'),options)
    else root.render(<Editor key={key} {...options} />)
  })
}
async function run(fn) {
  controls.forEach(control => control.disabled = true)
  try { await fn() } catch (error) { report(error) }
  finally { controls.forEach(control => control.disabled = false) }
}
el('subject').onchange = event => session.replaceDocument({...session.getJSON(),subject:event.target.value})
el('switcher').onclick = () => run(() => open(draft === 'A' ? 'B' : 'A'))
el('discard').onclick = () => run(() => open(draft,true))
el('save').onclick = () => run(() => session.save())
el('restore').onclick = () => run(async () => {
  const index = el('history').selectedIndex
  if (index < 0) return say('Save a version first')
  const doc = session.getJSON()
  const selected = versions(draft)[Number(el('history').value)]
  if (session.dirty && !confirm('Replace unsaved edits?')) return
  session.replaceDocument(selected.document)
  try { await session.save() } catch (error) { session.replaceDocument(doc); throw error }
})
el('export').onclick = () => run(async () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([await session.getHTML()],{type:'text/html'}))
  link.download = draft + '.html'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),10000)
})
run(() => open(draft))
