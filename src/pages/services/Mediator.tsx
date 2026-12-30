import type { CSSProperties } from 'react'
import { MetaBand } from '../../components/Story'
import { MediatorShow } from '../../components/show/Showcase'
import Download, { DownloadButton, type GuideStep } from '../../components/svc/Download'
import { Features, HowItWorks, Moments, NextProduct, ProductCover, ProductCta, ProductFaq } from '../../components/svc/ProductPage'
import { McpConfig, NotDoneYet, PolicyLog } from '../../components/svc/Scenes'
import type { ScrollyStep } from '../../components/svc/Scrolly'

/*
 * Mediator, the product, the loop it removes, how it works once, and the
 * guarantees. Everything is in the code; nothing is invented.
 */

const FILM = {
  src: '/videos/mediator.mp4',
  poster: '/videos/mediator.jpg',
  duration: 58,
  title:
    'Mediator film: a developer copies code between ChatGPT and an editor until midnight; then the AI runs the tests and edits the files itself through Mediator, which refuses to call the task done until it is verified and asks before a force-push.',
  chapters: [
    { t: 0, label: 'The copy-paste loop' },
    { t: 21.2, label: 'Mediator' },
    { t: 25.4, label: 'Hands off' },
    { t: 43, label: 'You stay in charge' },
    { t: 50, label: 'Your AI' },
  ],
}

const HOW: ScrollyStep[] = [
  {
    k: 'Ask',
    h: 'Ask in the chat you already use.',
    p: 'Type what you want, the way you always do: in ChatGPT, Claude, Gemini, Perplexity or Kimi.',
    at: 0,
    focus: [{ x: 225, y: 89, w: 303, h: 54, label: 'You ask, as usual', end: true }],
  },
  {
    k: 'Request',
    h: 'Your AI asks Mediator for a tool.',
    p: 'Instead of telling you what to run, the AI writes one small request: “run the tests”.',
    at: 1,
    focus: [{ x: 12, y: 164, w: 516, h: 79, label: 'The AI’s request' }],
  },
  {
    k: 'Run',
    h: 'Mediator runs it on your computer.',
    p: 'It runs the tests in your project folder and types the result back into the chat, no copying, no pasting.',
    at: 2,
    focus: [
      { x: 257, y: 237, w: 271, h: 86, label: 'Result, typed back', below: true },
      { x: 558, y: 157, w: 314, h: 52, label: 'Ran on your machine', end: true },
    ],
  },
  {
    k: 'Fix',
    h: 'It fixes the bug and proves it.',
    p: 'The AI edits the file and runs the tests again. Mediator only accepts “done” once the new code has actually passed.',
    at: 4,
    focus: [{ x: 558, y: 288, w: 314, h: 74, label: 'Proven, not claimed', end: true }],
  },
  {
    k: 'Your call',
    h: 'Anything risky waits for you.',
    p: 'Something like a force-push asks you first: Allow, or Don’t allow. Dangerous commands never run at all.',
    at: 5,
    focus: [{ x: 558, y: 288, w: 314, h: 180, label: 'You decide', end: true }],
  },
]

/* Short form of docs/23_USER_GUIDE.md in the Mediator repository; keep the two in step. */
const STEPS: GuideStep[] = [
  {
    h: 'Install Mediator',
    body: <p>Open the file you downloaded and follow the installer. It needs no admin rights.</p>,
  },
  {
    h: 'Add your licence key',
    body: (
      <p>
        Open <b>Mediator</b> from the Start menu. It shows a Machine ID that starts with <code>MC-</code>. Send me that ID
        and I will send back a file named <code>license.key</code>. Copy it into the{' '}
        <b>Mediator install folder</b>, which is also in the Start menu, and open Mediator again.
      </p>
    ),
  },
  {
    h: 'Add the browser extension',
    body: (
      <p>
        Open <code>chrome://extensions</code>, turn on <b>Developer mode</b>, click <b>Load unpacked</b> and choose the{' '}
        <code>extension</code> folder inside the install folder.
      </p>
    ),
  },
  {
    h: 'Connect it',
    body: (
      <p>
        Keep the Mediator window open and copy its <b>Token</b>. Click the Mediator icon in the browser, open{' '}
        <b>Connection settings</b>, paste the token and click <b>Save &amp; connect</b>. The token is a password for your
        computer, so never share it.
      </p>
    ),
  },
  {
    h: 'Switch it on in a chat',
    body: (
      <p>
        Open your AI chat and click the Mediator icon. Choose your project next to <b>Folder</b>, turn on{' '}
        <b>Let the AI use your tools here</b> and click <b>Send setup message to the chat</b>. Do this step again for each
        new chat.
      </p>
    ),
  },
  {
    h: 'Ask for the work',
    body: (
      <p>
        “Run the tests and fix whatever fails.” Risky actions wait for your answer. To stop the AI, click{' '}
        <b>Stop agent</b>. To see your files and what the AI changed beside the chat, open <b>Mediator IDE</b> at{' '}
        <code>127.0.0.1:8765/ide</code>.
      </p>
    ),
  },
]

