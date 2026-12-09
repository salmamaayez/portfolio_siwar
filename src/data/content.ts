/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH FOR ALL PORTFOLIO CONTENT
 * ─────────────────────────────────────────────────────────────────────────────
 *  Edit this file to update the site. Every section reads from here.
 *
 *  Sources used: Siwar's CV, the owner's description of the AGV PFE
 *  (Flutter · Node.js · Firebase · Raspberry Pi + ROS 2 mini-AGV) and of the
 *  Tunisie Telecom TT13 internship (Mahdia).
 *
 *  Rule: only VERIFIED information is filled in. Anything unknown is `null`
 *  (or an empty array) and the UI hides it — nothing fabricated is displayed.
 *  Fill a field → it appears on the site.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── Profile ─────────────────────────────────────────────────────────────────
export const profile = {
  firstName: 'Siwar',
  lastName: 'Maaoui',
  role: 'Engineering Student',
  track: 'Data Science',
  institution: 'Faculté des Sciences de Tunis',
  institutionShort: 'FST',
  tagline: 'Turning data into intelligence, and ideas into impact.',
  /** Rotating words in the hero. */
  rotatingRoles: ['Data Science', 'Machine Learning', 'Artificial Intelligence', 'Internet of Things'],
  /** Downloadable CV (file in public/cv/). Set to null to hide every CV button. */
  cv: '/cv/Siwar-Maaoui-CV.pdf' as string | null,
  photo: {
    cutout: '/images/siwar-cutout.webp', // background-removed portrait (hero)
    portrait: '/images/siwar-portrait.webp', // original photo, editorial crop (about)
    portraitFallback: '/images/siwar-portrait.jpg',
    alt: 'Portrait of Siwar Maaoui',
  },
  bio: [
    'I am an engineering student in Data Science at the Faculté des Sciences de Tunis (FST). Before that, I graduated with a bachelor’s degree (Licence) in Computer Science, specialised in software engineering and information systems.',
    'What draws me to data is a simple idea: when it is understood carefully, it can explain the world a little better and help people make better decisions. I work with Python and its data ecosystem — Pandas, NumPy, Matplotlib, Scikit-learn, TensorFlow — and with R.',
    'My path also runs through mobile development, IoT and robotics: from an ESP32 attendance system to the Sea-Robotics mobile application for piloting industrial AGV robots. I love the place where data meets real systems, and I am building my path toward becoming a data scientist whose work has concrete impact.',
  ],
  interests: [
    'Data Science',
    'Artificial Intelligence',
    'Data Analysis',
    'Machine Learning',
    'Internet of Things',
    'Intelligent Systems',
    'Software Development',
  ],
  languages: ['Arabic', 'French', 'English', 'Spanish'],
  hobbies: ['Reading', 'Gym', 'Cooking'],
  clubs: ['Club TryIT', 'Club Microsoft'],
}

// ── Education (About timeline, oldest → newest) ─────────────────────────────
export type Education = { id: string; title: string; detail: string; status?: string; period: string | null }
export const education: Education[] = [
  { id: 'bac', title: 'Baccalauréat', detail: 'Experimental Sciences', period: null },
  {
    id: 'licence',
    title: 'Licence in Computer Science',
    detail: 'Software Engineering & Information Systems',
    status: 'Graduated',
    period: null,
  },
  {
    id: 'fst',
    title: 'Engineering Degree — Data Science',
    detail: 'Faculté des Sciences de Tunis (FST)',
    status: 'In progress',
    period: null,
  },
]

// ── Contact (null = hidden) ─────────────────────────────────────────────────
export const contact: {
  email: string | null
  phone: string | null
  /** Set to true to publish the phone number on the site. */
  showPhone: boolean
  linkedin: string | null // full URL, e.g. https://www.linkedin.com/in/…
  github: string | null // full URL, e.g. https://github.com/…
  location: string | null
} = {
  email: 'maaouisiwar13@gmail.com',
  phone: '+216 99 948 650',
  showPhone: true,
  linkedin: 'https://www.linkedin.com/in/siwar-maaoui-aa6549331/',
  github: 'https://github.com/Siwar-Maawi',
  location: 'Mahdia, Tunisia',
}

// ── Skills ──────────────────────────────────────────────────────────────────
/**
 * Competence domains and tools come from the CV. No proficiency scores are
 * shown on purpose: none were provided, so none are invented.
 */
export type SkillDomain = {
  id: string
  title: string
  kicker: string
  description: string
  topics: string[]
  tools: string[]
  primary?: boolean
}

