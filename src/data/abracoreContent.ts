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
  headline: 'Integrated Safety, Engineering & Industrial Solutions',
  headlinePrefix: 'Integrated Safety,',
  headlineHighlight: 'Engineering & Industrial Solutions',
  headlineLines: ['Integrated Safety,', 'Engineering &', 'Industrial Solutions'],
  description:
    'ABRACORE GLOBAL PRIVATE LIMITED is an emerging Indian industrial-solutions company committed to supporting industries through integrated solutions in Health, Safety & Environment (HSE), engineering, industrial technology and project support.',
  subDescription:
    'We aim to bridge the gap between industrial challenges and innovative solutions by combining technical expertise, technology partnerships and a strong understanding of industrial requirements. Our approach focuses on improving operational safety, enhancing efficiency, supporting engineering excellence and delivering sustainable value to our customers.',
  video: asset('videos/hero-refinery-loop.mp4'),
  image: asset('images/showcase/refinery-golden-hour.webp'),
  imageAlt: 'Illuminated integrated petroleum refinery skyline at golden hour',
  commandMetrics: [
    { value: 4, suffix: '', label: 'Integrated Business Verticals' },
    { value: 13, suffix: '', label: 'Key HSE & Leadership Training Areas' },
    { value: 11, suffix: '', label: 'Safety Audit & HSE Assurance Services' },
    { value: 9, suffix: '', label: 'Target Industrial & PSU Sectors' },
  ],
  commitments: [
    'Safety-driven solutions',
    'Engineering excellence',
    'Technology-led innovation',
    'Reliable partnerships',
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
    id: 'vertical-hse',
    index: '01',
    letter: 'A',
    shortLabel: 'HSE & Safety Consulting',
    title: 'HSE & Safety Consulting',
    tagline: 'Strengthening Safety Management Systems, Culture & Operational Excellence.',
    standardFocus: 'Safety Audits • Culture Programmes • Process Safety • Compliance',
    summary:
      'We aim to support industries in strengthening their safety management systems, improving safety culture and achieving operational excellence.',
    services: [
      'Industrial safety audits and assessments',
      'Safety culture improvement programmes',
      'Process safety management support',
      'Fire and industrial safety systems',
      'HSE training and capacity building',
      'Safety management system development',
      'Risk assessment and hazard identification',
      'Compliance and safety performance evaluation',
    ],
    image: asset('images/showcase/hse-leadership-workshop.webp'),
    imageAlt: 'Executive HSE leadership and safety consulting workshop in progress',
    accentHex: '#10B981',
    accentName: 'emerald',
    gallery: [
      {
        label: 'HSE Leadership Workshop',
        image: asset('images/showcase/hse-leadership-workshop.webp'),
        alt: 'Senior safety leader guiding executives during an interactive HSE leadership workshop',
      },
      {
        label: 'Installation Safety Audit',
        image: asset('images/showcase/audit-flange-inspection.webp'),
        alt: 'Safety auditor inspecting high-pressure process flange with portable detector',
      },
      {
        label: 'Behaviour-Based Safety Dialogue',
        image: asset('images/showcase/behaviour-based-safety-dialogue.webp'),
        alt: 'Behaviour-based safety coaching conversation on industrial plant catwalk',
      },
      {
        label: 'Fire & Emergency Drill',
        image: asset('images/showcase/fire-emergency-drill.webp'),
        alt: 'Industrial firefighting crew executing emergency response drill on plant tarmac',
      },
    ],
  },
  {
    id: 'vertical-engineering',
    index: '02',
    letter: 'B',
    shortLabel: 'Engineering & EPC Solutions',
    title: 'Engineering & EPC Solutions',
    tagline: 'Technical Expertise, Strategic Partnerships & Professional Project Support.',
    standardFocus: 'Engineering Consultancy • Infrastructure • Procurement • EPC Support',
    summary:
      'We aim to facilitate engineering and project-related solutions through technical expertise, strategic partnerships and professional project support.',
    services: [
      'Engineering consultancy and project support',
      'Industrial infrastructure solutions',
      'Project management and technical coordination',
      'Engineering and procurement support',
      'EPC partnerships and execution support',
      'Industrial project development',
    ],
    image: asset('images/showcase/engineers-blueprint-review.webp'),
    imageAlt: 'Engineers reviewing industrial project blueprints and EPC execution plans',
    accentHex: '#F59E0B',
    accentName: 'amber',
    gallery: [
      {
        label: 'Engineering Blueprint Review',
        image: asset('images/showcase/engineers-blueprint-review.webp'),
        alt: 'Engineers reviewing industrial facility blueprints and project scope',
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
    id: 'vertical-technology',
    index: '03',
    letter: 'C',
    shortLabel: 'Safety Tech & Digitalisation',
    title: 'Safety Technology & Digitalisation',
    tagline: 'Enabling Safer and Smarter Industrial Operations Through Technology.',
    standardFocus: 'AI Monitoring • IoT Safety • Drone Inspections • Digital SMS',
    summary:
      'We recognise technology as a key enabler of safer and smarter industrial operations across complex facilities and high-risk environments.',
    services: [
      'AI-enabled safety monitoring',
      'IoT-based industrial safety solutions',
      'Smart surveillance and monitoring systems',
      'Drone-based industrial inspection solutions',
      'Digital safety management systems',
      'Real-time risk monitoring technologies',
      'Advanced industrial safety solutions',
    ],
    image: asset('images/showcase/control-room-assurance.webp'),
    imageAlt: 'Control room engineers monitoring integrated digital safety and telemetry displays',
    accentHex: '#06B6D4',
    accentName: 'cyan',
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
        label: 'Night-Shift Safety Patrol',
        image: asset('images/showcase/night-shift-safety-walkway.webp'),
        alt: 'Night-shift safety assurance walkthrough across illuminated process unit',
      },
    ],
  },
  {
    id: 'vertical-products',
    index: '04',
    letter: 'D',
    shortLabel: 'Industrial Products & Tech',
    title: 'Industrial Products & Technology Representation',
    tagline: 'Connecting Industries with Specialised Domestic & International Manufacturers.',
    standardFocus: 'Safety Equipment • Fire & Gas Detection • Technical Representation',
    summary:
      'We aim to connect industries with innovative products and specialised technologies from reputed domestic and international manufacturers.',
    services: [
      'Industrial safety equipment',
      'Fire detection and protection technologies',
      'Gas detection and monitoring systems',
      'Specialised industrial products',
      'Global technology partnerships',
      'Product sourcing and technical representation',
    ],
    image: asset('images/showcase/gas-detector-beacon-closeup.webp'),
    imageAlt: 'Fixed industrial gas detection and protection hardware with warning beacon',
    accentHex: '#3B82F6',
    accentName: 'indigo',
    gallery: [
      {
        label: 'Hazardous Gas Detection',
        image: asset('images/showcase/gas-detector-beacon-closeup.webp'),
        alt: 'Fixed industrial gas transmitter paired with visual warning beacon',
      },
      {
        label: 'Fixed Gas Monitor',
        image: asset('images/showcase/fixed-gas-monitor-mounted.webp'),
        alt: 'Mounted industrial gas monitoring unit in process area',
      },
      {
        label: 'Sensor Calibration Lab',
        image: asset('images/showcase/sensor-calibration-lab.webp'),
        alt: 'Precision calibration of industrial gas and process safety instrumentation',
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
    image: asset('images/showcase/internal-auditor-training.webp'),
    imageAlt: 'Cross-functional safety professionals participating in internal auditor training',
    accentHex: '#10B981',
    accentName: 'emerald',
    gallery: [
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
        label: 'Road & Transport Safety',
        image: asset('images/showcase/road-tanker-safety-training.webp'),
        alt: 'Road and petroleum tanker transportation safety training session',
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
    image: asset('images/showcase/safety-culture-survey-group.webp'),
    imageAlt: 'Employee perception study and safety climate focus group session',
    accentHex: '#F59E0B',
    accentName: 'amber',
    gallery: [
      {
        label: 'Safety Climate Survey Group',
        image: asset('images/showcase/safety-culture-survey-group.webp'),
        alt: 'Employee perception study and safety climate focus group session',
      },
      {
        label: 'Leadership Site Walk',
        image: asset('images/showcase/leadership-site-walk.webp'),
        alt: 'Executive leadership team engaging frontline operators during a safety culture walk',
      },
      {
        label: 'Behaviour-Based Dialogue',
        image: asset('images/showcase/behaviour-based-safety-dialogue.webp'),
        alt: 'Behaviour-based safety coaching conversation on industrial plant catwalk',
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
    image: asset('images/showcase/pipeline-valve-audit.webp'),
    imageAlt: 'Auditors verifying pipeline valve compliance against audit checklist',
    accentHex: '#06B6D4',
    accentName: 'cyan',
    gallery: [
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
  'At ABRACORE GLOBAL, we believe that every industrial challenge requires a practical, reliable and technology-oriented solution. Our approach is based on five key pillars:';

export const APPROACH_STEPS: ApproachStep[] = [
  {
    step: '01',
    title: 'Understand',
    description:
      'Identify customer requirements and operational challenges.',
    deliverable: 'Operational Challenge & Requirement Brief',
  },
  {
    step: '02',
    title: 'Assess',
    description:
      'Evaluate technical, safety and operational requirements.',
    deliverable: 'Technical, Safety & Operational Evaluation',
  },
  {
    step: '03',
    title: 'Innovate',
    description:
      'Identify suitable technologies and engineering solutions.',
    deliverable: 'Technology & Engineering Solution Design',
  },
  {
    step: '04',
    title: 'Collaborate',
    description:
      'Work with qualified technology partners, specialists and implementation agencies.',
    deliverable: 'Partner & Specialist Alignment',
  },
  {
    step: '05',
    title: 'Deliver',
    description:
      'Focus on quality, reliability, accountability and customer satisfaction.',
    deliverable: 'Reliable Execution & Client Satisfaction',
  },
];

export const PARTNERSHIPS_CONTENT = {
  heading: 'Connecting Global Technologies with Indian Industries',
  backdropImage: asset('images/showcase/corporate-boardroom-skyline.webp'),
  backdropAlt: 'International executive team collaborating in glass boardroom',
  spotlightImage: asset('images/showcase/partnership-handshake-office.webp'),
  spotlightAlt: 'Global safety and industrial partners sealing strategic collaboration',
  paragraphs: [
    'We recognise that the future of industrial development will be shaped by innovation, digitalisation and advanced technologies. ABRACORE GLOBAL aims to establish strategic associations with international technology companies, specialised solution providers and engineering organisations.',
    'Our objective is to facilitate the introduction and deployment of globally relevant technologies in the Indian industrial sector. We seek to build partnerships based on technical excellence, mutual trust and long-term business opportunities.',
  ],
  corridors: [
    {
      id: 'intl-tech',
      region: 'International Technology Companies',
      hubCity: 'Global Innovation',
      focus: 'Globally Relevant Industrial Technologies',
      transferDetail:
        'Establishing strategic associations with international technology companies to introduce globally relevant safety and industrial technologies to India.',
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
      id: 'engineering-orgs',
      region: 'Engineering Organisations',
      hubCity: 'Technical Excellence',
      focus: 'Engineering & EPC Collaboration',
      transferDetail:
        'Partnering with qualified engineering organisations and industry specialists to deliver practical, reliable project support and technical execution.',
      coords: { x: 778, y: 162 },
    },
    {
      id: 'indian-deployment',
      region: 'Indian Industrial Deployment',
      hubCity: 'Domestic Industry',
      focus: 'Mutual Trust & Long-Term Value',
      transferDetail:
        'Facilitating the deployment of proven global technologies across India’s Oil & Gas, Energy, Manufacturing, Infrastructure, and PSU sectors.',
      coords: { x: 562, y: 196 },
    },
  ] as PartnershipCorridor[],
};

export const DIFFERENTIATORS: Differentiator[] = [
  {
    title: 'Integrated Solutions',
    description:
      'A comprehensive approach to safety, engineering and industrial requirements.',
  },
  {
    title: 'Technology Orientation',
    description:
      'Focus on innovative and emerging industrial technologies.',
  },
  {
    title: 'Industry Understanding',
    description:
      'Solutions designed around the practical needs of industrial operations.',
  },
  {
    title: 'Strategic Partnerships',
    description:
      'Collaboration with specialised domestic and international technology providers.',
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
      'To emerge as a trusted and recognised provider of integrated industrial safety, engineering and technology solutions, contributing to safer, smarter and sustainable industrial growth.',
  },
  mission: {
    label: 'Our Mission',
    statement:
      'To deliver value-driven industrial solutions through technical excellence, innovation, strategic partnerships and a steadfast commitment to safety, quality and customer satisfaction.',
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
