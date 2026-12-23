import { ArrowUpRight, Mail, QrCode, Send, X } from 'lucide-react';
import { CONTACT_INFO } from '../data/portfolioData';
import { getConfiguredContactLinks } from '../studio/portfolioLogic';

interface ContactInvitationCardProps {
  variant?: 'section' | 'modal';
  onClose?: () => void;
}

export function ContactInvitationCard({
  variant = 'section',
  onClose,
}: ContactInvitationCardProps) {
  const configuredLinks = getConfiguredContactLinks(CONTACT_INFO);

  return (
    <div
      className={`border border-[#765C48]/20 bg-[#FDFCF9] ${
        variant === 'modal'
          ? 'w-full max-w-2xl shadow-2xl p-6 sm:p-8'
          : 'rounded-2xl p-8 lg:p-12'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#855E77]">
            Studio Invitation <span aria-hidden="true">·</span> Connect
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#342D36] mt-1">
            {CONTACT_INFO.greeting}
          </h2>
        </div>

        {variant === 'modal' && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Contact Invitation"
            className="p-2 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left: Message & Functional Contact Links */}
        <div className="md:col-span-7 space-y-5">
          <p className="text-sm sm:text-base leading-relaxed text-[#4C434E]">
            {CONTACT_INFO.invitationCopy}
          </p>

          <div className="flex flex-wrap gap-3">
            {CONTACT_INFO.email && (
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#342D36] px-5 py-2.5 text-xs font-medium text-[#F8F3EE] hover:bg-[#251F27] transition-colors"
              >
                <Send className="w-3.5 h-3.5 text-[#E7A2CA]" aria-hidden="true" />
                <span>Send an Email</span>
              </a>
            )}

            {configuredLinks
              .filter((l) => l.id !== 'email')
              .map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#765C48]/30 px-4 py-2.5 text-xs font-medium text-[#342D36] hover:border-[#342D36] transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
          </div>

          <div className="pt-4 border-t border-[#765C48]/15 space-y-1.5 text-xs text-[#765C48]">
            {CONTACT_INFO.email && (
              <p className="flex items-center gap-2 font-mono">
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{CONTACT_INFO.email}</span>
              </p>
            )}
            {(!CONTACT_INFO.linkedinUrl || !CONTACT_INFO.githubUrl || !CONTACT_INFO.instagramUrl) && (
              <p className="text-[11px] text-[#817786]">
                Additional social destinations (LinkedIn, GitHub, Instagram) can be attached in{' '}
                <code className="font-mono text-[#342D36]">src/data/portfolioData.ts</code>.
              </p>
            )}
          </div>
        </div>

        {/* Right: Replaceable QR Code Asset Slot */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-5 rounded-xl border border-[#765C48]/15 bg-[#F8F3EE]">
          {CONTACT_INFO.qrCodeImageSrc ? (
            <img
              src={CONTACT_INFO.qrCodeImageSrc}
              alt="Contact QR Code"
              loading="lazy"
              className="w-40 h-40 object-contain bg-white p-2 border border-[#E2D8CC]"
            />
          ) : (
            <div
              data-testid="contact-qr-placeholder"
              className="w-40 h-40 border-2 border-dashed border-[#A77D98]/55 bg-[#FDFCF9] flex flex-col items-center justify-center p-4 text-center"
            >
              <QrCode className="w-9 h-9 text-[#765C48] mb-2" aria-hidden="true" />
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#342D36]">
                QR Code Slot
              </span>
              <span className="text-[11px] text-[#817786] mt-1 leading-snug">
                Awaiting your QR asset
              </span>
            </div>
          )}
          <p className="text-[11px] text-[#765C48] text-center mt-3 leading-relaxed max-w-[24ch]">
            {CONTACT_INFO.qrCodeImageSrc
              ? 'Scan for direct studio contact'
              : CONTACT_INFO.qrPlaceholderNote}
          </p>
        </div>
      </div>
    </div>
  );
}
