/**
 * All site content lives here. Components only render what this file
 * provides, so updating the resume never requires touching UI code.
 */

export interface Link {
  label: string;
  href: string;
}

export interface Role {
  company: string;
  /** Short context about the company, e.g. a spin-off, shown under its name */
  companyNote?: string;
  title: string;
  location: string;
  /** ISO year-month, e.g. "2022-01" */
  start: string;
  /** ISO year-month, or null for a current role */
  end: string | null;
  highlights: string[];
  tech: string[];
}

export interface SkillGroup {
  category: string;
  skills: string[];
  /** Shown before "Show all skills" on the site, and the only groups printed. */
  featured?: boolean;
}

export interface Project {
  name: string;
  description: string;
  tech: string[];
  links: Link[];
}

/** Something you've made that people can use, listed on the hub page. */
export interface HubProject {
  name: string;
  /** Short line under the name */
  detail: string;
  href: string;
  /** Square image in `hub/static/` */
  icon: string;
}

export interface Education {
  institution: string;
  program: string;
  location: string;
  startYear: number;
  endYear: number;
  honours: string[];
}

export interface Profile {
  name: string;
  title: string;
  location: string;
  /**
   * What roles you're open to, e.g. "Open to remote and hybrid roles". Shown
   * next to the location (also on the PDF), and the Contact section then says
   * you're open to new opportunities. Leave it out when you aren't looking.
   */
  availability?: string;
  summary: string;
  /** One-sentence headline shown at the top of the About section */
  aboutHeadline: string;
  about: string[];
  /** Photo in `public/`, shown in the hero. Initials are shown without one. */
  headshot?: { src: string; alt: string };
  /** Main technologies, shown in the hero's terminal card */
  coreStack: string[];
  /** Areas of focus, shown in the hero's terminal card */
  focus: string[];
  /** ISO year-month the career started; used to compute years of experience */
  careerStart: string;
  email: string;
  socials: Link[];
  experience: Role[];
  skills: SkillGroup[];
  projects: Project[];
  /** Shown under "Things I've made" on the hub page, not on the resume */
  hubProjects: HubProject[];
  education: Education[];
  /** Path to the downloadable PDF resume, served from `public/` */
  resumePdf: string;
  /** Public URL of the live site, used for SEO and link previews */
  siteUrl: string;
  /** The hub page at the apex domain, which links to this site and profiles */
  hubUrl: string;
}

