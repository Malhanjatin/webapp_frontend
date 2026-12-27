/**
 * Tells the app's other open tabs that someone signed in or out. All tabs share one
 * session cookie, so without this a tab could keep showing an account that is gone.
 *
 * Attack: on a shared computer, a forgotten tab shows the last person's data after
 * sign-out, or shows person A while its requests run as person B.
 */

/** Never put a token or user details in here: only what happened. */
export type SessionChange = 'signed-in' | 'signed-out'

// Missing in very old browsers. There, a tab notices at its next request instead.
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('payopps-session')

/** Sends a change to the other tabs. This tab doesn't receive its own message. */
export function tellOtherTabs(change: SessionChange) {
  channel?.postMessage(change)
}

/**
 * Listens for changes made in other tabs.
 *
 * @param listener - Called with each change.
 * @returns A function that stops listening.
 */
export function onOtherTabChange(listener: (change: SessionChange) => void): () => void {
  const receive = ({ data }: MessageEvent) => {
    if (data === 'signed-in' || data === 'signed-out') listener(data)
  }
  channel?.addEventListener('message', receive)
  return () => channel?.removeEventListener('message', receive)
}
