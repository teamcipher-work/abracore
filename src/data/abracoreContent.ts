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
  standardFocus: string;
  summary: string;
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
    'ABRACORE GLOBAL PRIVATE LIMITED is an emerging Indian industrial-solutions company supporting heavy industries through integrated Health, Safety & Environment (HSE), engineering, industrial technology, and project support.',
  subDescription:
    'We bridge the gap between industrial challenges and engineered solutions by combining technical expertise, technology partnerships, and a practical understanding of industrial operations to elevate safety, efficiency, and sustainable value.',
  video: asset('videos/hero-refinery-loop.mp4'),
  image: asset('images/client-showcase/01-petrochemical-refinery-aerial.webp'),
  imageAlt: 'Aerial view of an illuminated integrated petrochemical refinery and industrial complex',
  commandMetrics: [
    { value: 40, suffix: '+', label: 'Years Petroleum & OISD Leadership' },
    { value: 4, suffix: '', label: 'Integrated Engineering Verticals' },
    { value: 9, suffix: '', label: 'Heavy Industry & PSU Sectors' },
    { value: 24, suffix: '/7', label: 'AI & Telemetry Risk Readiness' },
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
    "Established with a clear vision to become a trusted partner in industrial safety, engineering, and technology-driven solutions across India's industrial ecosystem.",
  pillars: ['Safety.', 'Innovation.', 'Excellence.'],
  paragraphs: [
    "We serve India's industrial ecosystem by providing specialised consulting, technical support, engineering solutions, and direct access to advanced industrial technologies.",
    'Sustainable industrial growth requires a strong safety culture, robust engineering practices, adoption of emerging technologies, and responsible execution.',
    'Through strategic collaborations with technology providers, engineering organisations, and industry specialists, we bring globally relevant solutions to Indian industries, creating long-term value through professionalism, transparency, and dependable service delivery.',
  ],
  video: asset('videos/about-engineering-loop.mp4'),
  image: asset('images/client-showcase/09-diverse-engineers-blueprints-laptop.webp'),
  imageAlt: 'Multidisciplinary engineering team reviewing plant blueprints and CAD diagnostics',
  secondaryImage: asset('images/client-showcase/10-south-asian-engineers-technical-drawings.webp'),
  secondaryAlt: 'Engineering specialists examining structural and process technical drawings on site',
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
    { label: 'Former Role', value: 'Director – Marketing Operations, OISD' },
    { label: 'Background', value: 'Mechanical Engineering & IOCL Leadership' },
    { label: 'Certification', value: 'Certified Safety Auditor' },
  ],
  keyStrengths: [
    'Oil & Gas',
    'Industrial Safety',
    'Risk Management',
    'Safety Governance',
    'Regulatory Compliance',
    'Strategic Partnerships',
  ],
  paragraphs: [
    "Mr. Ranjan Srivastava is an accomplished Oil & Gas industry leader and Mechanical Engineering graduate with nearly four decades of distinguished experience in India's petroleum sector. He has held senior leadership positions at Indian Oil Corporation Limited (IOCL) and the Oil Industry Safety Directorate (OISD), contributing significantly to operational excellence, industrial safety and industry-wide safety initiatives.",
    'During his illustrious career, he held key responsibilities, including Director – Marketing Operations at OISD. His professional expertise spans Marketing Operations, Industrial Safety, Risk Management, Safety Governance, Regulatory Compliance and Organisational Excellence.',
    'He has been closely associated with initiatives aimed at strengthening the safety ecosystem of the Oil & Gas industry, fostering a proactive safety culture, enhancing operational standards and developing institutional capabilities. A Certified Auditor, he brings extensive experience in safety assessments, audits, regulatory frameworks and stakeholder engagement.',
    'His long-standing association with industry leaders, regulatory institutions and senior management has equipped him with a comprehensive understanding of the strategic, operational and technological challenges facing the energy and industrial sectors.',
    "At ABRACORE GLOBAL PRIVATE LIMITED, Mr. Srivastava is spearheading the company's strategic vision to emerge as a leading provider of integrated industrial safety solutions, advanced safety technologies and innovative risk-management systems. He is focused on building strategic global partnerships, leveraging emerging technologies and delivering innovative solutions that enable safer, smarter and sustainable industrial operations.",
  ],
  philosophy:
    'His leadership philosophy is anchored in integrity, professional excellence, innovation and an unwavering commitment to safety.',
};