const FAQ = [
  {
    q: 'Do I need to pay for an API?',
    a: 'No. Through the extension, Mediator works inside the chat you already use, on your existing account. MCP clients like Claude Desktop or Cursor bring their own model, as usual.',
  },
  {
    q: 'Does my code leave my machine?',
    a: 'Mediator runs locally and listens on 127.0.0.1 only. What the AI reads goes into your chat, so the chat site receives it, the same as if you had pasted it. Do not use it on files you would not paste there.',
  },
  {
    q: 'Do the chat sites allow this?',
    a: 'Some chat sites restrict automated use in their terms, and an account that breaks them can be limited. Read the terms of the site you use before you start.',
  },
  {
    q: 'Can it wreck my project?',
    a: 'Catastrophic commands are blocked outright, risky ones wait for you, and changes are checkpointed in a shadow git repository you can roll back to. Your own .git is never touched.',
  },
  {
    q: 'What about a repo I do not trust?',
    a: 'Open it as T1 and every write asks first, or T2 and Mediator refuses to start without a sandbox. Anything in its files that looks like instructions to the AI is labelled as untrusted data.',
  },
]

export default function Mediator() {
  return (
    <article className="case-page product-page" style={{ '--accent': '#15803d' } as CSSProperties}>
      <ProductCover
        label="Product 02"
        brand="Mediator"
        title={['Your AI Chat,', 'Now an Agent']}
        what="ChatGPT, Claude, Gemini, right in the tab you already have open. Mediator lets it read your files, run your tests and fix what fails, on your machine, under rules you set. No API key."
        tags={['#MCP', '#Python', '#Local-first']}
        kind="mediator"
        product="Mediator"
        film={FILM}
        action={<DownloadButton />}
      />

      <MetaBand
        items={[
          { k: 'Works with', v: 'ChatGPT · Claude · Gemini · Perplexity · Kimi' },
          { k: 'Runs', v: 'On your machine · 127.0.0.1' },
          { k: 'Model', v: 'None of its own · no API key' },
        ]}
      >
        <p>
          <strong>Mediator</strong> removes the copy-paste between your AI chat and your editor. The AI thinks, Mediator
          orchestrates, your computer executes, and you approve anything risky.
        </p>
      </MetaBand>

      <Moments
        kicker="The problem"
        title={['Four of six steps', 'are you.']}
        lead="The AI does the thinking. You carry text between two windows, for every bug, until well past midnight."
        items={[
          { a: 'Ask the AI', b: 'the AI' },
          { a: 'Copy its code', b: 'you', hot: true },
          { a: 'Paste it into your editor', b: 'you', hot: true },
          { a: 'Run the tests', b: 'you', hot: true },
          { a: 'Copy the error back', b: 'you', hot: true },
          { a: 'Wait for the next try', b: 'the AI' },
        ]}
      />

      <HowItWorks title="Hands off the clipboard." steps={HOW} crop={[0, 0, 540, 560]} render={(step) => <MediatorShow step={step} />} />

      <Download steps={STEPS} />

      <Features
        items={[
          {
            kicker: 'You stay in charge',
            title: ['One policy for', 'every command.'],
            text: 'Every tool call passes the same rules. Safe work just runs, risky work waits for you, catastrophic commands never run, and opening a file outside your project asks you first. Each change is checkpointed for undo.',
            facts: [
              { k: 'pytest tests', v: 'runs' },
              { k: 'pip install · git push --force', v: 'asks you first' },
              { k: 'rm -rf /', v: 'blocked outright' },
            ],
            scene: <PolicyLog />,
          },
          {
            kicker: 'Done has to be true',
            title: ['It can’t just', 'say it’s done.'],
            text: 'Before a task is recorded as finished, Mediator checks the record: were files changed, has anything run since, did it pass. If not, it refuses, with the exact reason and what to do next.',
            facts: [
              { k: 'Edited, never run', v: 'refused' },
              { k: 'Changed after the last run', v: 'refused' },
              { k: 'Tests green on the new code', v: 'done' },
            ],
            scene: <NotDoneYet />,
          },
          {
            kicker: 'Under the hood',
            title: ['Also an MCP server', 'for your editor.'],
            text: 'Files, search, terminals, tests, git and checkpoints: one safety pipeline for all of them. Point Claude Desktop, Cursor or Cline at it and they get the same tools under the same rules.',
            facts: [
              { k: 'Tools', v: '57' },
              { k: 'Tests', v: '2,000+' },
              { k: 'API keys', v: 'none' },
            ],
            scene: <McpConfig />,
          },
        ]}
      />

      <ProductFaq items={FAQ} />

      <ProductCta
        title="Give your AI hands."
        line="Download it for Windows. You need a licence key to run it: send me your Machine ID and I will send you one."
        product="Mediator"
        action={<DownloadButton tone="light" />}
      />

      <NextProduct
        to="/services/privacy-guardian"
        label="Next product"
        brand="Privacy Guardian"
        title={['Lock It From', 'Your Phone']}
        accent="#6d4aff"
      />
    </article>
  )
}
