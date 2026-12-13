import * as React from 'react'
import Editor, {mountEmailLoveEditor, type EditorOptions} from '@email-love/editor'
import {hostedEditor,readTokenResponse} from '@email-love/editor/hosted'
const options: EditorOptions = {
  ...hostedEditor({getToken:()=>fetch('/token').then(readTokenResponse)}),
  email:{open:async()=>null,save:async doc=>{localStorage.setItem('draft',JSON.stringify(doc))}},
  onOpen(session){ session.replaceDocument(session.getJSON()); session.subscribe(({status})=>console.log(status)) },
  onChange(doc,{remote}){ console.log(doc.subject,remote) },
  actions:<button>Publish</button>
}
export const element = <Editor {...options} />
const editor = mountEmailLoveEditor(document.body,options)
editor.update({readOnly:true})
void editor.destroy({save:false})
// @ts-expect-error a timer must use milliseconds
editor.update({autosaveAfter:'two seconds'})
