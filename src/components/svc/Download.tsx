import type { ReactNode } from 'react'
import { PROFILE } from '../../data/profile'
import release from '../../data/mediatorRelease.json'

/*
 * The one product on the site that can be downloaded. Version, size and
 * checksum come from mediatorRelease.json, which Mediator's own
 * packaging/publish_download.py writes together with the installer.
 */

const size = `${Math.round(release.bytes / 1e6)} MB`
const file = release.file.split('/').pop()

/** The Machine ID is the one thing a licence needs, so the mail asks for it. */
const licenceHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent('Mediator licence key')}&body=${encodeURIComponent(
  'Hi Shashikant,\n\nPlease send me a licence key for Mediator.\n\nMachine ID (Mediator shows it when it starts): MC-\nName:\nWhat I want to use it for:\n',
)}`

const DownArrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M7 1.5v8M3 6l4 4 4-4M1.5 12.5h11" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)

export function DownloadButton({ tone = 'solid' }: { tone?: 'solid' | 'light' }) {
  return (
    <a className={`pill pill--${tone}`} href={release.file} download>
      Download for Windows <DownArrow />
    </a>
  )
}

export function LicenceButton() {
  return (
    <a className="pill pill--ghost" href={licenceHref}>
      Get a licence key
    </a>
  )
}

export interface GuideStep {
  h: string
  body: ReactNode
}

/** The installer, what to know before opening it, and every step after it. */
export default function Download({ steps }: { steps: GuideStep[] }) {
  return (
    <section className="pp-dl" id="download">
      <header className="pp-dl__head">
        <span className="pp-kicker">Download</span>
        <h2 className="pp-h2">
          Set it up <em>once.</em>
        </h2>
        <p className="pp-dl__lead">
          Mediator {release.version} for Windows 10 and 11, 64-bit, {size}. You also need Chrome or Edge, and a licence
          key.
        </p>
        <div className="pp-dl__actions">
          <DownloadButton />
          <LicenceButton />
        </div>
        <details className="pp-dl__check">
          <summary>Windows shows a warning?</summary>
          <p>
            The installer is not code-signed yet, so Windows may say it does not recognise the app. Check that your copy
            is the real one before you open it: run this in PowerShell in your Downloads folder and compare the result
            with the SHA-256 below. If they match, choose More info, then Run anyway.
          </p>
          <code>Get-FileHash .\{file}</code>
          <span>SHA-256</span>
          <code>{release.sha256}</code>
        </details>
      </header>
      <ol className="pp-dl__steps">
        {steps.map((s, i) => (
          <li key={s.h}>
            <span className="pp-dl__n">{i + 1}</span>
            <div>
              <h3>{s.h}</h3>
              {s.body}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
