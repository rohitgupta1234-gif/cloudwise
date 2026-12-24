import type {
  DeploymentModel,
  DeploymentModelDetails,
  FlashcardItem,
  QuizQuestion,
  ServiceModel,
  ServiceModelDetails,
} from '../types';

export const NIST_CHARACTERISTICS = [
  {
    id: 'on-demand',
    title: 'On-Demand Self-Service',
    description:
      'Users can automatically provision compute, storage, or apps whenever needed without waiting for human interaction with the provider.',
    example: 'Launching a virtual machine in seconds from a web console.',
  },
  {
    id: 'broad-network',
    title: 'Broad Network Access',
    description:
      'Cloud capabilities are accessible over standard network protocols from laptops, phones, tablets, and thin clients.',
    example: 'Opening a cloud IDE or dashboard from both a campus lab PC and a smartphone.',
  },
  {
    id: 'resource-pooling',
    title: 'Resource Pooling',
    description:
      'The provider pools physical servers, storage, and networking to serve multiple customers dynamically using multi-tenancy.',
    example: 'Multiple student apps sharing one physical server safely via virtualization.',
  },
  {
    id: 'rapid-elasticity',
    title: 'Rapid Elasticity',
    description:
      'Resources can scale outward and inward automatically as demand rises and falls, giving the illusion of near-unlimited capacity.',
    example: 'Adding extra instances during university exam result traffic spikes and removing them afterward.',
  },
  {
    id: 'measured-service',
    title: 'Measured Service',
    description:
      'Cloud usage is metered (hours, GB stored, requests, users) so both provider and customer have transparent visibility into billing.',
    example: 'Paying ₹6 per instance-hour for a Standard VM in ABES Cloud only for the hours it runs.',
  },
];

export const SERVICE_MODEL_DETAILS: Record<ServiceModel, ServiceModelDetails> = {
  IaaS: {
    model: 'IaaS',
    fullName: 'Infrastructure as a Service',
    tagline: 'Rent virtualized compute, storage, and networking with full OS-level control.',
    advantages: [
      'Maximum flexibility and control over operating systems, software stacks, and networking.',
      'No upfront hardware purchase required; pay for provisioned infrastructure.',
      'Ideal for migrating legacy applications or running custom infrastructure.',
    ],
    disadvantages: [
      'Highest administrative effort: you must patch OS updates, security rules, and runtimes.',
      'Risk of over-provisioning and paying for idle virtual machines if not monitored.',
      'Requires stronger sysadmin and networking knowledge.',
    ],
    userResponsibilities: [
      'Application code & data',
      'Runtime & middleware',
      'Operating system & security patches',
      'Firewall rules & VM scaling configuration',
    ],
    providerResponsibilities: [
      'Virtualization layer / hypervisor',
      'Physical servers & compute racks',
      'Physical storage arrays',
      'Data center networking, power & cooling',
    ],
    exampleUseCases: [
      'Custom virtual machines or lab environments',
      'High-performance batch processing & analytics',
      'Lift-and-shift migration of legacy enterprise apps',
      'Hosting custom databases with tailored OS tuning',
    ],
    whyAlternativeLessSuitable:
      'PaaS hides OS-level customization, while SaaS gives no control over backend architecture.',
  },
  PaaS: {
    model: 'PaaS',
    fullName: 'Platform as a Service',
    tagline: 'Deploy code on a managed platform without patching operating systems or servers.',
    advantages: [
      'Faster development and deployment since the provider manages OS, runtime, and scaling hooks.',
      'Reduces DevOps and server-administration overhead for small teams and startups.',
      'Built-in integrations for web frameworks, databases, and CI/CD workflows.',
    ],
    disadvantages: [
      'Less control over underlying OS configurations and low-level networking.',
      'Potential vendor lock-in if an app depends heavily on provider-specific services.',
      'Can be costlier per compute-hour than bare VMs if runtimes stay idle.',
    ],
    userResponsibilities: [
      'Application code & architecture',
      'Application data & user access rules',
      'Environment variables & deployment settings',
    ],
    providerResponsibilities: [
      'Managed runtime & middleware',
      'Operating system & security patching',
      'Virtualization & physical servers',
      'Storage infrastructure, networking & data center',
    ],
    exampleUseCases: [
      'Student and startup web applications & REST APIs',
      'Microservices deployed via managed containers',
      'Rapid hackathon prototypes and SaaS backends',
      'Automated CI/CD staging and production environments',
    ],
    whyAlternativeLessSuitable:
      'IaaS requires manual OS maintenance, while SaaS cannot host your custom-built application logic.',
  },
  SaaS: {
    model: 'SaaS',
    fullName: 'Software as a Service',
    tagline: 'Consume ready-to-use software over the internet via a subscription.',
    advantages: [
      'Zero infrastructure or server maintenance for the customer.',
      'Fastest time to value—sign in and start working immediately.',
      'Predictable per-user subscription pricing and automatic updates.',
    ],
    disadvantages: [
      'Least customization; you use the features the provider offers.',
      'Per-user license fees can become expensive as user count grows significantly.',
      'Data resides on the provider’s platform, raising vendor-dependency concerns.',
    ],
    userResponsibilities: [
      'User accounts, roles & permissions',
      'Uploaded content & business data',
      'Acceptable-use policies and license count',
    ],
    providerResponsibilities: [
      'Application code, updates & bug fixes',
      'Runtime, middleware & operating system',
      'Databases, storage & backup operations',
      'Virtualization, servers, networking & physical security',
    ],
    exampleUseCases: [
      'Email, chat, and office collaboration suites',
      'CRM, HR, and billing platforms',
      'Learning management systems (LMS) and ticketing tools',
      'Ready-made project tracking & analytics software',
    ],
    whyAlternativeLessSuitable:
      'IaaS and PaaS require engineering effort to build, secure, and maintain the software yourself.',
  },
};

