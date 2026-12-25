import { useEffect, useState } from 'react';
import {
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  FileBadge2,
  FileText,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import { LEADERSHIP_GALLERY } from '../data/abracoreContent';

interface OfficialDocument {
  id: string;
  category: string;
  title: string;
  issuer: string;
  subtitle: string;
  pdfUrl: string;
  downloadName: string;
  badge: string;
  highlights: Array<{ label: string; value: string; mono?: boolean }>;
  note: string;
}

const OFFICIAL_DOCUMENTS: OfficialDocument[] = [
  {
    id: 'incorporation',
    category: 'Statutory Corporate Registration',
    title: 'Certificate of Incorporation',
    issuer: 'Ministry of Corporate Affairs, Government of India',
    subtitle:
      'Issued by the Central Registration Centre (Registrar of Companies, Manesar) under the Companies Act, 2013.',
    pdfUrl: '/documents/letter-of-incorporation.pdf',
    downloadName: 'Abracore-Global-Certificate-of-Incorporation.pdf',
    badge: 'MCA Registered',
    highlights: [
      { label: 'Legal Entity Name', value: 'ABRACORE GLOBAL (OPC) PRIVATE LIMITED' },
      { label: 'Corporate Identity Number (CIN)', value: 'U70200UW2026OPC262196', mono: true },
      { label: 'Date of Incorporation', value: '09 December 2026' },
      { label: 'PAN', value: 'ABHCA4551F', mono: true },
      { label: 'TAN', value: 'MRTA32995E', mono: true },
      { label: 'Issuing Office', value: 'Registrar of Companies, CRC Manesar' },
    ],
    note: 'Registered Mailing Address: C-301 Indosam75 Near JM, Aroma Society Sec 75, Noida, Gautam Buddha Nagar - 201301, Uttar Pradesh.',
  },
  {
    id: 'iso-45001',
    category: 'International Safety Audit Accreditation',
    title: 'CQI & IRCA Certified ISO 45001:2018 Lead Auditor',
    issuer: 'BSI Training Academy (By Royal Charter)',
    subtitle:
      'Certificate of Achievement awarded to Sh. Ranjan Srivastava upon passing the CQI and IRCA Certified ISO 45001:2018 Lead Auditor Training Course (PR357).',
    pdfUrl: '/documents/iso-45001-lead-auditor-ranjan-srivastava.pdf',
    downloadName: 'Sh-Ranjan-Srivastava-ISO-45001-Lead-Auditor-Certificate.pdf',
    badge: 'CQI & IRCA Certified',
    highlights: [
      { label: 'Awarded To', value: 'Sh. Ranjan Srivastava' },
      { label: 'Certificate Number', value: 'ENR-01148777', mono: true },
      { label: 'CQI ID', value: '424135', mono: true },
      { label: 'Course Number', value: '1946 (PR357)' },
      { label: 'Training Period', value: '25 Jul 2022 – 29 Jul 2022' },
      { label: 'Signatory', value: 'Nagendra Venkobarao, Head Training – BSI India' },
    ],
    note: 'Valid for 5 years from the date of issue for registering as an auditor with CQI and IRCA.',
  },
];

const RECOGNITIONS = LEADERSHIP_GALLERY.filter((item) => item.category === 'esg-recognition');

export function AchievementsPage() {
  const [previewDoc, setPreviewDoc] = useState<OfficialDocument | null>(null);

  useEffect(() => {
    if (!previewDoc) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewDoc(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewDoc]);

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title="Achievements, Certifications & Corporate Credentials | ABRACORE GLOBAL"
        description="Verified corporate incorporation credentials, ISO 45001:2018 Lead Auditor certification, and PSU leadership recognitions of ABRACORE GLOBAL PRIVATE LIMITED."
        canonicalPath="/achievements"
        activeNav="/achievements"
        eyebrow="Achievements & Certificates"
        heading="Verified Credentials, Certifications & Recognitions"
        subtitle="Official statutory registrations, international HSE audit qualifications, and industry honours reflecting ABRACORE GLOBAL's governance and leadership pedigree."
      >
        {/* Summary Strip */}
        <section className="border-b border-[#E5E2DC] bg-white py-8">
          <div className="container-fluid">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#0F233C] text-[#F5C451]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A741E]">
                    MCA Incorporated
                  </div>
                  <div className="mt-0.5 font-display text-sm font-bold text-[#0F233C]">
                    CIN: U70200UW2026OPC262196
                  </div>
                  <p className="mt-0.5 text-xs text-[#3A3F4B]">
                    Incorporated under the Companies Act, 2013
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#0F233C] text-[#F5C451]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A741E]">
                    BSI • CQI &amp; IRCA
                  </div>
                  <div className="mt-0.5 font-display text-sm font-bold text-[#0F233C]">
                    ISO 45001:2018 Lead Auditor
                  </div>
                  <p className="mt-0.5 text-xs text-[#3A3F4B]">
                    Certificate ENR-01148777 • CQI ID 424135
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#0F233C] text-[#F5C451]">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A741E]">
                    PSU &amp; Industry Honours
                  </div>
                  <div className="mt-0.5 font-display text-sm font-bold text-[#0F233C]">
                    ~40 Years Oil &amp; Gas Leadership
                  </div>
                  <p className="mt-0.5 text-xs text-[#3A3F4B]">
                    National Safety Conclaves &amp; Terminal Felicitations
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Official Certificates & Statutory Documents */}
        <section className="section-py bg-[#FAF8F5]">
          <div className="container-fluid space-y-8">
            <div className="max-w-3xl">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A741E]">
                Official Documentation
              </span>
              <h2 className="fluid-h2 mt-2 font-display font-bold text-[#0F233C]">
                Statutory &amp; Accreditation Certificates
              </h2>
              <p className="prose-measure mt-3 text-sm leading-relaxed text-[#3A3F4B] sm:text-base">
                Inspect verified registration and auditor qualification records issued to ABRACORE
                GLOBAL and its founding leadership.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {OFFICIAL_DOCUMENTS.map((doc) => (
                <article
                  key={doc.id}
                  className="card-elevated-light flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-6 sm:p-7"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E2DC] pb-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-[#0F233C] text-[#F5C451]">
                          <FileBadge2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9A741E]">
                            {doc.category}
                          </div>
                          <h3 className="mt-0.5 font-display text-lg font-bold text-[#0F233C] sm:text-xl">
                            {doc.title}
                          </h3>
                          <div className="mt-0.5 text-xs font-medium text-[#3A3F4B]">
                            {doc.issuer}
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-900">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        <span>{doc.badge}</span>
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#3A3F4B]">{doc.subtitle}</p>

                    <dl className="mt-5 grid grid-cols-1 gap-3 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-4 sm:grid-cols-2">
                      {doc.highlights.map((item) => (
                        <div key={item.label} className="min-w-0">
                          <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#3A3F4B]">
                            {item.label}
                          </dt>
                          <dd
                            className={`mt-0.5 break-words text-xs font-bold text-[#0F233C] sm:text-sm ${
                              item.mono ? 'font-mono' : ''
                            }`}
                          >
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#3A3F4B]">
                      {doc.id === 'incorporation' ? (
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C89D3C]" aria-hidden="true" />
                      ) : (
                        <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C89D3C]" aria-hidden="true" />
                      )}
                      <span>{doc.note}</span>
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#E5E2DC] pt-4">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="btn-gold-sheen inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold text-[#0F233C] sm:flex-initial"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      <span>View Certificate</span>
                    </button>

                    <a
                      href={doc.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F233C] transition-colors hover:border-[#0F233C]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#C89D3C]" aria-hidden="true" />
                      <span>Open PDF</span>
                    </a>

                    <a
                      href={doc.pdfUrl}
                      download={doc.downloadName}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2.5 text-xs font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#C89D3C]" aria-hidden="true" />
                      <span>Download</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Industry & PSU Recognitions */}
        <section className="section-py border-t border-[#E5E2DC] bg-white">
          <div className="container-fluid space-y-8">
            <div className="max-w-3xl">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A741E]">
                Leadership Milestones
              </span>
              <h2 className="fluid-h2 mt-2 font-display font-bold text-[#0F233C]">
                Industry Recognitions &amp; Executive Honours
              </h2>
              <p className="prose-measure mt-3 text-sm leading-relaxed text-[#3A3F4B] sm:text-base">
                Selected felicitations and national safety conclave honours recognising decades of
                contribution to Indian petroleum and industrial safety culture.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {RECOGNITIONS.map((item) => (
                <article
                  key={item.id}
                  className="card-elevated-light overflow-hidden rounded-sm border border-[#E5E2DC] bg-[#FAF8F5]"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#0F233C]">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      style={
                        item.objectPosition ? { objectPosition: item.objectPosition } : undefined
                      }
                      className="img-vibrant h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-sm border border-[#C89D3C]/40 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9A741E]">
                        {item.orgBadge}
                      </span>
                      <span className="text-[11px] font-medium text-[#3A3F4B]">{item.location}</span>
                    </div>
                    <h3 className="mt-2 font-display text-sm font-bold text-[#0F233C]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#3A3F4B]">{item.caption}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </SubpageLayout>

      {/* PDF Certificate Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0A192F]/80 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-preview-title"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-sm border border-[#E5E2DC] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#E5E2DC] bg-[#0F233C] px-4 py-3 text-[#FAF8F5] sm:px-6">
              <div className="min-w-0">
                <h2
                  id="certificate-preview-title"
                  className="truncate font-display text-sm font-bold sm:text-base"
                >
                  {previewDoc.title}
                </h2>
                <p className="truncate text-[11px] text-[#D1D9E6]">{previewDoc.issuer}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={previewDoc.pdfUrl}
                  download={previewDoc.downloadName}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-white/20 bg-[#173152] px-3 py-1.5 text-xs font-semibold text-[#FAF8F5] hover:border-[#C89D3C]"
                >
                  <Download className="h-3.5 w-3.5 text-[#F5C451]" aria-hidden="true" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-white/20 text-[#FAF8F5] hover:border-[#C89D3C]"
                  aria-label="Close certificate preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 bg-[#F3EFE8]">
              <iframe
                src={previewDoc.pdfUrl}
                title={previewDoc.title}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </MotionConfig>
  );
}
