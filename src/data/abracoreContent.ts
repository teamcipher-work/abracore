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
  tagline: 'Advancing Safety. Strengthening Competence. Enabling Excellence.',
  subTagline: 'Integrated Safety | Risk Management | Training | Audits | Engineering Solutions',
  email: import.meta.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'info@abracoreglobal.com',
  phone: import.meta.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || '+(91) 9417200924',
  office:
    import.meta.env.NEXT_PUBLIC_CONTACT_OFFICE?.trim() ||
    'Regd. Office: C-301, INDOSAM, Sector-75, Noida-201301',
  website: SITE_URL,
  copyright: '© 2026 ABRACORE GLOBAL PRIVATE LIMITED. All Rights Reserved.',
};

export const HERO_CONTENT = {
  headline: 'Safety Leadership, Training & HSE Assurance',
  headlinePrefix: 'Safety Leadership,',
  headlineHighlight: 'Training & HSE Assurance',
  headlineLines: ['Safety Leadership,', 'Training &', 'HSE Assurance'],
  description:
    'ABRACORE GLOBAL is a professional consultancy and solutions organisation focused on advancing industrial safety, safety leadership, competency development, operational risk management, and engineering solutions.',
  subDescription:
    'We empower Oil & Gas, Energy, PSU, and heavy-industry organisations to move beyond mere compliance—building competent workforces, resilient safety management systems, and deeply embedded safety cultures.',
  video: asset('videos/hero-refinery-loop.mp4'),
  image: asset('images/showcase/refinery-golden-hour.webp'),
  imageAlt: 'Illuminated integrated petroleum refinery skyline at golden hour',
  commandMetrics: [
    { value: 40, suffix: '+', label: 'Years Petroleum & OISD Leadership' },
    { value: 13, suffix: '', label: 'Specialised HSE & Leadership Training Areas' },
    { value: 5, suffix: '-Step', label: 'Safety Culture Transformation Model' },
    { value: 9, suffix: '', label: 'Core Oil & Gas, PSU & Industrial Sectors' },
  ],
  commitments: [
    'Safety leadership & culture',
    'HSE training & capacity building',
    'Risk-based safety audits',
    'Behaviour-based transformation',
    'OISD & regulatory excellence',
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
  pillars: ['Safety.', 'Competence.', 'Excellence.'],
  paragraphs: [
    'ABRACORE GLOBAL is a professional consultancy and solutions organisation focused on advancing industrial safety, operational excellence, risk management and engineering solutions.',
    'A key strength of ABRACORE GLOBAL lies in combining nearly four decades of hands-on petroleum leadership with contemporary approaches to safety management. We believe safety excellence goes beyond compliance with standards and procedures—it requires visible leadership commitment, competent people, proactive risk management and a deeply embedded safety culture.',
    'We partner with organisations across Oil & Gas, Petroleum, Energy, Infrastructure, Manufacturing and allied industrial sectors to identify risks, strengthen systems, develop capabilities and achieve measurable improvements in safety performance.',
  ],
  commitmentStatement:
    'To help organisations move beyond compliance towards a proactive, preventive and sustainable culture of safety, operational excellence and continuous improvement.',
  video: asset('videos/about-engineering-loop.mp4'),
  image: asset('images/showcase/hse-leadership-workshop.webp'),
  imageAlt: 'Senior safety leader facilitating an executive HSE leadership and safety culture workshop',
  secondaryImage: asset('images/showcase/leadership-site-walk.webp'),
  secondaryAlt: 'Executive leadership conducting a collaborative plant safety walkthrough',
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
    shortLabel: 'Training & Capacity Building',
    title: 'Training & Capacity Building',
    tagline: 'Developing Competent People. Strengthening Safety Leadership. Creating Safer Workplaces.',
    standardFocus: 'Executive Workshops • Auditor Training • Frontline Competency',
    summary:
      'ABRACORE GLOBAL provides specialised training and capacity-building programmes built around practical petroleum industry experience, applicable safety standards, and real operational challenges—customised for board members, senior management, executives, safety professionals, supervisors, contractors and frontline personnel.',
    approachNote:
      'Interactive learning, practical case studies, group exercises, and real-life industrial experiences designed to build the right safety mindset and leadership behaviour.',
    services: [
      'HSE Leadership and Safety Leadership Development',
      'Safety Culture and Behaviour-Based Safety',
      'Safety Management Systems and Implementation',
      'Internal Safety Auditor Training',
      'HSE Auditing Skills and Audit Techniques',
      'Process Safety Management (PSM)',
      'Risk Assessment and Hazard Identification',
      'Permit to Work and Job Safety Analysis',
      'Fire and Industrial Emergency Management',
      'Contractor Safety Management',
      'Road and Transportation Safety',
      'Incident Investigation and Root Cause Analysis',
      'Safety Induction and Workforce Awareness',
    ],
    image: asset('images/showcase/hse-leadership-workshop.webp'),
    imageAlt: 'Executive HSE leadership and safety culture training workshop in progress',
    accentHex: '#10B981',
    accentName: 'emerald',
    gallery: [
      {
        label: 'HSE Leadership Workshop',
        image: asset('images/showcase/hse-leadership-workshop.webp'),
        alt: 'Senior safety leader guiding executives during an interactive HSE leadership workshop',
      },
      {
        label: 'Internal Auditor Training',
        image: asset('images/showcase/internal-auditor-training.webp'),
        alt: 'Cross-functional safety professionals participating in internal auditor training',
      },
      {
        label: 'Frontline Toolbox Talk',
        image: asset('images/showcase/toolbox-talk-frontline.webp'),
        alt: 'Safety supervisor leading an interactive frontline toolbox talk and JSA briefing',
      },
      {
        label: 'Fire & Emergency Drill',
        image: asset('images/showcase/fire-emergency-drill.webp'),
        alt: 'Industrial firefighting crew executing emergency response drill on plant tarmac',
      },
      {
        label: 'Permit-to-Work Briefing',
        image: asset('images/showcase/permit-to-work-briefing.webp'),
        alt: 'Engineers reviewing Permit-to-Work and hazard isolation checklist beside process piping',
      },
      {
        label: 'Contractor Safety Induction',
        image: asset('images/showcase/contractor-safety-induction.webp'),
        alt: 'Site safety induction briefing for industrial contractors before plant entry',
      },
    ],
  },
  {
    id: 'vertical-culture',
    index: '02',
    letter: 'B',
    shortLabel: 'Safety Culture Transformation',
    title: 'Safety Culture Assessment & Transformation',
    tagline: 'Transforming Safety from a Compliance Requirement into an Organisational Value.',
    standardFocus: 'Assess • Analyse • Improve • Transform • Monitor',
    summary:
      'A strong safety culture is fundamental to achieving sustainable operational excellence. ABRACORE GLOBAL helps organisations evaluate, strengthen and transform their safety culture through structured assessment, leadership engagement and targeted behavioural interventions.',
    approachNote:
      'Our 5-step transformation methodology—Assess, Analyse, Improve, Transform, Monitor—builds a proactive safety culture where every individual understands, owns and contributes to workplace safety.',
    services: [
      'Safety Culture Assessment and Maturity Evaluation',
      'Safety Climate Surveys and Employee Perception Studies',
      'Leadership Commitment and Safety Ownership Assessment',
      'Behaviour-Based Safety (BBS) Programmes',
      'Identification of Organisational and Attitudinal Gaps',
      'Safety Culture Improvement Roadmaps',
      'Workforce Engagement and Safety Communication',
      'Development of Safety Performance Indicators',
      'Safety Culture Monitoring and Periodic Reviews',
    ],
    image: asset('images/showcase/behaviour-based-safety-dialogue.webp'),
    imageAlt: 'Behaviour-based safety dialogue between safety leader and plant technician',
    accentHex: '#F59E0B',
    accentName: 'amber',
    gallery: [
      {
        label: 'Behaviour-Based Safety Dialogue',
        image: asset('images/showcase/behaviour-based-safety-dialogue.webp'),
        alt: 'Behaviour-based safety coaching conversation on industrial plant catwalk',
      },
      {
        label: 'Leadership Site Walk',
        image: asset('images/showcase/leadership-site-walk.webp'),
        alt: 'Executive leadership team engaging frontline operators during a safety culture walk',
      },
      {
        label: 'Safety Climate Survey Group',
        image: asset('images/showcase/safety-culture-survey-group.webp'),
        alt: 'Employee perception study and safety climate focus group session',
      },
    ],
  },
  {
    id: 'vertical-audits',
    index: '03',
    letter: 'C',
    shortLabel: 'Safety Audits & HSE Assurance',
    title: 'Safety Audits & HSE Assurance',
    tagline: 'Independent Assessment. Practical Insights. Measurable Improvement.',
    standardFocus: 'OISD • PSU Oil & Gas • EPC & Storage Assurance',
    summary:
      'Comprehensive HSE auditing and safety assurance services built for IndianOil, BPCL, HPCL, GAIL, ONGC, private oil companies and EPC organisations—going beyond identifying non-conformities to evaluate system effectiveness, uncover organisational weaknesses and deliver practical corrective roadmaps.',
    approachNote:
      'Risk-based auditing, objective assessment, meaningful recommendations and structured CAPA follow-up to drive measurable continuous improvement.',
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
      'Corrective and Preventive Action (CAPA) Monitoring',
    ],
    image: asset('images/showcase/audit-flange-inspection.webp'),
    imageAlt: 'Certified safety auditor performing flange integrity and gas safety audit',
    accentHex: '#06B6D4',
    accentName: 'cyan',
    gallery: [
      {
        label: 'Installation Safety Audit',
        image: asset('images/showcase/audit-flange-inspection.webp'),
        alt: 'Safety auditor inspecting high-pressure process flange with portable detector',
      },
      {
        label: 'Pipeline & Valve Audit',
        image: asset('images/showcase/pipeline-valve-audit.webp'),
        alt: 'Auditors verifying pipeline valve compliance against digital checklist',
      },
      {
        label: 'Field Document & Gap Review',
        image: asset('images/showcase/outdoor-site-table-audit.webp'),
        alt: 'On-site HSE compliance documentation and piping schematic audit',
      },
      {
        label: 'Incident & RCA Review',
        image: asset('images/showcase/incident-investigation-review.webp'),
        alt: 'Root cause analysis and mechanical integrity review in workshop',
      },
      {
        label: 'Night-Shift Safety Patrol',
        image: asset('images/showcase/night-shift-safety-walkway.webp'),
        alt: 'Night-shift safety assurance walkthrough across illuminated process unit',
      },
    ],
  },
  {
    id: 'vertical-solutions',
    index: '04',
    letter: 'D',
    shortLabel: 'Engineering & Safety Tech',
    title: 'Engineering Solutions, Safety Tech & OEM Systems',
    tagline: 'Supporting Safe Operations Through Engineering, AI/IoT Telemetry & Certified Hardware.',
    standardFocus: 'EPC Support • AI Risk Monitoring • Fire & Gas Systems',
    summary:
      'Complementing our core advisory, training and audit practice, ABRACORE GLOBAL facilitates multidisciplinary engineering support, AI/IoT safety digitalisation, and certified fire and gas detection technologies through strategic global OEM partnerships.',
    services: [
      'Engineering consultancy & EPC execution support',
      'AI-enabled PPE & real-time risk monitoring',
      'IoT-based industrial safety & telemetry systems',
      'Drone-based industrial inspection solutions',
      'Digital safety management systems',
      'Fire detection, protection & gas monitoring OEMs',
      'Road & transportation safety systems',
      'Global technology sourcing & representation',
    ],
    image: asset('images/showcase/control-room-assurance.webp'),
    imageAlt: 'Control room engineers monitoring integrated process safety and telemetry displays',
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
        label: 'Hazardous Gas Detection',
        image: asset('images/showcase/gas-detector-beacon-closeup.webp'),
        alt: 'Fixed industrial gas transmitter paired with visual warning beacon',
      },
      {
        label: 'Sensor Calibration Lab',
        image: asset('images/showcase/sensor-calibration-lab.webp'),
        alt: 'Precision calibration of industrial gas and process safety instrumentation',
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
  'Our structured five-stage methodology transforms safety from rule-bound compliance into measurable leadership ownership, competent execution, and lasting cultural change.';

export const APPROACH_STEPS: ApproachStep[] = [
  {
    step: '01',
    title: 'Assess',
    description:
      'Evaluate the prevailing safety culture, systems and risks through surveys, interviews, site observations and document reviews.',
    deliverable: 'Safety Climate & System Maturity Baseline',
  },
  {
    step: '02',
    title: 'Analyse',
    description:
      'Identify organisational and attitudinal gaps across leadership commitment, management systems, behaviours and communication.',
    deliverable: 'Risk Matrix & Behavioural Gap Diagnostics',
  },
  {
    step: '03',
    title: 'Improve',
    description:
      'Develop organisation-specific action plans, targeted training curricula, and practical corrective measures.',
    deliverable: 'Tailored Safety Roadmap & Training Plan',
  },
  {
    step: '04',
    title: 'Transform',
    description:
      'Facilitate executive leadership workshops, auditor certification, behaviour-based coaching and workforce engagement.',
    deliverable: 'Competency Rollout & BBS Transformation',
  },
  {
    step: '05',
    title: 'Monitor',
    description:
      'Measure progress through defined safety performance indicators, CAPA tracking and periodic assurance reviews.',
    deliverable: 'KPI Governance & Continuous Improvement',
  },
];

export const PARTNERSHIPS_CONTENT = {
  heading: 'Connecting Global Safety Expertise & Technologies with Indian Industries',
  backdropImage: asset('images/showcase/corporate-boardroom-skyline.webp'),
  backdropAlt: 'International executive team collaborating in glass boardroom',
  spotlightImage: asset('images/showcase/partnership-handshake-office.webp'),
  spotlightAlt: 'Global safety and industrial partners sealing strategic collaboration',
  paragraphs: [
    'Sustainable safety performance is accelerated when proven global practices meet deep Indian sector insight.',
    'ABRACORE GLOBAL establishes strategic collaborations with international safety specialists, training bodies, technology providers and engineering organisations to bring world-class frameworks and innovations to India.',
    'We build partnerships anchored in technical excellence, mutual trust, and measurable impact across Oil & Gas, Energy, PSU and industrial ecosystems.',
  ],
  corridors: [
    {
      id: 'europe',
      region: 'Europe / DACH',
      hubCity: 'Frankfurt & Zurich',
      focus: 'Process Safety Governance & SIL Frameworks',
      transferDetail:
        'Bringing European process safety auditing methodologies, ATEX/IECEx assurance standards, and hazard containment frameworks to Indian refineries and chemical complexes.',
      coords: { x: 486, y: 122 },
    },
    {
      id: 'north-america',
      region: 'North America',
      hubCity: 'Houston & Calgary',
      focus: 'Behaviour-Based Safety & AI Risk Analytics',
      transferDetail:
        'Connecting proven Behaviour-Based Safety (BBS) methodologies, predictive safety telemetry, and continuous gas monitoring technologies into upstream and petrochemical facilities.',
      coords: { x: 212, y: 168 },
    },
    {
      id: 'east-asia',
      region: 'East Asia',
      hubCity: 'Tokyo & Seoul',
      focus: 'Operational Discipline & Autonomous Inspection',
      transferDetail:
        'Integrating high-reliability operational discipline frameworks, drone inspection workflows, and smart surveillance into zero-downtime plant assurance.',
      coords: { x: 778, y: 162 },
    },
    {
      id: 'middle-east',
      region: 'Middle East',
      hubCity: 'Abu Dhabi & Jubail',
      focus: 'Petroleum Installation Audits & Turnaround Safety',
      transferDetail:
        'Sharing large-scale refinery shutdown safety leadership, contractor safety governance, and OISD-aligned assurance frameworks across joint energy corridors.',
      coords: { x: 562, y: 196 },
    },
  ] as PartnershipCorridor[],
};

export const DIFFERENTIATORS: Differentiator[] = [
  {
    title: 'Safety Leadership Pedigree',
    description:
      'Led by nearly four decades of IOCL and OISD petroleum safety leadership, bringing boardroom-to-shopfloor credibility.',
  },
  {
    title: 'Culture Beyond Compliance',
    description:
      'Moving organisations beyond tick-box compliance towards visible leadership commitment and workforce ownership.',
  },
  {
    title: 'Application-Oriented Training',
    description:
      'Interactive case studies, workshops, and auditor programmes customised from board members to frontline contractors.',
  },
  {
    title: 'Risk-Based HSE Assurance',
    description:
      'Objective audits that uncover systemic root causes and deliver practical, measurable corrective roadmaps.',
  },
  {
    title: 'Integrated Solutions',
    description:
      'Seamlessly uniting safety consulting, culture transformation, audits, engineering support, and modern safety tech.',
  },
  {
    title: 'Professional Governance',
    description:
      'Unwavering commitment to integrity, transparency, accountability, and sustainable long-term client partnerships.',
  },
];

export const VISION_MISSION = {
  vision: {
    label: 'Our Vision',
    statement:
      'To help organisations move beyond compliance towards a proactive, preventive and sustainable culture of safety, operational excellence and continuous improvement.',
  },
  mission: {
    label: 'Our Mission',
    statement:
      'To advance industrial safety, strengthen workforce competence, and enable operational excellence through practical leadership coaching, structured culture transformation, independent HSE assurance, and integrated solutions.',
  },
};

export const INQUIRY_TYPES = [
  'HSE & Safety Consulting',
  'Training & Capacity Building',
  'Safety Culture Transformation',
  'Safety Audits & HSE Assurance',
  'Engineering & EPC',
  'Safety Tech / Digitalisation',
  'General Enquiry',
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
  { label: 'Training & Solutions', href: '/solutions' },
  { label: 'Industries', href: '/industries' },
  { label: 'Safety Tech & Assurance', href: '/technology' },
  { label: 'Global Partnerships', href: '/partnerships' },
  { label: 'Track Enquiry', href: '/track' },
  { label: 'Contact Us', href: '/contact' },
];

export const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
  { label: 'Cookie Policy', href: '/cookie-policy' },
];
