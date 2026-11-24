import { getSiteContent } from '@/lib/server/content';
import { PageHeader, Section, TextLink } from '@/components/site/ui';
import { ContactForm } from '@/components/site/ContactForm';
import { CopyButton } from '@/components/site/CopyButton';
import { isEmailAddress } from '@/lib/text';

export const revalidate = 300;

export default async function ContactPage() {
  const site = await getSiteContent();
  const { email, linkedin, github, resume } = site.links;
  // Offer the form only when a recipient is configured; otherwise point to email.
  // (If the email provider itself fails, the API says so and the form shows the email.)
  const formAvailable = isEmailAddress(process.env.CONTACT_EMAIL);

  return (
    <>
      <PageHeader
        label="CONTACT/COMMS"
        title="Contact"
        intro={<p>{email ? 'Email is the quickest way to reach me. You can also use the form below.' : 'Send a message with the form below.'}</p>}
      />

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Section id="direct" title="Direct">
          <div className="panel corners space-y-8 p-6">
            {email && (
              <div className="space-y-3">
                <p className="sys-label">Email</p>
                <p className="break-all font-space text-2xl font-bold text-primary">
                  <a href={`mailto:${email}`} className="underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
                    {email}
                  </a>
                </p>
                <CopyButton text={email} label="Copy address" />
              </div>
            )}
            <ul className="space-y-3">
              {linkedin && (
                <li>
                  <TextLink href={linkedin} external>
                    LinkedIn
                  </TextLink>
                </li>
              )}
              {github && (
                <li>
                  <TextLink href={github} external>
                    GitHub
                  </TextLink>
                </li>
              )}
              {resume && (
                <li>
                  <TextLink href={resume}>Résumé (PDF)</TextLink>
                </li>
              )}
            </ul>
          </div>
        </Section>

        <Section id="message" title="Send a message">
          {formAvailable ? (
            <div className="panel p-6">
              <ContactForm fallbackEmail={email} />
            </div>
          ) : (
            <p className="panel prose-text p-5">
              The contact form is not available right now.
              {email ? (
                <>
                  {' '}
                  Please email{' '}
                  <a href={`mailto:${email}`} className="underline decoration-primary/50 underline-offset-4">
                    {email}
                  </a>{' '}
                  instead.
                </>
              ) : (
                ' Please use LinkedIn or GitHub instead.'
              )}
            </p>
          )}
        </Section>
      </div>
    </>
  );
}
