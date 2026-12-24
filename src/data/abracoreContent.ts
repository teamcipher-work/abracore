const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export interface VerticalGalleryItem {
  label: string;
  image: string;
  alt: string;
}

export interface BusinessVertical {
  id: string;
  index: string;
  letter: string;
  shortLabel: string;
  title: string;
  tagline: string;
  standardFocus: string;
  summary: string;
  approachNote?: string;
  services: string[];
  image: string;
  imageAlt: string;
  accentHex: string;
  accentName: 'emerald' | 'amber' | 'cyan' | 'indigo';
  gallery: VerticalGalleryItem[];
}

export interface IndustrySector {
  id: string;
  name: string;
  context: string;
  focusArea: string;
  previewImage: string;
  previewAlt: string;
}

export interface ApproachStep {
  step: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface Differentiator {
  title: string;
  description: string;
}

export interface PartnershipCorridor {
  id: string;
  region: string;
  hubCity: string;
  focus: string;
  transferDetail: string;
  coords: { x: number; y: number };
}

const SITE_URL = (
  import.meta.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://abracoreglobal.com'
).replace(/\/+$/, '');

export const COMPANY = {
  name: 'ABRACORE GLOBAL PRIVATE LIMITED',
  shortName: 'Abracore Global',
  tagline: 'Building Safer Industries. Enabling Smarter Operations. Delivering Sustainable Solutions.',
  subTagline: 'Advancing Safety. Strengthening Competence. Enabling Excellence.',
  email: import.meta.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'info@abracoreglobal.com',
  phone: import.meta.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || '+(91) 9417200924',
  office:
    import.meta.env.NEXT_PUBLIC_CONTACT_OFFICE?.trim() ||
    'Regd. Office: C-301, INDOSAM, Sector-75, Noida-201301',
  website: SITE_URL,
  copyright: '© 2026 ABRACORE GLOBAL PRIVATE LIMITED. All Rights Reserved.',
};

export const HERO_CONTENT = {
  headline: 'Safety Training, Safety Culture & HSE Leadership Solutions',
  headlinePrefix: 'Safety Training,',
  headlineHighlight: 'Safety Culture & HSE Leadership Solutions',
  headlineLines: ['Safety Training,', 'Safety Culture &', 'HSE Leadership Solutions'],
  description:
    'ABRACORE GLOBAL PRIVATE LIMITED is an Indian safety advisory and capability-building organisation empowering industrial enterprises through customised HSE training, behaviour-based safety culture transformation, executive safety leadership workshops, and independent safety audits.',
  subDescription:
    'Combining nearly four decades of hands-on Oil & Gas leadership with practical behavioural methodologies, we help organisations build competent workforces, strengthen safety governance, and sustain zero-harm operations—supported by digital safety enablers and select technical advisory.',
  video: asset('videos/hero-refinery-loop.mp4'),
  image: asset('images/leadership-gallery/12-hpcl-behavioral-safety-keynote.webp'),
  imageAlt: 'Mr. Ranjan Srivastava leading an executive workshop on Behavioral Safety at POL Installations',
  commandMetrics: [
    { value: 4, suffix: '', label: 'Safety-First Engagement Pillars' },
    { value: 13, suffix: '', label: 'Key HSE & Leadership Training Areas' },
    { value: 11, suffix: '', label: 'Safety Audit & HSE Assurance Services' },
    { value: 9, suffix: '', label: 'Target Industrial & PSU Sectors' },
  ],
  commitments: [
    'Safety culture transformation',
    'Competency & training excellence',
    'Visible safety leadership',
    'Independent HSE assurance',
    'Customer-focused execution',
  ],
};

export const ABOUT_CONTENT = {
  heading: 'About Abracore Global',
  leadStatement:
    'Building Safer Industries Through Expertise, Innovation and Excellence.',
  expertiseHeading: 'Core Advisory & Leadership Expertise',
  expertiseAreas: [
    'Safety leadership and development of safety culture',
    'HSE training, capacity building and competency development',
    'Safety audits, system audits and compliance assessments',
    'Behaviour-based safety and attitudinal transformation',
    'Oil & Gas installation safety and operational risk management',
    'Safety management systems and implementation of best practices',
    'Leadership workshops for senior management, executives & operational personnel',
  ],
  pillars: ['Safety.', 'Innovation.', 'Excellence.'],
  paragraphs: [
    'ABRACORE GLOBAL is a professional consultancy and capability-building organisation focused on advancing industrial safety, workforce competency, proactive safety culture and operational excellence.',
    'A key strength of ABRACORE GLOBAL lies in combining nearly four decades of hands-on petroleum leadership with contemporary approaches to safety management. We believe safety excellence goes beyond compliance with standards and procedures—it requires visible leadership commitment, competent people, proactive risk management and a deeply embedded safety culture.',
    'We partner with organisations across Oil & Gas, Petroleum, Energy, Infrastructure, Manufacturing and allied industrial sectors to identify risks, strengthen systems, develop capabilities and achieve measurable improvements in safety performance.',
  ],
  commitmentStatement:
    'To help organisations move beyond compliance towards a proactive, preventive and sustainable culture of safety, operational excellence and continuous improvement.',
  video: asset('videos/about-engineering-loop.mp4'),
  image: asset('images/leadership-gallery/11-behavioral-safety-auditorium.webp'),
  imageAlt: 'Mr. Ranjan Srivastava addressing senior oil & gas leaders on Behavioral Safety at POL Installations',
  secondaryImage: asset('images/leadership-gallery/15-iocl-frontline-safety-briefing.webp'),
  secondaryAlt: 'Interactive IndianOil safety briefing with frontline engineers in protective coveralls',
};

export const LEADERSHIP_CONTENT = {
  heading: 'Leadership & Industry Expertise',
  name: 'Mr. Ranjan Srivastava',
  designation: 'Director',
  roleTitle: 'Director – ABRACORE GLOBAL PRIVATE LIMITED',
  image: asset('images/ranjan-srivastava.jpg'),
  imageAlt: 'Mr. Ranjan Srivastava, Director of ABRACORE GLOBAL PRIVATE LIMITED',
  highlights: [
    { label: 'Experience', value: 'Nearly 4 Decades in Oil & Gas' },
    { label: 'Former Role', value: 'Senior Leadership at IOCL & OISD' },
    { label: 'Credentials', value: 'Mechanical Engg. & Certified Auditor' },
    { label: 'Core Focus', value: 'Safety Culture, Training & Governance' },
  ],
  keyStrengths: [
    'Safety Culture Development & Transformation',
    'HSE Leadership & Organisational Excellence',
    'Safety Audits & Management System Assessments',
    'Training, Capacity Building & Competency',
    'Internal Auditor Training & Development',
    'Oil & Gas Installation Safety',
    'Risk Assessment & Incident Prevention',
    'Regulatory Compliance & Safety Governance',
    'Behaviour-Based Safety & Workforce Engagement',
  ],
  paragraphs: [
    'Ranjan Srivastava is a distinguished Oil & Gas industry professional and safety leader with nearly four decades of rich and diverse experience in the Indian petroleum sector, having served in senior leadership positions at Indian Oil Corporation Limited (IOCL) and the Oil Industry Safety Directorate (OISD) (including Director – Marketing Operations).',
    'An engineering graduate in Mechanical Engineering and Certified Safety Auditor, he brings deep expertise in industrial safety management, operational risk management, safety leadership, regulatory compliance and safety governance frameworks across petroleum installations.',
    'Throughout his career, he has been actively involved in executive workshops, internal auditor development, safety assessments and leadership programmes designed to build right safety mindsets, operational discipline and institutional capabilities across IndianOil, PSU peers and industrial enterprises.',
    'At ABRACORE GLOBAL, he brings together nearly 40 years of practical industry insight to help organisations strengthen safety management systems, develop competent workforces and build sustainable, ownership-driven safety cultures.',
  ],
  philosophy:
    'Safety is not merely about compliance; it is about leadership, competence, ownership and a commitment shared by everyone in the organisation.',
};

export const PHILOSOPHY_BANNER = {
  headline: 'Advancing Safety. Strengthening Competence. Enabling Excellence.',
  subCopy:
    'Empowering industries through leadership coaching, behaviour-based safety transformation, independent HSE assurance, and integrated solutions.',
  image: asset('images/showcase/oilfield-safety-dusk.webp'),
  imageAlt: 'Oilfield safety specialist reviewing digital compliance controls at dusk',
};

export const BUSINESS_VERTICALS: BusinessVertical[] = [
  {
    id: 'vertical-training',
    index: '01',
    letter: 'A',
    shortLabel: 'Safety Training & Capacity',
    title: 'Safety Training & Capacity Building',
    tagline: 'Developing Competent People. Strengthening Safety Leadership. Creating Safer Workplaces.',
    standardFocus: '13 Practical Modules • Boardroom to Frontline',
    summary:
      'Customised HSE training and capacity-building programmes—including Executive HSE Leadership Workshops, Internal Safety Auditor Training, Behaviour-Based Safety, PTW & JSA, Process Safety Management, Fire & Emergency, Contractor Safety, and Road Safety.',
    approachNote:
      'Interactive learning built around practical case studies, group exercises, and real-life industrial experience for board members, senior management, executives, supervisors, contractors, and frontline personnel.',
    services: [
      'HSE Leadership and Safety Leadership Development',
      'Internal Safety Auditor Training & Audit Techniques',
      'Safety Culture and Behaviour-Based Safety (BBS)',
      'Permit to Work (PTW) and Job Safety Analysis (JSA)',
      'Process Safety Management & Risk Assessment',
      'Fire, Emergency, Contractor & Road Safety',
      'Incident Investigation and Root Cause Analysis',
      'Safety Induction and Workforce Awareness',
    ],
    image: asset('images/leadership-gallery/10-oisd-train-the-auditors-dais.webp'),
    imageAlt: 'OISD Workshop on Train the Auditors for POL Terminals and Depots',
    accentHex: '#10B981',
    accentName: 'emerald',
    gallery: [
      {
        label: 'OISD Train the Auditors',
        image: asset('images/leadership-gallery/10-oisd-train-the-auditors-dais.webp'),
        alt: 'OISD Workshop on Train the Auditors for POL Terminals and Depots featuring Ranjan Srivastava',
      },
      {
        label: 'BPCL Suraksha Hall Session',
        image: asset('images/leadership-gallery/02-bpcl-suraksha-hall-workshop.webp'),
        alt: 'Full-capacity safety training workshop inside BPCL Suraksha Hall',
      },
      {
        label: 'Behavioral Safety Keynote',
        image: asset('images/leadership-gallery/12-hpcl-behavioral-safety-keynote.webp'),
        alt: 'Keynote session on Behavioral Safety at POL Installations',
      },
    ],
  },
  {
    id: 'vertical-culture',
    index: '02',
    letter: 'B',
    shortLabel: 'Safety Culture & BBS',
    title: 'Safety Culture Assessment & Transformation',
    tagline: 'Transforming Safety from a Compliance Requirement into an Organisational Value.',
    standardFocus: 'Assess • Analyse • Improve • Transform • Monitor',
    summary:
      'Structured 5-step safety culture transformation combining safety climate surveys, employee perception studies, leadership commitment assessments, and Behaviour-Based Safety (BBS) programmes.',
    approachNote:
      'Our 5-step methodology (Assess → Analyse → Improve → Transform → Monitor) embeds shared safety ownership across leadership, supervisors, and frontline teams.',
    services: [
      'Safety Culture Assessment and Maturity Evaluation',
      'Safety Climate Surveys and Employee Perception Studies',
      'Leadership Commitment and Safety Ownership Assessment',
      'Behaviour-Based Safety (BBS) Programmes',
      'Identification of Organisational and Attitudinal Gaps',
      'Safety Culture Improvement Roadmaps',
      'Workforce Engagement and Safety Communication',
      'Safety Performance Indicators & Periodic Reviews',
    ],
    image: asset('images/leadership-gallery/15-iocl-frontline-safety-briefing.webp'),
    imageAlt: 'Interactive IndianOil safety briefing with frontline personnel in protective coveralls',
    accentHex: '#F59E0B',
    accentName: 'amber',
    gallery: [
      {
        label: 'Frontline Safety Briefing',
        image: asset('images/leadership-gallery/15-iocl-frontline-safety-briefing.webp'),
        alt: 'Frontline IndianOil operations and safety team during culture briefing',
      },
      {
        label: 'Executive HSE Auditorium',
        image: asset('images/leadership-gallery/11-behavioral-safety-auditorium.webp'),
        alt: 'Senior leadership interactive session on Behavioral Safety at POL Installations',
      },
      {
        label: 'On-Site Safety Walk',
        image: asset('images/leadership-gallery/19-industrial-site-safety-walk.webp'),
        alt: 'Senior leadership engaging frontline teams during a terminal safety walk',
      },
    ],
  },
  {
    id: 'vertical-audits',
    index: '03',
    letter: 'C',
    shortLabel: 'Safety Audits & Assurance',
    title: 'Safety Audits & HSE Assurance',
    tagline: 'Independent Assessment. Practical Insights. Measurable Improvement.',
    standardFocus: 'OISD • ISO 45001 • Installation & Contractor Audits',
    summary:
      'Independent HSE Management System audits, Oil & Gas installation reviews, petroleum storage & distribution audits, fire safety, PTW, and contractor safety audits with practical CAPA roadmaps.',
    approachNote:
      'Risk-based, objective assessments designed for IndianOil, BPCL, HPCL, GAIL, ONGC, private energy companies, and industrial enterprises.',
    services: [
      'Comprehensive HSE Management System Audits',
      'Safety Audits of Oil & Gas Installations',
      'Petroleum Storage and Distribution Facility Audits',
      'Fire, Process Safety & Operational Safety Reviews',
      'Permit to Work (PTW) & Emergency Readiness Audits',
      'Contractor Safety Audits & Regulatory Gap Assessments',
      'Corrective & Preventive Action (CAPA) Monitoring',
      'Safety Management System (SMS) & HAZOP Support',
    ],
    image: asset('images/leadership-gallery/23-iocl-meerut-review-meeting.webp'),
    imageAlt: 'Executive safety and operational review meeting at IOCL Meerut Terminal',
    accentHex: '#06B6D4',
    accentName: 'cyan',
    gallery: [
      {
        label: 'Terminal Assurance Review',
        image: asset('images/leadership-gallery/23-iocl-meerut-review-meeting.webp'),
        alt: 'Executive safety and operational review meeting at IOCL Meerut Terminal',
      },
      {
        label: 'Roundtable Audit Assessment',
        image: asset('images/leadership-gallery/16-plant-audit-roundtable.webp'),
        alt: 'On-site HSE compliance and leadership audit roundtable',
      },
      {
        label: 'OISD & NSC Stage Address',
        image: asset('images/leadership-gallery/04-oisd-iocl-nsc-stage.webp'),
        alt: 'National Safety Council and OISD leadership stage with IndianOil dignitaries',
      },
    ],
  },
  {
    id: 'vertical-enablers',
    index: '04',
    letter: 'D',
    shortLabel: 'Digital & Technical Enablers',
    title: 'Safety Technology, Digital Enablers & Select Technical Support',
    tagline: 'Digital Safety Tools & Select Technical Advisory Supporting Sustainable HSE Outcomes.',
    standardFocus: 'AI/IoT Monitoring • Digital SMS • Fire & Gas Tech',
    summary:
      'Complementary digital safety enablers—AI/IoT risk monitoring, digital safety management systems, fire & gas detection representation—alongside select technical and safety-aligned project advisory.',
    services: [
      'AI-enabled & IoT-based safety monitoring',
      'Digital safety management systems (SMS)',
      'Real-time risk monitoring & drone inspection enablers',
      'Fire & gas detection technology representation',
      'Industrial safety equipment sourcing',
      'Select technical & safety-aligned project advisory',
    ],
    image: asset('images/showcase/control-room-assurance.webp'),
    imageAlt: 'Control room specialists monitoring integrated digital safety and telemetry displays',
    accentHex: '#3B82F6',
    accentName: 'indigo',
    gallery: [
      {
        label: 'Control Room Assurance',
        image: asset('images/showcase/control-room-assurance.webp'),
        alt: 'Plant operators reviewing distributed control room safety telemetry',
      },
      {
        label: 'AI PPE & Risk Monitoring',
        image: asset('images/showcase/ai-ppe-compliance-monitoring.webp'),
        alt: 'AI-enabled PPE compliance and hazard monitoring across plant operations',
      },
      {
        label: 'Gas Detection Monitoring',
        image: asset('images/showcase/gas-detector-beacon-closeup.webp'),
        alt: 'Fixed industrial gas transmitter paired with visual warning beacon',
      },
    ],
  },
];

export const SAFETY_CULTURE_METHODOLOGY: ApproachStep[] = [
  {
    step: '01',
    title: 'Assess',
    description:
      'Evaluate the prevailing safety culture through surveys, interviews, observations and document reviews.',
    deliverable: 'Culture & Observation Baseline',
  },
  {
    step: '02',
    title: 'Analyse',
    description:
      'Identify gaps in leadership, systems, behaviours, communication and workforce participation.',
    deliverable: 'Gap & Behavioural Diagnostics',
  },
  {
    step: '03',
    title: 'Improve',
    description:
      'Develop organisation-specific action plans and targeted interventions.',
    deliverable: 'Tailored Action Plans',
  },
  {
    step: '04',
    title: 'Transform',
    description:
      'Facilitate leadership engagement, training and behavioural improvement.',
    deliverable: 'Leadership & Behavioural Rollout',
  },
  {
    step: '05',
    title: 'Monitor',
    description:
      'Measure progress through defined indicators and periodic assessments.',
    deliverable: 'Periodic Reviews & Indicators',
  },
];

export const SPECIALISED_PRACTICES: BusinessVertical[] = [
  {
    id: 'practice-training',
    index: '01',
    letter: 'T',
    shortLabel: 'Training & Capacity Building',
    title: 'Training & Capacity Building',
    tagline: 'Developing Competent People. Strengthening Safety Leadership. Creating Safer Workplaces.',
    standardFocus: 'Interactive Learning • Case Studies • Board to Frontline',
    summary:
      'ABRACORE GLOBAL provides specialised training and capacity-building programmes designed to enhance safety awareness, technical competency and leadership effectiveness across industrial organisations. Our programmes are developed around practical industry experience, applicable safety standards, operational challenges and organisational requirements.',
    approachNote:
      'We emphasise interactive learning, practical case studies, group exercises, real-life industrial experiences and application-oriented training. Programmes can be customised for board members, senior management, executives, safety professionals, supervisors, contractors and frontline personnel.',
    services: [
      'HSE Leadership and Safety Leadership Development',
      'Safety Culture and Behaviour-Based Safety',
      'Safety Management Systems and Implementation',
      'Internal Safety Auditor Training',
      'HSE Auditing Skills and Audit Techniques',
      'Process Safety Management',
      'Risk Assessment and Hazard Identification',
      'Permit to Work and Job Safety Analysis',
      'Fire and Industrial Emergency Management',
      'Contractor Safety Management',
      'Road and Transportation Safety',
      'Incident Investigation and Root Cause Analysis',
      'Safety Induction and Workforce Awareness',
    ],
    image: asset('images/leadership-gallery/10-oisd-train-the-auditors-dais.webp'),
    imageAlt: 'OISD Workshop on Train the Auditors for POL Terminals and Depots',
    accentHex: '#10B981',
    accentName: 'emerald',
    gallery: [
      {
        label: 'OISD Train the Auditors',
        image: asset('images/leadership-gallery/10-oisd-train-the-auditors-dais.webp'),
        alt: 'OISD Workshop on Train the Auditors for POL Terminals and Depots featuring Ranjan Srivastava',
      },
      {
        label: 'BPCL Suraksha Hall Session',
        image: asset('images/leadership-gallery/02-bpcl-suraksha-hall-workshop.webp'),
        alt: 'Full-capacity safety training workshop inside BPCL Suraksha Hall',
      },
      {
        label: 'Behavioral Safety Keynote',
        image: asset('images/leadership-gallery/12-hpcl-behavioral-safety-keynote.webp'),
        alt: 'Keynote session on Behavioral Safety at POL Installations',
      },
    ],
  },
  {
    id: 'practice-culture',
    index: '02',
    letter: 'S',
    shortLabel: 'Safety Culture Transformation',
    title: 'Safety Culture Assessment & Transformation',
    tagline: 'Transforming Safety from a Compliance Requirement into an Organisational Value.',
    standardFocus: 'Assess • Analyse • Improve • Transform • Monitor',
    summary:
      'A strong safety culture is fundamental to achieving sustainable operational excellence. ABRACORE GLOBAL helps organisations evaluate, strengthen and transform their safety culture through structured assessment, leadership engagement and targeted improvement initiatives.',
    approachNote:
      'Our 5-step methodology (Assess, Analyse, Improve, Transform, Monitor) focuses on developing a proactive safety culture where every individual understands, owns and contributes to workplace safety.',
    services: [
      'Safety Culture Assessment and Maturity Evaluation',
      'Safety Climate Surveys and Employee Perception Studies',
      'Leadership Commitment and Safety Ownership Assessment',
      'Behaviour-Based Safety Programmes',
      'Identification of Organisational and Attitudinal Gaps',
      'Safety Culture Improvement Roadmaps',
      'Workforce Engagement and Safety Communication',
      'Development of Safety Performance Indicators',
      'Safety Culture Monitoring and Periodic Reviews',
    ],
    image: asset('images/leadership-gallery/15-iocl-frontline-safety-briefing.webp'),
    imageAlt: 'Frontline IndianOil operations and safety team in protective coveralls during culture briefing',
    accentHex: '#F59E0B',
    accentName: 'amber',
    gallery: [
      {
        label: 'Frontline Coverall Briefing',
        image: asset('images/leadership-gallery/15-iocl-frontline-safety-briefing.webp'),
        alt: 'Frontline IndianOil operations and safety team in protective coveralls during culture briefing',
      },
      {
        label: 'Leadership Site Walk',
        image: asset('images/leadership-gallery/19-industrial-site-safety-walk.webp'),
        alt: 'Executive leadership team engaging frontline operators during a safety culture walk',
      },
      {
        label: 'Executive HSE Auditorium',
        image: asset('images/leadership-gallery/11-behavioral-safety-auditorium.webp'),
        alt: 'Senior leadership interactive session on Behavioral Safety at POL Installations',
      },
    ],
  },
  {
    id: 'practice-audits',
    index: '03',
    letter: 'A',
    shortLabel: 'Safety Audits & HSE Assurance',
    title: 'Safety Audits & HSE Assurance',
    tagline: 'Independent Assessment. Practical Insights. Measurable Improvement.',
    standardFocus: 'IndianOil • BPCL • HPCL • GAIL • ONGC • Private Oil & EPC',
    summary:
      'ABRACORE GLOBAL offers comprehensive HSE auditing and safety assurance services to help organisations assess the effectiveness of their safety management systems, identify vulnerabilities and strengthen regulatory and operational compliance. Particularly relevant for IndianOil, BPCL, HPCL, GAIL, ONGC, private oil companies and EPC organisations.',
    approachNote:
      'Our Audit Philosophy: An effective safety audit should go beyond identifying non-conformities. It should assess the effectiveness of systems, identify underlying organisational weaknesses, evaluate implementation and recommend practical corrective measures. Our approach focuses on risk-based auditing, objective assessment, meaningful recommendations and follow-up action to support continuous improvement.',
    services: [
      'Comprehensive HSE Management System Audits',
      'Safety Audits of Oil & Gas Installations',
      'Petroleum Storage and Distribution Facility Audits',
      'Fire and Industrial Safety Audits',
      'Process Safety and Operational Safety Reviews',
      'Contractor Safety Audits',
      'Compliance and Regulatory Gap Assessments',
      'Emergency Preparedness and Response Audits',
      'Permit to Work System Audits',
      'Internal Auditor Training and Development',
      'Corrective and Preventive Action Monitoring',
    ],
    image: asset('images/leadership-gallery/23-iocl-meerut-review-meeting.webp'),
    imageAlt: 'Executive safety and operational review meeting at IOCL Meerut Terminal',
    accentHex: '#06B6D4',
    accentName: 'cyan',
    gallery: [
      {
        label: 'Terminal Assurance Review',
        image: asset('images/leadership-gallery/23-iocl-meerut-review-meeting.webp'),
        alt: 'Executive safety and operational review meeting at IOCL Meerut Terminal',
      },
      {
        label: 'Roundtable Audit Assessment',
        image: asset('images/leadership-gallery/16-plant-audit-roundtable.webp'),
        alt: 'On-site HSE compliance and leadership audit roundtable',
      },
      {
        label: 'Terminal Operations Team',
        image: asset('images/leadership-gallery/20-terminal-operations-group.webp'),
        alt: 'Cross-functional terminal operations, safety, and leadership team',
      },
    ],
  },
];

export const INDUSTRIES_INTRO =
  'ABRACORE GLOBAL partners with PSU leaders—including IndianOil, BPCL, HPCL, GAIL, and ONGC—alongside private energy, EPC, and manufacturing enterprises to elevate safety leadership, workforce competence, and regulatory assurance.';

export const INDUSTRIES: IndustrySector[] = [
  {
    id: 'oil-gas',
    name: 'Oil & Gas',
    context: 'Upstream, midstream & installation safety leadership',
    focusArea: 'OISD-STD Audits, Culture & Operational Risk',
    previewImage: asset('images/showcase/offshore-platform-dawn.webp'),
    previewAlt: 'Offshore oil and gas production platform illuminated at dawn',
  },
  {
    id: 'refineries',
    name: 'Petroleum Refineries',
    context: 'Turnaround safety, PSM & executive leadership workshops',
    focusArea: 'HAZOP, Safety Culture & Fire Protection Audits',
    previewImage: asset('images/showcase/refinery-golden-hour.webp'),
    previewAlt: 'Petroleum refinery distillation towers and piping skyline at sunset',
  },
  {
    id: 'petrochemicals',
    name: 'Petrochemicals',
    context: 'Process safety management, PTW & workforce competency',
    focusArea: 'PSM Audits, RCA & Gas Risk Governance',
    previewImage: asset('images/showcase/permit-to-work-briefing.webp'),
    previewAlt: 'Petrochemical plant engineers conducting Permit-to-Work safety briefing',
  },
  {
    id: 'fertilisers',
    name: 'Fertilisers and Chemicals',
    context: 'Hazardous material handling & emergency readiness',
    focusArea: 'MSIHC Compliance, Drills & Containment Audits',
    previewImage: asset('images/showcase/fire-emergency-drill.webp'),
    previewAlt: 'Industrial chemical plant emergency fire response drill',
  },
  {
    id: 'power',
    name: 'Power Generation',
    context: 'Thermal, captive & utility grid safety assurance',
    focusArea: 'Fire Safety Audits, BBS & Contractor Training',
    previewImage: asset('images/showcase/industrial-plant-turnaround.webp'),
    previewAlt: 'Large-scale power and industrial plant turnaround operations',
  },
  {
    id: 'steel',
    name: 'Steel and Metals',
    context: 'High-temperature plant safety & behavioural transformation',
    focusArea: 'Shift Safety Assurance & Leadership Coaching',
    previewImage: asset('images/showcase/night-shift-safety-walkway.webp'),
    previewAlt: 'Night-shift safety inspector overseeing heavy plant walkway operations',
  },
  {
    id: 'manufacturing',
    name: 'Industrial Manufacturing',
    context: 'ISO 45001 SMS, BBS & supervisor competency',
    focusArea: 'Safety Climate Surveys & Automation Safety',
    previewImage: asset('images/showcase/smart-factory-operations.webp'),
    previewAlt: 'Manufacturing safety leaders reviewing automated assembly compliance',
  },
  {
    id: 'infrastructure',
    name: 'Infrastructure and EPC',
    context: 'Contractor safety induction, PTW & site assurance',
    focusArea: 'Contractor Safety Audits & Project HSE Governance',
    previewImage: asset('images/showcase/contractor-safety-induction.webp'),
    previewAlt: 'EPC contractor safety induction and site entry briefing',
  },
  {
    id: 'psu',
    name: 'Government and Public Sector Undertakings',
    context: 'IOCL, BPCL, HPCL, GAIL, ONGC & statutory governance',
    focusArea: 'Independent OISD Audits & Internal Auditor Training',
    previewImage: asset('images/showcase/control-room-assurance.webp'),
    previewAlt: 'Centralized control room team monitoring national industrial infrastructure',
  },
];

export const APPROACH_INTRO =
  'At ABRACORE GLOBAL, we believe that every safety and operational challenge requires a practical, people-centric and outcome-driven safety engagement. Our approach is based on five key pillars:';

export const APPROACH_STEPS: ApproachStep[] = [
  {
    step: '01',
    title: 'Understand',
    description:
      'Identify customer requirements, workforce context and operational challenges.',
    deliverable: 'Operational Challenge & Requirement Brief',
  },
  {
    step: '02',
    title: 'Assess',
    description:
      'Evaluate safety culture, leadership practices, systems and operational requirements.',
    deliverable: 'Safety Culture, System & Operational Evaluation',
  },
  {
    step: '03',
    title: 'Design & Customise',
    description:
      'Design customised training modules, behavioural interventions and practical safety frameworks.',
    deliverable: 'Customised Training & Safety Programme Design',
  },
  {
    step: '04',
    title: 'Collaborate',
    description:
      'Work with leadership teams, qualified safety specialists and technology partners.',
    deliverable: 'Leadership & Specialist Alignment',
  },
  {
    step: '05',
    title: 'Deliver',
    description:
      'Focus on measurable capability building, accountability and lasting safety culture.',
    deliverable: 'Reliable Execution & Client Satisfaction',
  },
];

export const PARTNERSHIPS_CONTENT = {
  heading: 'Connecting Global Safety Innovations with Indian Industries',
  backdropImage: asset('images/showcase/corporate-boardroom-skyline.webp'),
  backdropAlt: 'International executive team collaborating in glass boardroom',
  spotlightImage: asset('images/leadership-gallery/13-ihfc-international-panel.webp'),
  spotlightAlt: 'Mr. Ranjan Srivastava on an international energy panel at the Hydrogen & Fuel Cell Conference',
  paragraphs: [
    'We recognise that the future of industrial safety will be shaped by strong human leadership supported by innovation, digitalisation and advanced monitoring technologies. ABRACORE GLOBAL aims to establish strategic associations with international safety technology companies, specialised solution providers, and HSE & behavioural safety institutions.',
    'Our objective is to facilitate the introduction and deployment of globally relevant safety frameworks and technologies in the Indian industrial sector. We seek to build partnerships based on technical credibility, mutual trust and long-term impact.',
  ],
  corridors: [
    {
      id: 'intl-tech',
      region: 'International Technology Companies',
      hubCity: 'Global Innovation',
      focus: 'Globally Relevant Safety Technologies',
      transferDetail:
        'Establishing strategic associations with international technology companies to introduce globally relevant safety and risk-monitoring technologies to India.',
      coords: { x: 486, y: 122 },
    },
    {
      id: 'solution-providers',
      region: 'Specialised Solution Providers',
      hubCity: 'Safety & Risk Tech',
      focus: 'Digitalisation & Monitoring Solutions',
      transferDetail:
        'Collaborating with specialised solution providers in AI-enabled safety monitoring, IoT safety systems, and real-time risk monitoring technologies.',
      coords: { x: 212, y: 168 },
    },
    {
      id: 'safety-specialists',
      region: 'Safety Training & Culture Specialists',
      hubCity: 'HSE & Behavioural Alliances',
      focus: 'Capability & Leadership Excellence',
      transferDetail:
        'Partnering with qualified HSE institutions and behavioural safety specialists to deliver high-impact leadership workshops, auditor development, and culture programmes.',
      coords: { x: 778, y: 162 },
    },
    {
      id: 'indian-deployment',
      region: 'Indian Industrial Deployment',
      hubCity: 'Domestic Industry',
      focus: 'Mutual Trust & Long-Term Value',
      transferDetail:
        'Facilitating the deployment of proven global safety practices and technologies across India’s Oil & Gas, Energy, Manufacturing, Infrastructure, and PSU sectors.',
      coords: { x: 562, y: 196 },
    },
  ] as PartnershipCorridor[],
};

export const DIFFERENTIATORS: Differentiator[] = [
  {
    title: 'Holistic Safety Engagements',
    description:
      'A comprehensive approach uniting safety training, culture transformation, leadership coaching, and HSE assurance.',
  },
  {
    title: 'Digital & Behavioural Orientation',
    description:
      'Combining human-factor safety interventions with emerging digital safety enablers.',
  },
  {
    title: 'Industry Understanding',
    description:
      'Programmes designed around the real-world operational realities of Oil & Gas, Energy, and heavy industry.',
  },
  {
    title: 'Strategic Partnerships',
    description:
      'Collaboration with specialised domestic and international safety and technology providers.',
  },
  {
    title: 'Professional Governance',
    description:
      'Commitment to transparency, accountability and ethical business practices.',
  },
  {
    title: 'Customer Focus',
    description:
      'Long-term relationships built on reliability and mutual trust.',
  },
];

export const VISION_MISSION = {
  vision: {
    label: 'Our Vision',
    statement:
      'To emerge as a trusted and recognised partner for safety leadership, safety culture transformation, HSE assurance and technology-enabled industrial safety growth.',
  },
  mission: {
    label: 'Our Mission',
    statement:
      'To deliver value-driven safety training, culture transformation and HSE assurance through practical expertise, strategic partnerships and a steadfast commitment to safety, quality and customer satisfaction.',
  },
};

export const INQUIRY_TYPES = [
  'Safety Training & Capacity Building',
  'Safety Culture Assessment & Transformation (BBS)',
  'Executive Safety Leadership Workshops',
  'Safety Audits & HSE Assurance',
  'Safety Technology & Digital Enablers',
  'Select Technical Advisory & Other Enquiries',
] as const;

export type InquiryType = (typeof INQUIRY_TYPES)[number];

export interface InquiryPrefill {
  inquiryType: InquiryType;
  message: string;
  nonce: number;
}

export const QUICK_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Our Solutions', href: '/solutions' },
  { label: 'Industries', href: '/industries' },
  { label: 'Technology & Innovation', href: '/technology' },
  { label: 'Global Partnerships', href: '/partnerships' },
  { label: 'Contact Us', href: '/contact' },
];