export const skillDomains: SkillDomain[] = [
  {
    id: 'ds',
    title: 'Data Science & Machine Learning',
    kicker: 'Core identity',
    description:
      'Predictive modelling, data analysis and artificial intelligence — understanding data, learning from it, and communicating it clearly.',
    topics: ['Predictive Modeling', 'Data Analysis', 'Data Visualization', 'Machine Learning', 'Artificial Intelligence'],
    tools: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Scikit-learn', 'TensorFlow', 'R'],
    primary: true,
  },
  {
    id: 'iot',
    title: 'IoT & Connected Systems',
    kicker: 'Physical world',
    description: 'Building IoT solutions with ESP32 and integrating sensors — where data is born.',
    topics: ['Internet of Things', 'Embedded Systems', 'Sensor Integration'],
    tools: ['ESP32', 'Arduino', 'Arduino IDE', 'Raspberry Pi'],
  },
  {
    id: 'dev',
    title: 'Mobile & Web Development',
    kicker: 'Products',
    description: 'Creating dynamic, interactive mobile applications and websites.',
    topics: ['Mobile Apps', 'Web Apps', 'Secure Authentication'],
    tools: ['Flutter', 'Dart', 'Node.js', 'HTML', 'CSS', 'Bootstrap'],
  },
  {
    id: 'arch',
    title: 'Software Architecture & Distributed Systems',
    kicker: 'Foundations',
    description: 'Designing service-oriented architectures (SOA) and distributing systems for scalability.',
    topics: ['SOA', 'Distributed Systems', 'Problem Solving'],
    tools: ['Java', 'C', 'RMI', 'CORBA', 'WebSocket'],
  },
  {
    id: 'ops',
    title: 'Networks, Security & Virtualization',
    kicker: 'Infrastructure',
    description: 'Networking fundamentals, data-security best practices and virtualization for resource efficiency.',
    topics: ['Networking', 'Data Security', 'Virtualization'],
    tools: ['Cisco Packet Tracer', 'VMware', 'Docker'],
  },
  {
    id: 'pm',
    title: 'Project Management',
    kicker: 'Method',
    description: 'Running projects with Agile methods and modelling systems with UML.',
    topics: ['Agile', 'UML Modeling'],
    tools: ['Jira', 'Lucidchart', 'UML'],
  },
]

// ── Projects ────────────────────────────────────────────────────────────────
export type StackLayer = { layer: string; tech: string; note: string }
export type ProjectVisual = 'agv' | 'dashboard' | 'mobile' | 'iot' | 'web'

export type Project = {
  id: string
  title: string
  subtitle: string
  category: string
  context: string
  status: string | null
  summary: string
  overview: string[]
  stack: StackLayer[]
  tags: string[]
  visual: ProjectVisual
  featured?: boolean
  /** Siwar's own verified contribution. */
  contribution: string[] | null
  // Optional, shown only when filled:
  features: string[] | null
  challenges: { challenge: string; solution: string }[] | null
  screenshots: { src: string; caption: string }[]
  demoUrl: string | null
  repoUrl: string | null
  period: string | null
}

