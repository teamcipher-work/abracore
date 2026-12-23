import { useRef } from 'react';
import { Award, Building2, CheckCircle2, Quote, ShieldCheck } from 'lucide-react';
import { LEADERSHIP_CONTENT } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { SplitText } from './motion/SplitText';
import { ScrollHighlightText } from './motion/ScrollHighlightText';

export function LeadershipSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useSectionReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="leadership"
      className="section-py relative z-10 scroll-mt-16 border-t border-[#E5E2DC] bg-[#FAF8F5] text-[#181A1F]"
    >
      <div className="container-fluid">
        <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 md:gap-10 lg:gap-12">
          {/* Left Column: Compact Single-Screen Executive Portrait & Blue Credential Card */}
          <div className="reveal-item mx-auto w-full max-w-md md:sticky md:top-[84px] md:col-span-5 md:max-w-none lg:col-span-4">
            <div className="group overflow-hidden rounded-sm border border-[#0F233C]/15 bg-gradient-to-b from-[#0A192F] to-[#0F233C] text-[#FAF8F5] shadow-[0_24px_60px_-24px_rgba(10,25,47,0.45)]">
              <div className="relative h-[230px] w-full overflow-hidden bg-[#E5E2DC] sm:h-[260px] md:h-[245px] xl:h-[280px]">
                <img
                  src={LEADERSHIP_CONTENT.image}
                  alt={LEADERSHIP_CONTENT.imageAlt}
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="img-vibrant h-full w-full object-cover object-[center_12%] transition-transform duration-700 group-hover:scale-[1.02]"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(10, 25, 47, 0.92) 0%, rgba(10, 25, 47, 0) 100%)',
                  }}
                />
              </div>

              <div className="border-t-2 border-[#E5A93B] p-4 sm:p-5">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C451]">
                  {LEADERSHIP_CONTENT.designation}
                </span>
                <h3 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-[#FAF8F5] sm:text-2xl">
                  {LEADERSHIP_CONTENT.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#D1D9E6] sm:text-sm">
                  {LEADERSHIP_CONTENT.roleTitle}
                </p>

                <dl className="mt-3.5 grid grid-cols-1 gap-2 border-t border-white/15 pt-3.5 min-[360px]:grid-cols-2">
                  {LEADERSHIP_CONTENT.highlights.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-sm border border-white/15 bg-white/[0.06] px-2.5 py-2 backdrop-blur-md transition-colors duration-200 hover:border-[#E5A93B]/55"
                    >
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#E5C168]">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 text-[11px] font-medium leading-snug text-[#FAF8F5]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Real Field & Keynote Strip */}
                <div className="mt-3.5 border-t border-white/15 pt-3.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#E5C168]">
                    <span>On Stage &amp; In the Field</span>
                    <a
                      href="#field-showcase"
                      className="text-[#FAF8F5] underline decoration-[#E5A93B]/60 underline-offset-2 transition-colors hover:text-[#F5C451]"
                    >
                      View all 26 →
                    </a>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {[
                      {
                        src: '/images/leadership-gallery/03-podium-leadership-portrait.webp',
                        alt: 'National Safety Council podium address',
                      },
                      {
                        src: '/images/leadership-gallery/12-hpcl-behavioral-safety-keynote.webp',
                        alt: 'Behavioral Safety at POL Installations keynote',
                      },
                      {
                        src: '/images/leadership-gallery/13-ihfc-international-panel.webp',
                        alt: 'International Hydrogen & Fuel Cell Conference panel',
                      },
                      {
                        src: '/images/leadership-gallery/19-industrial-site-safety-walk.webp',
                        alt: 'On-ground terminal safety walk with engineers',
                      },
                    ].map((thumb) => (
                      <a
                        key={thumb.src}
                        href="#field-showcase"
                        className="group/thumb block aspect-[3/2] overflow-hidden rounded-sm border border-white/15 bg-[#0A192F]"
                      >
                        <img
                          src={thumb.src}
                          alt={thumb.alt}
                          loading="lazy"
                          decoding="async"
                          className="img-vibrant h-full w-full object-cover object-[center_20%] transition-transform duration-300 group-hover/thumb:scale-105"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Highlighted Specialisations, Executive Biography & Philosophy */}
          <div className="@container md:col-span-7 lg:col-span-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0F233C]">
              <Building2 className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
              <span>Director&apos;s Profile — IOCL &amp; OISD Leadership</span>
            </div>

            <SplitText
              text={LEADERSHIP_CONTENT.heading}
              as="h2"
              splitBy="words"
              className="fluid-h2 mt-2 font-display font-bold text-[#181A1F]"
            />
            <div className="reveal-rule mt-3.5 h-[2px] w-14 bg-[#C89D3C]" />

            {/* Areas of Specialisation — Container-Adaptive Priority Grid */}
            <div className="reveal-item mt-5 rounded-sm border border-[#E5E2DC] bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E2DC] pb-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F233C]">
                  <ShieldCheck className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
                  <span>Areas of Specialisation</span>
                </div>
                <span className="rounded-full bg-[#0F233C]/5 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F233C]">
                  Core Advisory Strengths
                </span>
              </div>
              <ul
                aria-label="Director areas of specialisation"
                className="mt-3.5 grid grid-cols-1 gap-2 @md:grid-cols-2 @2xl:grid-cols-3"
              >
                {LEADERSHIP_CONTENT.keyStrengths.map((strength) => (
                  <li
                    key={strength}
                    className="flex items-start gap-2 rounded-sm border border-[#E5E2DC]/80 bg-[#FAF8F5] px-3 py-2 text-xs font-semibold leading-snug text-[#0F233C] transition-colors duration-200 hover:border-[#E5A93B] hover:bg-white"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C89D3C]"
                      aria-hidden="true"
                    />
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Biography Paragraphs with Measure Cap & Scroll-Triggered Key Phrase Highlights */}
            <div className="reveal-item prose-measure mt-6 space-y-3.5 text-[15px] leading-relaxed text-[#3A3F4B] sm:text-base">
              <p>
                Ranjan Srivastava is a distinguished Oil &amp; Gas industry professional and safety
                leader with{' '}
                <ScrollHighlightText tone="gold">
                  nearly four decades of rich and diverse experience
                </ScrollHighlightText>{' '}
                in the Indian petroleum sector, having served in senior leadership positions at{' '}
                <ScrollHighlightText tone="navy">
                  Indian Oil Corporation Limited (IOCL)
                </ScrollHighlightText>{' '}
                and the{' '}
                <ScrollHighlightText tone="navy">
                  Oil Industry Safety Directorate (OISD)
                </ScrollHighlightText>{' '}
                (including Director – Marketing Operations).
              </p>
              <p>
                An engineering graduate in Mechanical Engineering and{' '}
                <ScrollHighlightText tone="gold">Certified Safety Auditor</ScrollHighlightText>, he
                brings deep expertise in industrial safety management, operational risk management,
                safety leadership, regulatory compliance and safety governance frameworks across
                petroleum installations.
              </p>
              <p>
                Throughout his career, he has been actively involved in{' '}
                <ScrollHighlightText tone="navy">
                  executive workshops, internal auditor development, safety assessments and
                  leadership programmes
                </ScrollHighlightText>{' '}
                designed to build the right safety mindsets, operational discipline and
                institutional capabilities across IndianOil, PSU peers and industrial enterprises.
              </p>
              <p>
                At ABRACORE GLOBAL, he brings together nearly 40 years of practical industry insight
                to help organisations strengthen safety management systems, develop competent
                workforces and build{' '}
                <ScrollHighlightText tone="gold">
                  sustainable, ownership-driven safety cultures
                </ScrollHighlightText>
                .
              </p>
            </div>

            {/* Leadership Philosophy Callout */}
            <div className="reveal-item card-elevated-light prose-measure mt-6 rounded-sm border border-[#E5E2DC] border-l-4 border-l-[#E5A93B] bg-gradient-to-r from-white to-[#FAF8F5] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <Quote className="mt-0.5 h-5 w-5 shrink-0 text-[#C89D3C]" aria-hidden="true" />
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F233C]">
                    <Award className="h-3.5 w-3.5 text-[#C89D3C]" aria-hidden="true" />
                    <span>Leadership Philosophy</span>
                  </div>
                  <p className="mt-1.5 font-display text-base font-semibold leading-relaxed text-[#181A1F] sm:text-[17px]">
                    &ldquo;Safety is not merely about compliance; it is about{' '}
                    <ScrollHighlightText tone="gold">
                      leadership, competence, ownership
                    </ScrollHighlightText>{' '}
                    and a commitment shared by everyone in the organisation.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