export const profile: Profile = {
  name: "Patrick Kearney",
  title: "Software Engineer",
  location: "London, Ontario, Canada",
  // Not looking right now. Uncomment to show it again (then run resume:pdf).
  // availability: "Open to remote and hybrid roles",
  summary:
    "Backend-focused software engineer building transactional services, third-party integrations and workflow-driven APIs on AWS. I design for reliability and security, and ship well-tested code in Java and TypeScript.",
  aboutHeadline:
    "Software engineer building backend platforms and integrations at CARFAX and Mobility Global since 2022.",
  about: [
    "I work across Java and TypeScript services on AWS, focusing on payment-provider integrations, tax, and modernizing legacy platforms. Recent work includes designing a Tax API, building a commerce platform on MedusaJS, and migrating long-running Java services to Java 17 and serverless TypeScript.",
    "I prioritize reliability, secure handling of sensitive data, and strong automated test coverage.",
  ],
  headshot: { src: "/headshot.jpg", alt: "Patrick Kearney" },
  coreStack: ["Java", "Spring Boot", "TypeScript", "AWS"],
  focus: [
    "Payment Platforms",
    "API Design",
    "Legacy Modernization",
    "AI-Assisted Development",
  ],
  careerStart: "2022-01",
  email: "patrick.kearney27@gmail.com",
  socials: [
    { label: "GitHub", href: "https://github.com/peakears" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/pkearney4/" },
  ],
  experience: [
    {
      company: "Mobility Global",
      companyNote:
        "CARFAX's parent company, spun off from S&P Global in July 2026",
      title: "Software Engineer",
      location: "London, ON",
      start: "2026-10",
      end: null,
      highlights: [
        "Extended a service to support multi-product orders with per-item tax calculation, so multiple teams can sell multiple products.",
        "Own the on-call rotation for consumer-facing payments, tax services and transactional databases.",
      ],
      tech: [
        "Java",
        "TypeScript",
        "AWS EKS",
        "AWS Lambda",
        "Aurora PostgreSQL",
      ],
    },
    {
      company: "CARFAX",
      title: "Software Engineer",
      location: "London, ON",
      start: "2025-03",
      end: "2026-09",
      highlights: [
        "Co-designed and helped build a new payments and tax platform on the open-source MedusaJS commerce framework.",
        "Built and maintained services for carts and the full payment lifecycle (authorize, capture, refund) across multiple payment providers, using synchronous and asynchronous workflows.",
        "Added configurable payment-provider setup for multiple teams, with secure credential management.",
        "Modelled and persisted commerce data in PostgreSQL.",
        "Designed a Java 17 tax API, first adopted by another team and later used internally by the new platform.",
      ],
      tech: [
        "Java 17",
        "TypeScript",
        "MedusaJS",
        "PostgreSQL",
        "AWS Secrets Manager",
        "Vertex",
      ],
    },
    {
      company: "CARFAX",
      title: "Associate Software Engineer",
      location: "London, ON",
      start: "2022-01",
      end: "2025-03",
      highlights: [
        "Maintained integrations with multiple payment providers for the consumer purchase flow.",
        "Upgraded 10+ payment services from Java 8 to Java 17 and replaced a legacy payment-gateway SDK with direct API integrations.",
        "Replaced the last active endpoint of a legacy Java monolith with a TypeScript AWS Lambda, migrating traffic with zero downtime and automating its encryption key rotation, so the monolith could be retired and archived.",
        "Built a Google Pay proof of concept and ran an A/B test to evaluate it, using the results to guide the rollout decision.",
      ],
      tech: [
        "Java",
        "Spring Boot",
        "TypeScript",
        "AWS Lambda",
        "AWS Secrets Manager",
      ],
    },
  ],
  skills: [
    {
      category: "Languages",
      featured: true,
      skills: ["Java", "TypeScript", "JavaScript", "SQL"],
    },
    {
      category: "Backend & APIs",
      featured: true,
      skills: [
        "Spring Boot",
        "Node.js",
        "Express",
        "MedusaJS",
        "REST",
        "OpenAPI / Swagger",
        "Zod",
      ],
    },
    {
      category: "Frontend",
      featured: true,
      skills: ["React", "Next.js", "Tailwind CSS"],
    },
    {
      category: "Cloud (AWS)",
      featured: true,
      skills: [
        "Lambda",
        "API Gateway",
        "EKS (Kubernetes)",
        "ECS / Fargate",
        "RDS / Aurora",
        "SQS",
        "S3",
        "EventBridge",
        "SES",
        "EC2",
        "IAM",
        "KMS",
        "Secrets Manager",
        "CloudWatch",
      ],
    },
    {
      category: "Infrastructure & CI/CD",
      featured: true,
      skills: [
        "AWS CDK",
        "Terraform",
        "Serverless Framework",
        "Docker",
        "Gloo Gateway",
        "GitLab CI",
        "Jenkins",
      ],
    },
    {
      category: "Databases",
      featured: true,
      skills: ["PostgreSQL", "MySQL", "Redis", "DynamoDB", "MongoDB"],
    },
    {
      category: "Payments & Commerce",
      featured: true,
      skills: [
        "PayPal",
        "Amazon Pay",
        "Google Pay",
        "Chase Orbital",
        "Vertex (tax)",
        "PCI DSS (SAQ A & D)",
        "Optimizely A/B testing",
      ],
    },
    {
      category: "Testing",
      featured: true,
      skills: [
        "JUnit",
        "Mockito",
        "Jest",
        "Vitest",
        "React Testing Library",
        "Playwright",
      ],
    },
    {
      category: "Observability & Collaboration",
      featured: true,
      skills: [
        "New Relic",
        "Grafana",
        "PagerDuty",
        "CloudWatch",
        "Git",
        "GitHub",
        "GitLab",
        "Agile",
      ],
    },
    {
      category: "Build & Dev Tools",
      skills: ["Gradle", "Maven", "Linux", "Bash / Zsh"],
    },
    {
      category: "AI-Assisted Development",
      featured: true,
      skills: ["Claude Code", "GitHub Copilot"],
    },
    {
      category: "Currently Learning",
      skills: [
        "Agentic AI-first development",
        "AWS ML Engineer – Associate (studying)",
      ],
    },
  ],
  education: [
    {
      institution: "Fanshawe College",
      program: "Computer Programming Analyst",
      location: "London, ON",
      startYear: 2018,
      endYear: 2021,
      honours: ["President's Honour Roll"],
    },
  ],
  resumePdf: "/resume.pdf",
  siteUrl: "https://patrickkearney.dev/resume",
  hubUrl: "https://patrickkearney.dev",
  hubProjects: [
    {
      name: "Spot On",
      detail: "A daily trivia game",
      href: "https://trivia.patrickkearney.dev",
      icon: "/icons/spot-on.png",
    },
    {
      name: "Hat Trick",
      detail: "A sports scores app for Android",
      href: "https://github.com/peakears/hat-trick",
      icon: "/icons/hat-trick.png",
    },
  ],
  projects: [
    {
      name: "Hat Trick",
      description:
        "An open-source Android scores app for multiple professional sports leagues. It runs entirely on-device against public league APIs, with no backend. League adapters share one contract, zod validates every response, and live scores update in the background.",
      tech: [
        "React Native",
        "Expo",
        "TypeScript",
        "Zod",
        "Vitest",
        "GitHub Actions",
      ],
      links: [
        {
          label: "Source",
          href: "https://github.com/peakears/hat-trick",
        },
        {
          label: "Download",
          href: "https://github.com/peakears/hat-trick/releases/latest",
        },
      ],
    },
    {
      name: "Personal Resume Website",
      description:
        "The statically exported Next.js site this resume is built from. One typed data file renders the web page, a one-page PDF and JSON Resume. Includes an interactive terminal and a canvas mini-golf game, with unit, E2E and accessibility tests in CI.",
      tech: [
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "Canvas API",
        "Vitest",
        "Playwright",
      ],
      links: [
        {
          label: "Source",
          href: "https://github.com/peakears/resume-site",
        },
      ],
    },
  ],
};