export const DEPLOYMENT_MODEL_DETAILS: Record<DeploymentModel, DeploymentModelDetails> = {
  Public: {
    model: 'Public',
    fullName: 'Public Cloud',
    summary:
      'Infrastructure is owned by a third-party cloud provider and shared securely across multiple customers over the internet.',
    costConsiderations: 'Lowest upfront cost (OpEx); pay-as-you-go with strong economies of scale.',
    control: 'Low to medium (provider controls physical hardware).',
    scalability: 'Very high; elastic capacity available on demand.',
    maintenance: 'Provider handles hardware, facilities, and core platform maintenance.',
    securityResponsibilities: 'Shared responsibility model; tenant isolates apps, data, and IAM.',
    suitableUseCases: 'Student projects, startups, public websites, variable or spiky workloads.',
  },
  Private: {
    model: 'Private',
    fullName: 'Private Cloud',
    summary:
      'Cloud infrastructure is dedicated exclusively to a single organization, either on-premises or hosted by a third party.',
    costConsiderations: 'High upfront/fixed cost (CapEx or dedicated hosting fee); predictable capacity.',
    control: 'Very high; full control over hardware placement, network, and policies.',
    scalability: 'Limited by dedicated hardware capacity unless expanded.',
    maintenance: 'Organization (or contracted operator) manages infrastructure upkeep.',
    securityResponsibilities: 'Customer has primary control and responsibility for perimeter and compliance.',
    suitableUseCases: 'Banking, healthcare, defense, or workloads with strict regulatory isolation.',
  },
  Hybrid: {
    model: 'Hybrid',
    fullName: 'Hybrid Cloud',
    summary:
      'Combines private infrastructure (for sensitive/core workloads) with public cloud services (for elasticity and burst capacity).',
    costConsiderations: 'Balanced: fixed cost for private core + variable pay-as-you-go for public workloads.',
    control: 'High for sensitive data kept private; flexible for public-facing services.',
    scalability: 'High via cloud bursting to public cloud during peak demand.',
    maintenance: 'Complex; requires managing integration, networking, and policies across both environments.',
    securityResponsibilities: 'Split carefully across private systems, public cloud, and connecting links.',
    suitableUseCases: 'Enterprises modernizing legacy systems, e-commerce keeping payments private while bursting web tiers.',
  },
  Community: {
    model: 'Community',
    fullName: 'Community Cloud',
    summary:
      'Infrastructure is shared by several organizations with common compliance, security, or mission requirements.',
    costConsiderations: 'Moderate; infrastructure costs are split among participating organizations.',
    control: 'Medium; governed jointly by community members or a trusted host.',
    scalability: 'Moderate; bounded by the shared pool agreed upon by member organizations.',
    maintenance: 'Shared governance model between member organizations or a third-party operator.',
    securityResponsibilities: 'Tailored to shared regulatory standards (e.g., government or research consortium rules).',
    suitableUseCases: 'Universities, research consortia, healthcare networks, or government agencies.',
  },
};

