import { CopyEmail } from "@/components/ui/copy-email";
import { SectionShell } from "@/components/ui/section-shell";
import { siteConfig } from "@/config/site";
import { activeSocials } from "@/constants/socials";
import { ContactForm } from "./contact-form";

export function Contact() {
  return (
    <SectionShell id="contact" index="05" label="Contact" title="Let's build something *fast*">
      <p className="-mt-6 mb-12 text-lead text-slate">
        Open to freelance engineering, product design collaborations, and full-time roles. Feel free to
        connect or send a message directly.
      </p>

      <p className="mb-6 font-mono text-meta text-slate">Click to copy my email</p>
      <CopyEmail email={siteConfig.email} />

      <div className="mt-16 max-w-2xl">
        <p className="mb-8 font-mono text-meta text-slate">Or send a brief</p>
        <ContactForm />
      </div>

      <div className="mt-16 flex flex-wrap gap-x-8 gap-y-3 font-mono text-meta text-slate">
        {activeSocials.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="magnetic"
            className="transition-colors hover:text-accent"
          >
            {s.label} ↗
          </a>
        ))}
      </div>
    </SectionShell>
  );
}