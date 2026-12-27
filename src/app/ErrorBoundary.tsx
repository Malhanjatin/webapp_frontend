import { Component, type ReactNode } from 'react'
import { Page } from '@/shared/components/Page'

/** Shows a message when a page crashes. Without it React removes everything and leaves a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="shell">
        <main className="side">
          <Page
            eyebrow="Unexpected error"
            title="Something went wrong"
            subtitle="This page couldn’t be shown. Reloading usually fixes it."
          >
            <button type="button" className="button" onClick={() => window.location.reload()}>
              Reload
            </button>
          </Page>
        </main>
      </div>
    )
  }
}