export const projects: Project[] = [
  {
    id: 'agv',
    title: 'Autonomous Guided Vehicle — AGV',
    subtitle: 'An intelligent industrial mobility and management solution.',
    category: 'Robotics & IoT',
    context: 'Final-year project (PFE)',
    status: 'In progress',
    summary:
      'An end-to-end AGV solution: a mobile application to manage and pilot industrial AGV robots, a Node.js backend, Firebase in the cloud, and a mini-AGV prototype driven by a Raspberry Pi running ROS 2.',
    overview: [
      'Autonomous guided vehicles move materials inside industrial spaces without a human driver. This project tackles that challenge end-to-end — from the operator’s screen to the wheels of the vehicle.',
      'The solution brings together a cross-platform mobile application built with Flutter, a Node.js backend, Firebase as its cloud layer, and a miniature AGV prototype powered by a Raspberry Pi running ROS 2.',
    ],
    stack: [
      { layer: 'Interface', tech: 'Flutter', note: 'Sea-Robotics mobile app — manage & pilot AGVs' },
      { layer: 'Services', tech: 'Node.js', note: 'Backend application layer' },
      { layer: 'Cloud & Data', tech: 'Firebase', note: 'Cloud platform & data layer' },
      { layer: 'Physical prototype', tech: 'Raspberry Pi · ROS 2', note: 'Mini-AGV robotic prototype' },
    ],
    tags: ['Flutter', 'Node.js', 'Firebase', 'Raspberry Pi', 'ROS 2'],
    visual: 'agv',
    featured: true,
    contribution: [
      'Creating the Sea-Robotics mobile application, dedicated to the management and piloting of industrial AGV robots (work in progress).',
    ],
    features: null,
    challenges: null,
    screenshots: [],
    demoUrl: null,
    repoUrl: null,
    period: null,
  },
  {
    id: 'tt13',
    title: 'Access-Network KPI Dashboards',
    subtitle: 'Dynamic dashboards built on the KPIs of Tunisie Telecom access networks.',
    category: 'Data & Dashboards',
    context: 'Internship · Tunisie Telecom Mahdia · Project TT13',
    status: null,
    summary:
      'Internship project on turning the key performance indicators of Tunisie Telecom access networks into dynamic, decision-ready dashboards.',
    overview: [
      'Telecom access networks generate a continuous stream of key performance indicators (KPIs) that describe their quality of service.',
      'Project TT13 is about designing and generating dynamic dashboards from those KPIs, so that network performance can be monitored and understood at a glance.',
    ],
    stack: [],
    tags: ['KPIs', 'Dashboards', 'Telecom data'],
    visual: 'dashboard',
    contribution: null,
    features: null,
    challenges: null,
    screenshots: [],
    demoUrl: null,
    repoUrl: null,
    period: null,
  },
  {
    id: 'attendance',
    title: 'Real-Time IoT Attendance System',
    subtitle: 'An ESP32-based system that records student attendance in real time.',
    category: 'IoT',
    context: 'Project',
    status: null,
    summary: 'Development of an IoT system based on the ESP32 to mark student attendance in real time.',
    overview: ['An IoT system built around the ESP32 microcontroller that marks the presence of students in real time.'],
    stack: [],
    tags: ['ESP32', 'IoT'],
    visual: 'iot',
    contribution: null,
    features: null,
    challenges: null,
    screenshots: [],
    demoUrl: null,
    repoUrl: null,
    period: null,
  },
  {
    id: 'callcenter',
    title: 'Call-Center Request Manager',
    subtitle: 'A mobile app to manage customer requests for a call center.',
    category: 'Mobile',
    context: 'Project',
    status: null,
    summary: 'Creation of a mobile application for managing the customer requests of a call center, built with Flutter using the Agile methodology.',
    overview: [
      'A mobile application designed to manage the requests of a call center’s customers, built with Flutter and delivered with an Agile methodology.',
    ],
    stack: [],
    tags: ['Flutter', 'Agile'],
    visual: 'mobile',
    contribution: null,
    features: null,
    challenges: null,
    screenshots: [],
    demoUrl: null,
    repoUrl: null,
    period: null,
  },
  {
    id: 'gym',
    title: 'Secure Gym Web Application',
    subtitle: 'A secure web app for a gym, with session management and hashed passwords.',
    category: 'Web',
    context: 'Project',
    status: null,
    summary: 'Development of a secure web application for a gym, featuring session management and hashed passwords.',
    overview: ['A secure web application for a gym, with session management and password hashing at its core.'],
    stack: [],
    tags: ['Web', 'Security', 'Sessions', 'Password hashing'],
    visual: 'web',
    contribution: null,
    features: null,
    challenges: null,
    screenshots: [],
    demoUrl: null,
    repoUrl: null,
    period: null,
  },
]

// ── Experience ──────────────────────────────────────────────────────────────
export type Experience = {
  id: string
  organization: string
  unit: string | null
  kind: string
  title: string
  description: string
  period: string | null
  responsibilities: string[] | null
  technologies: string[] | null
  projectId?: string
}

export const experiences: Experience[] = [
  {
    id: 'agv',
    organization: 'Final-year project (PFE)',
    unit: null,
    kind: 'PFE · In progress',
    title: 'Sea-Robotics — AGV management & piloting app',
    description:
      'Creating the Sea-Robotics mobile application for the management and piloting of industrial AGV robots, within an AGV solution combining Flutter, Node.js, Firebase and a Raspberry Pi + ROS 2 mini-AGV prototype.',
    period: null,
    responsibilities: null,
    technologies: ['Flutter', 'Node.js', 'Firebase', 'Raspberry Pi', 'ROS 2'],
    projectId: 'agv',
  },
  {
    id: 'tt',
    organization: 'Tunisie Telecom',
    unit: 'Mahdia',
    kind: 'Internship',
    title: 'Project TT13 — Access-network KPI dashboards',
    description:
      'Internship at Tunisie Telecom (Mahdia) on project TT13: the design and generation of dynamic dashboards based on the key performance indicators of the operator’s access networks.',
    period: null, // e.g. 'Summer 2026'
    responsibilities: null,
    technologies: null,
    projectId: 'tt13',
  },
]

// ── Certifications ──────────────────────────────────────────────────────────
export type Certification = {
  id: string
  title: string
  domain: string
  year: string
  issuer: string | null
  credentialId: string | null
  credentialUrl: string | null
}

export const certifications: Certification[] = [
  {
    id: 'iot-2024',
    title: 'IoT Certification',
    domain: 'Internet of Things',
    year: '2024',
    issuer: null,
    credentialId: null,
    credentialUrl: null,
  },
]

// ── Navigation ──────────────────────────────────────────────────────────────
export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'lab', label: 'Data Lab' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
] as const
