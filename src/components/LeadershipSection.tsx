import { useRef } from 'react';
import { Award, Building2, Quote, ShieldCheck } from 'lucide-react';
import { LEADERSHIP_CONTENT } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { SplitText } from './motion/SplitText';

export function LeadershipSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useSectionReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="leadership"
      className="relative z-10 border-t border-[#E5E2DC] bg-[#FAF8F5] py-20 text-[#181A1F] sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Executive Portrait & Credential Summary Card */}
          <div className="reveal-item lg:col-span-5">
            <div className="group overflow-hidden rounded-sm border border-[#0F233C]/15 bg-gradient-to-b from-[#0A192F] to-[#0F233C] text-[#FAF8F5] shadow-[0_24px_60px_-24px_rgba(10,25,47,0.45)]">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E5E2DC]">
                <img
                  src={LEADERSHIP_CONTENT.image}
                  alt={LEADERSHIP_CONTENT.imageAlt}
                  loading="lazy"
                  className="img-vibrant h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(10, 25, 47, 0.88) 0%, rgba(10, 25, 47, 0) 100%)',
                  }}
                />
              </div>

              <div className="border-t-2 border-[#E5A93B] p-6 sm:p-7">
                <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#F5C451]">
                  {LEADERSHIP_CONTENT.designation}
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-[#FAF8F5]">
                  {LEADERSHIP_CONTENT.name}
                </h3>
                <p className="mt-1 text-sm text-[#D1D9E6]">{LEADERSHIP_CONTENT.roleTitle}</p>

                <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-white/15 pt-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {LEADERSHIP_CONTENT.highlights.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-sm border border-white/15 bg-white/[0.05] px-3.5 py-2.5 backdrop-blur-md transition-colors duration-200 hover:border-[#E5A93B]/45"
                    >
                      <dt className="text-[11px] font-medium uppercase tracking-wider text-[#38BDF8]">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 text-xs font-medium leading-snug text-[#FAF8F5]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {/* Right Column: Biography, Key Strengths & Leadership Philosophy */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0F233C]">
              <Building2 className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
              <span>Executive Leadership</span>
            </div>

            <SplitText
              text={LEADERSHIP_CONTENT.heading}
              as="h2"
              splitBy="words"
              className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-[#181A1F] sm:text-4xl lg:text-[2.6rem] lg:leading-[1.1]"
            />
            <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />

            {/* Key Strengths */}
            <div className="reveal-item mt-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3A3F4B]">
                <ShieldCheck className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
                <span>Key Strengths</span>
              </div>
              <ul
                aria-label="Director key strengths"
                className="mt-3 flex flex-wrap gap-2"
              >
                {LEADERSHIP_CONTENT.keyStrengths.map((strength) => (
                  <li
                    key={strength}
                    className="card-elevated-light rounded-sm border border-[#E5E2DC] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F233C] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E5A93B]"
                  >
                    {strength}
                  </li>
                ))}
              </ul>
            </div>

            {/* Biography Paragraphs */}
            <div className="reveal-item mt-7 space-y-4 text-base leading-relaxed text-[#3A3F4B]">
              {LEADERSHIP_CONTENT.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {/* Leadership Philosophy Callout */}
            <div className="reveal-item card-elevated-light mt-7 rounded-sm border border-[#E5E2DC] border-l-4 border-l-[#E5A93B] bg-white p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <Quote className="mt-0.5 h-5 w-5 shrink-0 text-[#C89D3C]" aria-hidden="true" />
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F233C]">
                    <Award className="h-3.5 w-3.5 text-[#C89D3C]" aria-hidden="true" />
                    <span>Leadership Philosophy</span>
                  </div>
                  <p className="mt-1.5 font-display text-base font-medium leading-relaxed text-[#181A1F]">
                    {LEADERSHIP_CONTENT.philosophy}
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