export const PHILOSOPHY_BANNER = {
  headline: 'Safety. Innovation. Excellence.',
  subCopy:
    'Three fundamental principles guiding every audit, engineering coordination mandate, technology integration, and partner engagement.',
  image: asset('images/client-showcase/08-oilfield-technician-drilling-rigs-dusk.webp'),
  imageAlt: 'Oilfield safety specialist overlooking industrial drilling rigs at dusk',
};

export const BUSINESS_VERTICALS: BusinessVertical[] = [
  {
    id: 'vertical-hse',
    index: '01',
    letter: 'A',
    shortLabel: 'HSE & Safety Consulting',
    title: 'HSE & Safety Consulting',
    standardFocus: 'OISD, ISO 45001 & Process Safety Management',
    summary:
      'Supporting industries in strengthening safety management systems, improving safety culture, and achieving operational excellence.',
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
    image: asset('images/client-showcase/05-safety-engineer-gas-flange-inspection.webp'),
    imageAlt: 'Safety engineer conducting handheld gas leak detection on a high-pressure flange',
    accentHex: '#10B981',
    accentName: 'emerald',
    gallery: [
      {
        label: 'Flange & Gas Integrity Audit',
        image: asset('images/client-showcase/05-safety-engineer-gas-flange-inspection.webp'),
        alt: 'Safety engineer conducting handheld gas leak detection on a high-pressure flange',
      },
      {
        label: 'Field HSE Coordination',
        image: asset('images/client-showcase/07-field-engineers-tablet-radio.webp'),
        alt: 'Field safety engineers coordinating digital audit checklists via rugged tablet and radio',
      },
      {
        label: 'Night-Shift Safety Inspection',
        image: asset('images/client-showcase/18-night-shift-safety-inspector-walkway.webp'),
        alt: 'Night-shift safety inspector conducting plant walkway compliance patrol',
      },
    ],
  },
  {
    id: 'vertical-epc',
    index: '02',
    letter: 'B',
    shortLabel: 'Engineering & EPC',
    title: 'Engineering & EPC Solutions',
    summary:
      'Facilitating engineering and project-related solutions through technical expertise, strategic partnerships, and professional project support.',
    standardFocus: 'Multidisciplinary EPC & Project Coordination',
    services: [
      'Engineering consultancy and project support',
      'Industrial infrastructure solutions',
      'Project management and technical coordination',
      'Engineering and procurement support',
      'EPC partnerships and execution support',
      'Industrial project development',
    ],
    image: asset('images/client-showcase/06-engineers-inspecting-pipeline-valve.webp'),
    imageAlt: 'Process engineers inspecting mainline industrial pipeline valve assemblies',
    accentHex: '#F59E0B',
    accentName: 'amber',
    gallery: [
      {
        label: 'Pipeline & Valve Engineering',
        image: asset('images/client-showcase/06-engineers-inspecting-pipeline-valve.webp'),
        alt: 'Process engineers inspecting mainline industrial pipeline valve assemblies',
      },
      {
        label: 'Blueprint & CAD Review',
        image: asset('images/client-showcase/09-diverse-engineers-blueprints-laptop.webp'),
        alt: 'Multidisciplinary engineering team reviewing plant blueprints and CAD diagnostics',
      },
      {
        label: 'Technical Drawings & Control',
        image: asset('images/client-showcase/10-south-asian-engineers-technical-drawings.webp'),
        alt: 'Engineering specialists examining structural and process technical drawings on site',
      },
    ],
  },
  {
    id: 'vertical-digital',
    index: '03',
    letter: 'C',
    shortLabel: 'Safety Tech & Digitalisation',
    title: 'Safety Technology & Digitalisation',
    standardFocus: 'AI Risk Telemetry, IoT & UAV Inspection',
    summary:
      'Recognising technology as a key enabler of safer and smarter industrial operations through continuous real-time risk monitoring and autonomous inspection.',
    services: [
      'AI-enabled safety monitoring',
      'IoT-based industrial safety solutions',
      'Smart surveillance and monitoring systems',
      'Drone-based industrial inspection solutions',
      'Digital safety management systems',
      'Real-time risk monitoring technologies',
      'Advanced industrial safety solutions',
    ],
    image: asset('images/client-showcase/21-ai-ppe-compliance-monitoring.webp'),
    imageAlt: 'AI computer-vision PPE compliance monitoring dashboard over industrial plant floor',
    accentHex: '#06B6D4',
    accentName: 'cyan',
    gallery: [
      {
        label: 'AI PPE Compliance Vision',
        image: asset('images/client-showcase/21-ai-ppe-compliance-monitoring.webp'),
        alt: 'AI computer-vision PPE compliance monitoring dashboard over industrial plant floor',
      },
      {
        label: 'Control Room Telemetry',
        image: asset('images/client-showcase/16-plant-operators-control-room.webp'),
        alt: 'Plant operators monitoring live telemetry and distributed control room displays',
      },
      {
        label: 'Overhead Smart Surveillance',
        image: asset('images/client-showcase/17-technicians-pipework-overhead-cctv.webp'),
        alt: 'Plant technicians working beneath industrial pipework with overhead AI CCTV monitoring',
      },
    ],
  },
  {
    id: 'vertical-products',
    index: '04',
    letter: 'D',
    shortLabel: 'Products & Representation',
    title: 'Industrial Products & Technology Representation',
    standardFocus: 'Certified Fire, Gas & Process Hardware OEMs',
    summary:
      'Connecting industries with innovative products and specialised technologies from reputed domestic and international manufacturers.',
    services: [
      'Industrial safety equipment',
      'Fire detection and protection technologies',
      'Gas detection and monitoring systems',
      'Specialised industrial products',
      'Global technology partnerships',
      'Product sourcing and technical representation',
    ],
    image: asset('images/client-showcase/13-studio-flameproof-gas-detector.webp'),
    imageAlt: 'ATEX and IECEx flameproof industrial gas detector unit in studio view',
    accentHex: '#3B82F6',
    accentName: 'indigo',
    gallery: [
      {
        label: 'Flameproof Gas Detector',
        image: asset('images/client-showcase/13-studio-flameproof-gas-detector.webp'),
        alt: 'ATEX and IECEx flameproof industrial gas detector unit in studio view',
      },
      {
        label: 'Gas Transmitter & Beacon',
        image: asset('images/client-showcase/11-gas-transmitter-red-warning-beacon.webp'),
        alt: 'Hazardous-area fixed gas transmitter paired with red visual warning beacon',
      },
      {
        label: 'Rugged Digital Gas Monitor',
        image: asset('images/client-showcase/12-rugged-digital-gas-monitor.webp'),
        alt: 'Rugged handheld multi-gas digital detector for field plant operations',
      },
      {
        label: 'Sensor Calibration Lab',
        image: asset('images/client-showcase/14-lab-engineer-calibrating-sensors.webp'),
        alt: 'Instrumentation engineer calibrating precision industrial gas sensors in laboratory',
      },
    ],
  },
];

