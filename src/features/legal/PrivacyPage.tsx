import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { profile } from '@/content/profile';
import styles from './PrivacyPage.module.css';

const UPDATED = '28 December 2026';

const sections = [
  { id: 'summary', title: 'In short' },
  { id: 'collect', title: 'What this site collects' },
  { id: 'email', title: 'If you email me' },
  { id: 'third-parties', title: 'Links to other sites' },
  { id: 'client-work', title: 'Client work & confidentiality' },
  { id: 'security', title: 'Security' },
  { id: 'rights', title: 'Your rights' },
  { id: 'changes', title: 'Changes & contact' },
];

/** A plain, readable page on privacy, confidentiality of client work, and security. */
export function PrivacyPage() {
  const navigate = useNavigate();
  const name = `${profile.firstName} ${profile.lastName}`;
  const mail = <a href={`mailto:${profile.email}`}>{profile.email}</a>;

  useEffect(() => {
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previous = { title: document.title, description: description?.content };
    document.title = `Privacy & confidentiality · ${name}`;
    description?.setAttribute(
      'content',
      'How this portfolio handles your data, how client work is shown without exposing confidential information, and how to report a security issue.',
    );
    window.scrollTo(0, 0);
    return () => {
      document.title = previous.title;
      if (previous.description) description?.setAttribute('content', previous.description);
    };
  }, [name]);

  const back = () => (window.history.length > 1 ? navigate(-1) : navigate('/'));

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Link to="/" className={styles.brand}>
          {name}
        </Link>
        <button type="button" className={styles.back} onClick={back}>
          ← Back
        </button>
      </header>

      <main className={styles.main}>
        <p className={styles.label}>Legal</p>
        <h1 className={styles.title}>Privacy &amp; confidentiality</h1>
        <p className={styles.updated}>Last updated {UPDATED}</p>

        <nav className={styles.toc} aria-label="On this page">
          <ol>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <section id="summary" className={styles.section}>
          <h2>In short</h2>
          <ul>
            <li>No cookies, no analytics, no tracking pixels, no ads, no sign-up and no forms.</li>
            <li>I never sell, rent or share personal data, because I don’t collect any.</li>
            <li>
              Work I did for employers and clients is shown only in a form that keeps their
              confidential information private.
            </li>
          </ul>
        </section>

        <section id="collect" className={styles.section}>
          <h2>What this site collects</h2>
          <p>
            This is a personal portfolio of {name} ({profile.location}). It is a static website: it
            has no database, no user accounts and no contact form. Fonts and images are served from
            this site itself, so your browser does not contact font or analytics services when you
            visit.
          </p>
          <p>
            The site is hosted on Vercel. Like any web host, Vercel automatically processes basic
            technical data for every request (such as IP address, browser type, the page requested
            and the time) so it can deliver the site and protect it from abuse. I don’t use that
            data to identify or profile visitors. Vercel’s handling is described in{' '}
            <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noreferrer">
              Vercel’s privacy policy
            </a>
            .
          </p>
        </section>

        <section id="email" className={styles.section}>
          <h2>If you email me</h2>
          <p>
            If you write to {mail}, I receive your name, address and whatever you choose to send. I
            use it only to reply to you, I don’t add you to any mailing list, and I don’t pass it to
            anyone else. Ask me and I’ll delete our conversation.
          </p>
        </section>

        <section id="third-parties" className={styles.section}>
          <h2>Links to other sites</h2>
          <p>
            Some links open other services: LinkedIn, GitHub and X profiles, live project demos, and
            demo videos on Google Drive. They are only loaded if you click them, and their own
            privacy policies apply once you are there.
          </p>
        </section>

        <section id="client-work" className={styles.section}>
          <h2>Client work &amp; confidentiality</h2>
          <p>
            Some projects here, marked <em>Work</em>, were built during my employment for clients of
            my employer. Those projects belong to their owners. I describe my own contribution, and
            I follow these rules when I do:
          </p>
          <ul>
            <li>
              <strong>No client identities.</strong> Client, school and customer names are left out,
              and so are the people who use those products.
            </li>
            <li>
              <strong>No personal data.</strong> Screenshots come from test or demo sessions, and
              any names, email addresses or other personal details are blurred or removed before
              they are published.
            </li>
            <li>
              <strong>No proprietary internals.</strong> I don’t publish source code, prompt text,
              guardrail rules, credentials, API keys, database or hosting details, internal
              hostnames or incident reports.
            </li>
            <li>
              <strong>Results in aggregate.</strong> Numbers such as latency or evaluation scores
              are summaries of my own engineering work, not client business data.
            </li>
            <li>
              <strong>Trademarks.</strong> Product, company and technology names belong to their
              respective owners and are used only to describe the work.
            </li>
          </ul>
          <p>
            If you represent a company whose work appears here and would like something changed or
            removed, email {mail}. I’ll respond promptly and take it down while we talk.
          </p>
        </section>

        <section id="security" className={styles.section}>
          <h2>Security</h2>
          <p>
            The site is served only over HTTPS. Because it is static and stores no visitor data,
            there is nothing here to breach: no logins, no database and no personal records. No
            secrets or keys are shipped in the site’s code.
          </p>
          <p>
            If you find a security issue with this site, please tell me privately at {mail} before
            sharing it publicly. I appreciate responsible disclosure and will credit you if you
            wish.
          </p>
        </section>

        <section id="rights" className={styles.section}>
          <h2>Your rights</h2>
          <p>
            Depending on where you live, laws such as India’s Digital Personal Data Protection Act,
            2023 and the EU/UK GDPR give you the right to ask what personal data I hold about you,
            to correct it, and to have it deleted. In practice the only data I might hold is an
            email you sent me; write to {mail} and I’ll act on your request within 30 days.
          </p>
          <p>This site is not directed at children and does not knowingly collect their data.</p>
        </section>

        <section id="changes" className={styles.section}>
          <h2>Changes &amp; contact</h2>
          <p>
            If this page changes, the date at the top changes with it. Questions about privacy,
            confidentiality or security: {mail}.
          </p>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>
          © {new Date().getFullYear()} {name}
        </span>
        <Link to="/">Back to the portfolio</Link>
      </footer>
    </div>
  );
}
