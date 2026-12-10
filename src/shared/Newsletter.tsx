import { AnimatePresence, m as motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { sitePath } from './sites'

/* Signs people up to the restaurants' Mailchimp list, from the address in
   Mailchimp's own embedded form (…list-manage.com/subscribe/post?u=…&id=…).
   The page asks Mailchimp's JSON version of that address, by script tag
   (Mailchimp doesn't answer pages from other sites any other way), so the
   answer shows here. Without JavaScript the form posts to Mailchimp itself. */

interface Answer {
  result: 'success' | 'error'
  msg: string
}

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done'; already: boolean } | { kind: 'error'; text: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The parts of Mailchimp's form address that matter: the list, and the hidden field that catches bots. */
function parse(action: string) {
  try {
    const url = new URL(action)
    const u = url.searchParams.get('u')
    const id = url.searchParams.get('id')
    if (!u || !id || !url.hostname.endsWith('.list-manage.com')) return null
    return { url, trap: `b_${u}_${id}` }
  } catch {
    return null
  }
}

let calls = 0

/** Mailchimp's answer to a sign-up, by script tag, given up on after 12 seconds. */
function ask(form: URL, email: string): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const name = `archiesNews${Date.now().toString(36)}${++calls}`
    const url = new URL(form)
    url.pathname = url.pathname.replace(/\/post\/?$/, '/post-json')
    url.searchParams.set('EMAIL', email)
    url.searchParams.set('c', name)
    const script = document.createElement('script')
    const w = window as unknown as Record<string, unknown>
    const end = () => {
      clearTimeout(timer)
      delete w[name]
      script.remove()
    }
    const timer = window.setTimeout(() => {
      end()
      // a late answer can still arrive: let it land quietly rather than throw
      w[name] = () => delete w[name]
      reject(new Error('timeout'))
    }, 12000)
    w[name] = (a: Answer) => {
      end()
      resolve(a)
    }
    script.onerror = () => {
      end()
      reject(new Error('network'))
    }
    script.src = url.toString()
    document.head.appendChild(script)
  })
}

/** What to tell the visitor when Mailchimp says no (its own messages carry HTML and list names). */
function reason(msg: string) {
  const m = msg.toLowerCase()
  if (m.includes('already subscribed')) return null
  if (m.includes('too many')) return 'Too many tries with that email just now. Give it a few minutes and try again.'
  if (m.includes('email') && (m.includes('invalid') || m.includes('valid') || m.includes('domain') || m.startsWith('0 -'))) return 'That email doesn’t look quite right.'
  return 'That didn’t go through. Please try again in a moment.'
}

export function Newsletter({ action }: { action?: string }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<State>({ kind: 'idle' })
  const form = action ? parse(action) : null
  if (!form) return null

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state.kind === 'sending' || !form) return
    const address = email.trim()
    if (!EMAIL.test(address)) {
      setState({ kind: 'error', text: 'That email doesn’t look quite right.' })
      return
    }
    // a bot filled in the hidden field: say nothing, send nothing
    const trap = (e.currentTarget.elements.namedItem(form.trap) as HTMLInputElement | null)?.value
    if (trap) return
    setState({ kind: 'sending' })
    try {
      const a = await ask(form.url, address)
      if (a.result === 'success') return setState({ kind: 'done', already: false })
      const text = reason(a.msg || '')
      setState(text ? { kind: 'error', text } : { kind: 'done', already: true })
    } catch {
      setState({ kind: 'error', text: 'We couldn’t reach the newsletter just now. Please try again in a moment.' })
    }
  }

  const error = state.kind === 'error' ? state.text : ''
  const sending = state.kind === 'sending'
  return (
    <AnimatePresence mode="wait" initial={false}>
      {state.kind === 'done' ? (
        <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="status" className="news news--done">
          <p className="label">Newsletter</p>
          <p className="display news__title">{state.already ? 'You’re already on the list' : 'Keep an eye on your inbox'}</p>
          <p>{state.already ? `New menus and events already go to ${email.trim()}.` : `New menus and events will come to ${email.trim()}.`}</p>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} action={action} method="post" target="_blank" noValidate exit={{ opacity: 0 }} className="news" aria-busy={sending}>
          <label htmlFor="news-email" className="label">
            Newsletter
          </label>
          <p className="display news__title">New menus and events, now and then</p>
          <div className="news__row">
            <input
              id="news-email"
              name="EMAIL"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={`news-note${error ? ' news-error' : ''}`}
              className="field__input"
            />
            <button type="submit" className="btn" disabled={sending}>
              {sending ? 'Signing up…' : 'Sign up'}
            </button>
          </div>
          {/* left empty by people; bots fill it in (Mailchimp's own trap) */}
          <div className="news__trap" aria-hidden="true">
            <input type="text" name={form.trap} tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>
          {error && (
            <p id="news-error" className="field__error" role="alert">
              {error}
            </p>
          )}
          <p id="news-note" className="small muted news__note">
            Only news from Archie’s. Unsubscribe any time. <a href={sitePath('hub', 'privacy/')}>How we use your email</a>
          </p>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