export const INDUSTRIES_INTRO =
  'ABRACORE GLOBAL delivers specialised solutions across a wide spectrum of industrial sectors, understanding sector-specific challenges and aligning every intervention with operational requirements, safety expectations, and business objectives.';

export const INDUSTRIES: IndustrySector[] = [
  {
    id: 'oil-gas',
    name: 'Oil & Gas',
    context: 'Upstream, midstream & terminal integrity',
    focusArea: 'OISD-STD & Offshore Asset Integrity',
    previewImage: asset('images/client-showcase/04-offshore-oil-gas-platform-dawn.webp'),
    previewAlt: 'Offshore oil and gas production platform illuminated at dawn',
  },
  {
    id: 'refineries',
    name: 'Petroleum Refineries',
    context: 'Turnaround safety, PSM & hazard containment',
    focusArea: 'HAZOP, SIL & Fire Protection Engineering',
    previewImage: asset('images/client-showcase/02-sunset-oil-refinery-skyline.webp'),
    previewAlt: 'Petroleum refinery distillation towers and piping skyline at sunset',
  },
  {
    id: 'petrochemicals',
    name: 'Petrochemicals',
    context: 'High-pressure process monitoring & gas detection',
    focusArea: 'Continuous Toxic & Flammable Gas Detection',
    previewImage: asset('images/client-showcase/01-petrochemical-refinery-aerial.webp'),
    previewAlt: 'Aerial view of an integrated petrochemical complex and tank farm',
  },
  {
    id: 'fertilisers',
    name: 'Fertilisers and Chemicals',
    context: 'Hazardous material handling & emergency readiness',
    focusArea: 'MSIHC Compliance & Containment Audits',
    previewImage: asset('images/client-showcase/11-gas-transmitter-red-warning-beacon.webp'),
    previewAlt: 'Industrial chemical plant gas transmitter and emergency warning beacon',
  },
  {
    id: 'power',
    name: 'Power Generation',
    context: 'Thermal, captive & utility grid infrastructure',
    focusArea: 'NFPA 850 Fire Protection & Grid Instrumentation',
    previewImage: asset('images/client-showcase/03-industrial-plant-turnaround.webp'),
    previewAlt: 'Large-scale power and industrial plant turnaround maintenance operations',
  },
  {
    id: 'steel',
    name: 'Steel and Metals',
    context: 'High-temperature plant safety & heavy EPC support',
    focusArea: 'Molten Metal Hazard Control & PPE Governance',
    previewImage: asset('images/client-showcase/18-night-shift-safety-inspector-walkway.webp'),
    previewAlt: 'Night-shift safety inspector overseeing heavy steel and plant operations',
  },
  {
    id: 'manufacturing',
    name: 'Industrial Manufacturing',
    context: 'Plant compliance, automation & HSE systems',
    focusArea: 'ISO 45001 SMS & Machine Safety Automation',
    previewImage: asset('images/client-showcase/15-factory-engineers-robotic-arms.webp'),
    previewAlt: 'Manufacturing engineers supervising automated industrial robotic assembly lines',
  },
  {
    id: 'infrastructure',
    name: 'Infrastructure and EPC',
    context: 'Project coordination, engineering & site safety',
    focusArea: 'Multidisciplinary EPC Site Safety Controls',
    previewImage: asset('images/client-showcase/10-south-asian-engineers-technical-drawings.webp'),
    previewAlt: 'EPC engineering leads reviewing structural schematics on site',
  },
  {
    id: 'psu',
    name: 'Government and Public Sector Undertakings',
    context: 'Compliant procurement, governance & national assets',
    focusArea: 'Statutory Audits & OEM Technical Representation',
    previewImage: asset('images/client-showcase/16-plant-operators-control-room.webp'),
    previewAlt: 'Centralized control room engineers monitoring national industrial infrastructure',
  },
];

