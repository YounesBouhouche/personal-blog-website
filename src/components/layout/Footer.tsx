import { EnvelopeSimpleIcon, FacebookLogoIcon, GithubLogoIcon, InstagramLogoIcon, LinkedinLogoIcon, LinktreeLogoIcon, TelegramLogoIcon, XLogoIcon } from "@phosphor-icons/react";
import BrandName from "@/components/layout/BrandName";
import PageWrapper from "@/components/layout/PageWrapper";

function SocialIcon({ href, label, Icon }: { href: string; label: string; Icon: React.ElementType }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="inline-block transition-colors hover:text-primary hover:bg-primary/10 p-2">
      <Icon className="size-5" />
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="mt-12 border-t bg-muted/40">
      <PageWrapper className="py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <BrandName />
          <div className="flex items-center gap-3 text-muted-foreground">
            <SocialIcon href="https://github.com/YounesBouhouche" label="GitHub" Icon={GithubLogoIcon} />
            <SocialIcon href="https://x.com/younesb_05" label="Twitter" Icon={XLogoIcon} />
            <SocialIcon href="https://www.facebook.com/younes.y05/" label="Facebook" Icon={FacebookLogoIcon} />
            <SocialIcon href="https://www.instagram.com/younesb_05" label="Instagram" Icon={InstagramLogoIcon} />
            <SocialIcon href="https://www.linkedin.com/in/younesbouh05/" label="LinkedIn" Icon={LinkedinLogoIcon} />
            <SocialIcon href="https://telegram.org" label="Telegram" Icon={TelegramLogoIcon} />
            <SocialIcon href="mailto:younes.bouhouche12@gmail.com" label="Gmail" Icon={EnvelopeSimpleIcon} />
            <SocialIcon href="https://linktr.ee/younes.bouh05" label="Linktree" Icon={LinktreeLogoIcon} />
          </div>
        </div>
      </PageWrapper>
    </footer>
  );
}