export const ANALOGIES: Record<ServiceModel, { analogy: string; explanation: string }> = {
  IaaS: {
    analogy: 'Renting an empty kitchen',
    explanation:
      'The landlord provides the building, water, gas, and oven (infrastructure). You bring the ingredients, recipes, and cook everything yourself (OS, runtime, app).',
  },
  PaaS: {
    analogy: 'Ordering meal kits or pizza dough & sauce',
    explanation:
      'The kitchen setup and prep tools are handled for you (OS and runtime). You simply combine toppings and bake your own creation (your code and data).',
  },
  SaaS: {
    analogy: 'Dining at a restaurant',
    explanation:
      'Everything from cooking to cleaning is done by the staff. You just sit down, order from the menu, and enjoy the finished meal (ready-to-use software).',
  },
};

export const SHARED_RESPONSIBILITY_LAYERS = [
  { layer: 'Data & Access Control', iaas: 'Customer', paas: 'Customer', saas: 'Customer' },
  { layer: 'Application Code', iaas: 'Customer', paas: 'Customer', saas: 'Provider' },
  { layer: 'Runtime & Middleware', iaas: 'Customer', paas: 'Provider', saas: 'Provider' },
  { layer: 'Operating System', iaas: 'Customer', paas: 'Provider', saas: 'Provider' },
  { layer: 'Virtualization', iaas: 'Provider', paas: 'Provider', saas: 'Provider' },
  { layer: 'Servers & Storage Hardware', iaas: 'Provider', paas: 'Provider', saas: 'Provider' },
  { layer: 'Physical Networking & Data Center', iaas: 'Provider', paas: 'Provider', saas: 'Provider' },
];

export const CLOUD_ECONOMICS_TOPICS = [
  {
    id: 'capex-opex',
    title: 'CapEx vs. OpEx',
    summary:
      'Capital Expenditure (CapEx) means buying physical servers upfront and depreciating them over years. Operational Expenditure (OpEx) means paying only for what you consume each month.',
    keyTakeaway: 'Cloud shifts IT spending from large upfront investments to predictable operating bills.',
  },
  {
    id: 'pay-as-you-go',
    title: 'Pay-As-You-Go Pricing',
    summary:
      'Instead of committing to peak hardware capacity year-round, you pay per instance-hour, GB stored, or active user license.',
    keyTakeaway: 'Ideal for students, startups, and seasonal apps where demand changes over time.',
  },
  {
    id: 'elasticity-cost',
    title: 'Elasticity & Cost Optimization',
    summary:
      'Auto-scaling adds instances during traffic spikes and removes them during quiet hours so you avoid paying for idle capacity or suffering outages.',
    keyTakeaway: 'Right-sizing plus auto-scaling helps match supply to actual demand.',
  },
  {
    id: 'fixed-vs-variable',
    title: 'Fixed Costs vs. Variable Costs',
    summary:
      'Fixed costs stay constant (e.g., load balancer ₹100/mo, static IP ₹50/mo, private cloud base ₹5,000/mo), while variable costs grow with usage (VM hours, outbound GB).',
    keyTakeaway: 'Always separate baseline fixed charges from usage-based charges in estimates.',
  },
  {
    id: 'underutilized',
    title: 'Underutilized Resources',
    summary:
      'Running a High-Performance VM 24/7 at 10% CPU wastes most of your compute budget. Shutting down dev/test VMs at night drastically cuts cost.',
    keyTakeaway: 'In ABES Cloud, running 1 Standard VM for 8 hrs/day instead of 24 hrs/day cuts compute cost by 67%.',
  },
  {
    id: 'economies-of-scale',
    title: 'Economies of Scale',
    summary:
      'Large public cloud providers buy servers, power, and cooling in massive volume, lowering per-unit cost compared to a single organization building its own data center.',
    keyTakeaway: 'Shared infrastructure lets small teams access enterprise-grade reliability affordably.',
  },
];

