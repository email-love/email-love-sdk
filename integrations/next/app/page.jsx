'use client'
import dynamic from 'next/dynamic'
import { useState } from 'react'

const Editor = dynamic(() => import('@email-love/editor').then(m => m.EmailLoveEditor), { ssr: false })
const email = {
  open: () => JSON.parse(localStorage.getItem('next-email') || 'null'),
  save: document => localStorage.setItem('next-email', JSON.stringify(document)),
}
export default function Page() {
  const [session, setSession] = useState(null)
  const [message, setMessage] = useState('')
  return <main style={{ height: '90vh' }}>
    <Editor email={email} onOpen={setSession} onError={error => setMessage(error.message)}
      actions={<button disabled={!session} onClick={async () => {
        try { await session.save(); setMessage('Saved') }
        catch (error) { setMessage(error.message) }
      }}>Save draft</button>} />
    <output>{message}</output>
  </main>
}
