import Seo from '../components/Seo'
import { CONFIG } from '../config'

function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="container-x max-w-3xl pb-24 pt-36">
      <Seo title={`${title} | IS LOOPX`} />
      <h1 className="font-display text-4xl font-extrabold uppercase">{title}</h1>
      <p className="mt-3 text-sm text-mist">Last updated: December 2026</p>
      <div className="mt-10 space-y-8 text-mist [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-white [&_li]:mt-2 [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
    </article>
  )
}

export function Privacy() {
  return (
    <Page title="Privacy Policy">
      <section><h2>Who we are</h2><p>IS LOOPX is an AI and technology company. You can contact us at <a className="text-emerald underline" href={`mailto:${CONFIG.email}`}>{CONFIG.email}</a>.</p></section>
      <section><h2>What we collect</h2>
        <ul>
          <li>Project inquiries: name, email, optional company, project type and the description you write.</li>
          <li>Feedback: rating, message and optional name and email.</li>
          <li>Assistant chats: the messages you send to the website assistant.</li>
          <li>For spam protection we store a one-way hash of your IP address, never the address itself.</li>
        </ul>
      </section>
      <section><h2>How we use it</h2><p>We use this information only to respond to you, improve our services and protect the site from abuse. We do not sell your data.</p></section>
      <section><h2>Where it is stored</h2><p>Data is stored in a secured database with access limited to authorized IS LOOPX administrators. Assistant messages may be processed by an AI service provider to generate replies.</p></section>
      <section><h2>Your choices</h2><p>To see, correct or delete your data, email us and we will act on your request.</p></section>
    </Page>
  )
}

export function Terms() {
  return (
    <Page title="Terms of Service">
      <section><h2>Use of this website</h2><p>By using this website you agree to use it lawfully and not to attempt to disrupt it, submit spam or access areas you are not authorized to use.</p></section>
      <section><h2>Information provided</h2><p>Content on this site describes IS LOOPX services and projects for general information. Sending an inquiry does not create a contract. Any project is governed by a separate written agreement.</p></section>
      <section><h2>Projects and links</h2><p>Client projects shown belong to their respective owners. Links to third-party sites are provided for convenience and we are not responsible for their content.</p></section>
      <section><h2>AI assistant</h2><p>The website assistant is automated and may make mistakes. It does not provide quotes, contracts or professional advice.</p></section>
      <section><h2>Intellectual property</h2><p>The IS LOOPX name, logo, design and original content are owned by IS LOOPX unless stated otherwise.</p></section>
      <section><h2>Contact</h2><p>Questions about these terms: <a className="text-emerald underline" href={`mailto:${CONFIG.email}`}>{CONFIG.email}</a>.</p></section>
    </Page>
  )
}