export const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-1',
    category: 'Service Models',
    front: 'What is the main difference between IaaS and PaaS?',
    back: 'In IaaS, you manage the operating system, patches, runtime, and application. In PaaS, the provider manages the OS and runtime so you focus only on your application code and data.',
  },
  {
    id: 'fc-2',
    category: 'Deployment Models',
    front: 'Can IaaS run on a Private Cloud as well as a Public Cloud?',
    back: 'Yes! Service models (IaaS, PaaS, SaaS) describe WHAT layer you consume, while deployment models (Public, Private, Hybrid, Community) describe WHO owns/shares the infrastructure.',
  },
  {
    id: 'fc-3',
    category: 'NIST Characteristics',
    front: 'What does "Rapid Elasticity" mean?',
    back: 'The ability to automatically scale computing resources outward when demand spikes and inward when demand drops, matching capacity to workload.',
  },
  {
    id: 'fc-4',
    category: 'Cloud Economics',
    front: 'Why is cloud computing commonly linked to OpEx?',
    back: 'Because customers pay ongoing usage-based bills (monthly/hourly) instead of making large upfront hardware purchases (CapEx).',
  },
  {
    id: 'fc-5',
    category: 'Deployment Models',
    front: 'When is a Community Cloud preferred over a Public Cloud?',
    back: 'When multiple organizations share common regulatory, security, or research goals and want dedicated shared infrastructure tailored to those rules.',
  },
  {
    id: 'fc-6',
    category: 'Auto-Scaling',
    front: 'Why do auto-scaling policies use a cooldown period?',
    back: 'To prevent rapid "flapping" (scaling out and back in too quickly) while newly launched or terminated instances stabilize and reflect updated CPU metrics.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Service Models',
    question:
      'A student team wants to deploy their React + Node.js web app without manually installing security patches on Linux virtual machines. Which service model fits best?',
    options: ['IaaS', 'PaaS', 'SaaS', 'Community Cloud'],
    correctIndex: 1,
    explanation:
      'PaaS (Platform as a Service) lets developers deploy application code while the cloud provider handles the OS, patching, and runtime. Community Cloud is a deployment model, not a service model.',
  },
  {
    id: 'q2',
    category: 'Deployment Models',
    question:
      'A hospital keeps sensitive patient records on dedicated on-premises servers while bursting its public appointment portal to a public cloud during peak hours. Which deployment model is this?',
    options: ['Public Cloud', 'Private Cloud', 'Hybrid Cloud', 'SaaS'],
    correctIndex: 2,
    explanation:
      'Hybrid Cloud combines private infrastructure (for sensitive/core workloads) with public cloud services (for elasticity or public-facing apps).',
  },
  {
    id: 'q3',
    category: 'NIST Characteristics',
    question:
      'Paying ₹6 per instance-hour only for the hours a virtual machine runs best illustrates which NIST cloud characteristic?',
    options: [
      'Broad network access',
      'Resource pooling',
      'Measured service',
      'On-demand self-service',
    ],
    correctIndex: 2,
    explanation:
      'Measured service means cloud systems automatically meter resource usage (time, storage, bandwidth, users) for transparent monitoring and billing.',
  },
  {
    id: 'q4',
    category: 'Cloud Economics',
    question:
      'Which statement accurately compares CapEx and OpEx in cloud computing?',
    options: [
      'Public cloud always requires massive upfront hardware CapEx.',
      'OpEx converts upfront server purchases into recurring usage-based expenses.',
      'Fixed monthly costs only occur in Public Cloud.',
      'SaaS is always cheaper than IaaS regardless of user count.',
    ],
    correctIndex: 1,
    explanation:
      'OpEx shifts IT spending from upfront capital hardware purchases to ongoing operational payments tied to actual usage. Whether SaaS is cheaper depends on user count and workload.',
  },
  {
    id: 'q5',
    category: 'Auto-Scaling',
    question:
      'Why does an auto-scaling rule include a cooldown period between scaling actions?',
    options: [
      'To reduce the hourly price of virtual machines.',
      'To allow new instances to boot and stabilize before triggering another scaling decision.',
      'To convert IaaS workloads into SaaS workloads automatically.',
      'To bypass the maximum instance count limit.',
    ],
    correctIndex: 1,
    explanation:
      'A cooldown period prevents excessive scaling oscillation (flapping) by pausing subsequent scaling actions until metrics reflect the previous change.',
  },
];