export const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
  { label: 'Cookie Policy', href: '/cookie-policy' },
];

export type GalleryCategory =
  | 'all'
  | 'keynotes'
  | 'global-panels'
  | 'workshops'
  | 'site-walks'
  | 'esg-recognition';

export interface LeadershipGalleryItem {
  id: string;
  image: string;
  title: string;
  category: Exclude<GalleryCategory, 'all'>;
  orgBadge: string;
  location: string;
  caption: string;
  featured?: boolean;
  objectPosition?: string;
}

export const LEADERSHIP_GALLERY_CATEGORIES: { id: GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All Moments' },
  { id: 'keynotes', label: 'Keynotes & Podiums' },
  { id: 'global-panels', label: 'Global Panels' },
  { id: 'workshops', label: 'Auditor & HSE Workshops' },
  { id: 'site-walks', label: 'Site Walks & Terminals' },
  { id: 'esg-recognition', label: 'ESG & Recognition' },
];

export const LEADERSHIP_GALLERY: LeadershipGalleryItem[] = [
  {
    id: 'gal-12',
    image: asset('images/leadership-gallery/12-hpcl-behavioral-safety-keynote.webp'),
    title: 'Behavioral Safety at POL Installations',
    category: 'keynotes',
    orgBadge: 'OISD • HPCL',
    location: 'HP MDI, Nigdi Pune',
    caption:
      'Delivering the keynote on Behavioral Safety at POL Installations to ensure Health & Safety of Individual & Environment as Director (MO), OISD.',
    featured: true,
    objectPosition: 'center 22%',
  },
  {
    id: 'gal-19',
    image: asset('images/leadership-gallery/19-industrial-site-safety-walk.webp'),
    title: 'On-Ground Terminal Safety Walkthrough',
    category: 'site-walks',
    orgBadge: 'Field Assurance',
    location: 'Petroleum Terminal Site',
    caption:
      'Leading a joint operational safety walkthrough with plant officials and hard-hat safety engineers across active terminal pathways.',
    featured: true,
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-14',
    image: asset('images/leadership-gallery/14-ihfc-2022-hydrogen-conference.webp'),
    title: '9th International Hydrogen & Fuel Cell Conference',
    category: 'global-panels',
    orgBadge: 'IHFC-2022 • HAI',
    location: 'The Lalit, New Delhi',
    caption:
      'Representing Indian petroleum safety leadership on the international panel at IHFC-2022, affiliated with the International Association of Hydrogen Energy (USA).',
    featured: true,
    objectPosition: 'center 30%',
  },
  {
    id: 'gal-10',
    image: asset('images/leadership-gallery/10-oisd-train-the-auditors-dais.webp'),
    title: 'OISD "Train the Auditors" Executive Dais',
    category: 'workshops',
    orgBadge: 'OISD • Ministry of P&NG',
    location: 'HP MDI, Nigdi Pune',
    caption:
      'Presiding on the leadership dais at the OISD Workshop on "Train the Auditors" for POL Terminals and Depots.',
    featured: true,
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-24',
    image: asset('images/leadership-gallery/24-esg-plantation-drive-oisd.webp'),
    title: 'Environmental Stewardship & Plantation Drive',
    category: 'esg-recognition',
    orgBadge: 'OISD • IOCL ESG',
    location: 'IOCL Terminal Campus',
    caption:
      'Leading an institutional plantation initiative alongside senior IOCL and OISD executives, reinforcing environmental responsibility alongside operational safety.',
    featured: true,
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-03',
    image: asset('images/leadership-gallery/03-podium-leadership-portrait.webp'),
    title: 'National Safety Council Podium Address',
    category: 'keynotes',
    orgBadge: 'NSC • Green Triangle',
    location: 'Safety Leadership Summit',
    caption:
      'Addressing industry delegates on embedding visible safety leadership and governance across hazardous industrial operations.',
    objectPosition: 'center 18%',
  },
  {
    id: 'gal-13',
    image: asset('images/leadership-gallery/13-ihfc-international-panel.webp'),
    title: 'Global Energy Transition Panel Dialogue',
    category: 'global-panels',
    orgBadge: 'IHFC-2022',
    location: 'New Delhi',
    caption:
      'Sharing stage with international energy experts including Tobias Winter on safety frameworks for emerging clean-energy and hydrogen corridors.',
    objectPosition: 'center 20%',
  },
  {
    id: 'gal-15',
    image: asset('images/leadership-gallery/15-iocl-frontline-safety-briefing.webp'),
    title: 'Frontline Operations & Coverall Safety Briefing',
    category: 'workshops',
    orgBadge: 'IndianOil',
    location: 'IOCL Installation',
    caption:
      'Engaging directly with frontline engineers and operations personnel in flame-resistant coveralls to align field practices with safety standards.',
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-02',
    image: asset('images/leadership-gallery/02-bpcl-suraksha-hall-workshop.webp'),
    title: 'BPCL Suraksha Hall — Full-House Session',
    category: 'workshops',
    orgBadge: 'BPCL • OISD',
    location: 'BPCL Suraksha Hall',
    caption:
      'Addressing a packed auditorium of safety professionals and operations leaders at BPCL Suraksha Hall.',
    objectPosition: 'center 35%',
  },
  {
    id: 'gal-01',
    image: asset('images/leadership-gallery/01-nsc-keynote-address.webp'),
    title: 'Safety Governance Keynote Session',
    category: 'keynotes',
    orgBadge: 'NSC • IOCL',
    location: 'National Safety Conclave',
    caption:
      'Presenting structured safety audit methodologies and compliance benchmarks to cross-sector industry leaders.',
    objectPosition: 'center 20%',
  },
  {
    id: 'gal-04',
    image: asset('images/leadership-gallery/04-oisd-iocl-nsc-stage.webp'),
    title: 'Tri-Institutional Safety Conclave Stage',
    category: 'keynotes',
    orgBadge: 'IOCL • NSC • OISD',
    location: 'National Safety Council',
    caption:
      'Joint leadership session uniting IndianOil, National Safety Council, and OISD ISO 9001:2015 safety leadership.',
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-07',
    image: asset('images/leadership-gallery/07-oisd-podium-address.webp'),
    title: 'OISD Ministry of Petroleum Technical Address',
    category: 'keynotes',
    orgBadge: 'OISD • IndianOil',
    location: 'Technical Safety Seminar',
    caption:
      'Delivering practical insights on installation safety, hazard identification, and operational discipline.',
    objectPosition: 'center 18%',
  },
  {
    id: 'gal-09',
    image: asset('images/leadership-gallery/09-conference-hall-address.webp'),
    title: 'Executive Auditorium Plenary Address',
    category: 'keynotes',
    orgBadge: 'OISD • HPCL',
    location: 'Executive Conference Hall',
    caption:
      'Leading a plenary discussion with senior terminal heads and safety officers on proactive incident prevention.',
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-18',
    image: asset('images/leadership-gallery/18-ihfc-2022-dignitaries-stage.webp'),
    title: 'International Hydrogen Conclave Dignitaries',
    category: 'global-panels',
    orgBadge: 'IHFC-2022 • New Delhi',
    location: 'The Lalit, New Delhi',
    caption:
      'Standing alongside global hydrogen and clean-energy leaders following the international panel session at IHFC-2022.',
    objectPosition: 'center 22%',
  },
  {
    id: 'gal-08',
    image: asset('images/leadership-gallery/08-oisd-train-auditors-inauguration.webp'),
    title: '"Train the Auditors" Workshop Inauguration',
    category: 'workshops',
    orgBadge: 'OISD • HP MDI',
    location: 'Nigdi, Pune',
    caption:
      'Ceremonial lamp lighting inaugurating the OISD "Train the Auditors" capacity-building programme for POL Terminals and Depots.',
    objectPosition: 'center 28%',
  },
  {
    id: 'gal-11',
    image: asset('images/leadership-gallery/11-behavioral-safety-auditorium.webp'),
    title: 'Behavioral Safety Executive Roundtable',
    category: 'workshops',
    orgBadge: 'OISD • HPCL',
    location: 'Executive Training Centre',
    caption:
      'Full-room executive session exploring human factors, safety culture maturity, and leadership accountability.',
    objectPosition: 'center 30%',
  },
  {
    id: 'gal-16',
    image: asset('images/leadership-gallery/16-plant-audit-roundtable.webp'),
    title: 'Installation HSE Policy & Audit Review',
    category: 'workshops',
    orgBadge: 'Site Governance',
    location: 'Terminal Conference Room',
    caption:
      'Conducting a structured safety management system review and gap assessment with plant leadership.',
    objectPosition: 'center 28%',
  },
  {
    id: 'gal-23',
    image: asset('images/leadership-gallery/23-iocl-meerut-review-meeting.webp'),
    title: 'IOCL Meerut Terminal — Mission Excellence Review',
    category: 'workshops',
    orgBadge: 'IOCL Meerut',
    location: 'IOCL Meerut Terminal',
    caption:
      'Chairing the "SPRINT Ahead Towards Mission Excellence" leadership review and operational safety dialogue.',
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-26',
    image: asset('images/leadership-gallery/26-iocl-meerut-strategy-dialogue.webp'),
    title: 'Strategic Safety Culture Dialogue',
    category: 'workshops',
    orgBadge: 'IOCL Meerut',
    location: 'IOCL Meerut Terminal',
    caption:
      'Interactive exchange with terminal management on strengthening permit-to-work discipline and frontline ownership.',
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-17',
    image: asset('images/leadership-gallery/17-terminal-audit-team-portrait.webp'),
    title: 'Multi-Disciplinary Audit & Site Team',
    category: 'site-walks',
    orgBadge: 'Audit Team',
    location: 'Industrial Facility',
    caption:
      'Collaborative team portrait following an intensive multi-day safety audit and facility inspection.',
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-20',
    image: asset('images/leadership-gallery/20-terminal-operations-group.webp'),
    title: 'Terminal Operations & Safety Workforce',
    category: 'site-walks',
    orgBadge: 'IOCL Terminal',
    location: 'Administrative Office',
    caption:
      'Standing together with terminal operations, safety, and frontline emergency response teams in full PPE.',
    objectPosition: 'center 30%',
  },
  {
    id: 'gal-21',
    image: asset('images/leadership-gallery/21-terminal-leadership-team.webp'),
    title: 'Site Leadership & Operations Inspection',
    category: 'site-walks',
    orgBadge: 'IOCL • OISD',
    location: 'Petroleum Depot Entrance',
    caption:
      'On-site leadership alignment with terminal heads and safety officers prior to facility inspection.',
    objectPosition: 'center 22%',
  },
  {
    id: 'gal-05',
    image: asset('images/leadership-gallery/05-conference-lamp-lighting.webp'),
    title: 'National Safety Conclave Lamp Lighting',
    category: 'esg-recognition',
    orgBadge: 'IOCL • OISD • NSC',
    location: 'Safety Conclave',
    caption:
      'Inaugurating the joint safety conclave alongside senior leaders from IndianOil and the National Safety Council.',
    objectPosition: 'center 22%',
  },
  {
    id: 'gal-06',
    image: asset('images/leadership-gallery/06-executive-felicitation.webp'),
    title: 'Executive Felicitation & Honour',
    category: 'esg-recognition',
    orgBadge: 'PSU Leadership',
    location: 'Corporate Boardroom',
    caption:
      'Traditional felicitation recognising decades of dedicated contribution to Indian petroleum safety standards.',
    objectPosition: 'center 25%',
  },
  {
    id: 'gal-22',
    image: asset('images/leadership-gallery/22-iocl-meerut-memento.webp'),
    title: 'IOCL Meerut Terminal Felicitation',
    category: 'esg-recognition',
    orgBadge: 'IOCL Meerut',
    location: 'IOCL Meerut Terminal',
    caption:
      'Receiving a token of appreciation from senior IOCL leadership during the Mission Excellence terminal visit.',
    objectPosition: 'center 20%',
  },
  {
    id: 'gal-25',
    image: asset('images/leadership-gallery/25-terminal-site-welcome.webp'),
    title: 'Field Visit Reception at Terminal',
    category: 'esg-recognition',
    orgBadge: 'IOCL Terminal',
    location: 'Terminal Campus',
    caption:
      'Warm reception by terminal management upon arrival for an official safety assurance and leadership visit.',
    objectPosition: 'center 22%',
  },
];