export const APPROACH_INTRO =
  'At ABRACORE GLOBAL, every industrial challenge requires a practical, reliable, and technology-oriented solution built on five disciplined pillars.';

export const APPROACH_STEPS: ApproachStep[] = [
  {
    step: '01',
    title: 'Understand',
    description: 'Identify customer requirements and operational challenges.',
    deliverable: 'Site Discovery & Operational Baseline',
  },
  {
    step: '02',
    title: 'Assess',
    description: 'Evaluate technical, safety and operational requirements.',
    deliverable: 'Gap Audit, Risk Matrix & Feasibility Brief',
  },
  {
    step: '03',
    title: 'Innovate',
    description: 'Identify suitable technologies and engineering solutions.',
    deliverable: 'Solution Architecture & OEM Technology Fit',
  },
  {
    step: '04',
    title: 'Collaborate',
    description: 'Work with qualified technology partners, specialists and implementation agencies.',
    deliverable: 'Integrated Partner & EPC Mobilisation',
  },
  {
    step: '05',
    title: 'Deliver',
    description: 'Focus on quality, reliability, accountability and customer satisfaction.',
    deliverable: 'Commissioned Execution & Lifecycle Governance',
  },
];

export const PARTNERSHIPS_CONTENT = {
  heading: 'Connecting Global Technologies with Indian Industries',
  backdropImage: asset('images/client-showcase/19-corporate-team-boardroom-dubai-skyline.webp'),
  backdropAlt: 'International executive team collaborating in glass boardroom overlooking skyline',
  spotlightImage: asset('images/client-showcase/20-executives-handshake-3d-turbine.webp'),
  spotlightAlt: 'Global technology partners sealing industrial turbine and engineering alliance',
  paragraphs: [
    'The future of industrial development will be shaped by innovation, digitalisation, and advanced technologies.',
    'ABRACORE GLOBAL establishes strategic associations with international technology companies, specialised solution providers, and engineering organisations to facilitate the introduction and deployment of globally relevant technologies in the Indian industrial sector.',
    'We build partnerships anchored in technical excellence, mutual trust, and long-term business opportunities.',
  ],
  corridors: [
    {
      id: 'europe',
      region: 'Europe / DACH',
      hubCity: 'Frankfurt & Zurich',
      focus: 'Process Safety Instrumentation & SIL Systems',
      transferDetail:
        'Bringing ATEX/IECEx-certified process safety instrumentation, hazard containment engineering, and European audit methodologies to Indian refineries and chemical complexes.',
      coords: { x: 486, y: 122 },
    },
    {
      id: 'north-america',
      region: 'North America',
      hubCity: 'Houston & Calgary',
      focus: 'AI/IoT Risk Analytics & Gas Detection OEMs',
      transferDetail:
        'Connecting North American predictive safety analytics, real-time telemetry platforms, and continuous gas detection hardware into upstream, midstream, and petrochemical facilities.',
      coords: { x: 212, y: 168 },
    },
    {
      id: 'east-asia',
      region: 'East Asia',
      hubCity: 'Tokyo & Seoul',
      focus: 'Autonomous Inspection & Industrial Robotics',
      transferDetail:
        'Deploying high-precision drone inspection workflows, thermal monitoring cameras, and automated plant surveillance for zero-downtime asset integrity.',
      coords: { x: 778, y: 162 },
    },
    {
      id: 'middle-east',
      region: 'Middle East',
      hubCity: 'Abu Dhabi & Jubail',
      focus: 'Refinery Turnaround & EPC Alliances',
      transferDetail:
        'Sharing large-scale refinery shutdown safety practices, fire protection engineering, and EPC execution frameworks across joint energy infrastructure corridors.',
      coords: { x: 562, y: 196 },
    },
  ] as PartnershipCorridor[],
};

export const DIFFERENTIATORS: Differentiator[] = [
  {
    title: 'Integrated Solutions',
    description: 'A comprehensive approach to safety, engineering and industrial requirements.',
  },
  {
    title: 'Technology Orientation',
    description: 'Focus on innovative and emerging industrial technologies.',
  },
  {
    title: 'Industry Understanding',
    description: 'Solutions designed around the practical needs of industrial operations.',
  },
  {
    title: 'Strategic Partnerships',
    description: 'Collaboration with specialised domestic and international technology providers.',
  },
  {
    title: 'Professional Governance',
    description: 'Commitment to transparency, accountability and ethical business practices.',
  },
  {
    title: 'Customer Focus',
    description: 'Long-term relationships built on reliability and mutual trust.',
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
  'Engineering & EPC',
  'Safety Tech / Digitalisation',
  'Product Sourcing & OEM Partnership',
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
