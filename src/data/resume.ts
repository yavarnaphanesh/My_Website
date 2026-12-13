// All site content lives here. Edit this file to change what the site says.

export type Work = {
  name: string;
  context: string;
  description: string;
  tags: string[];
  url?: string;
  status?: string;
};

export type Room = {
  id: string;
  door: string;
  title: string;
  intro: string;
  paint: string;
  work: Work[];
};

export type Chapter = {
  year: string;
  role: string;
  company: string;
  period: string;
  project?: string;
  highlights: string[];
};

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const resume = {
  name: "Phanesh Yavarna",
  shortName: "Phanesh",
  role: "Data Engineer",
  boardRoles: ["DATA ENGINEER", "DATA ANALYST", "PRODUCT BUILDER", "CLAUDE CODE"],
  location: "Hyderabad, India",
  timezone: "Asia/Kolkata",
  availability: "Open to data roles and freelance builds",
  headline: "I move financial data safely, then I build the products around it.",
  heroTitle: ["Pipelines by day.", "Products by night."],
  heroSummary:
    "By day I keep financial data clean at Cognizant. After hours I ship full products with Claude Code.",
  proof: ["7+ yrs in data", "Cognizant", "4 shipped products", "SQL · Python · Azure"],
  summary:
    "Data Engineer at Cognizant with 7+ years across banking and enterprise data: SQL, Python, Power BI and Azure. After hours I ship full products with Claude Code, from GST invoicing to hyperlocal search.",
  email: "yavarnaphanesh@gmail.com",
  phone: "",
  links: {
    github: "https://github.com/yavarnaphanesh",
    linkedin: "https://www.linkedin.com/in/phanesh-yavarna",
  },
  photos: {
    portrait: `${base}/photos/portrait.jpg`,
    // Hero: portrait.jpg with the studio background removed (transparent WebP),
    // cropped to left 110, top 200, 760x1450
    heroPortrait: `${base}/photos/portrait-cutout.webp`,
    candid: `${base}/photos/candid.jpg`,
    shirt: `${base}/photos/shirt.jpg`,
  },

  rooms: [
    {
      id: "data-engineering",
      door: "Data engineering",
      title: "Pipelines that don't let bad data through",
      intro: "My day job: loading, transforming and validating financial data before anyone downstream trusts it.",
      paint: "#24406a",
      work: [
        {
          name: "Financial Data Load & Position Processing Platform",
          context: "Cognizant · financial services, current",
          description:
            "Stages data from upstream securities systems in replica tables and turns it into Position and Subledger structures. I built a separate Commission path that creates Commission Positions from fee-file attributes without touching existing fee logic, traced column-level lineage from source file to Position, and retired obsolete batch jobs with ordered delete and rollback scripts.",
          tags: ["SQL Server", "Python", "PySpark", "Autosys", "Harness"],
        },
        {
          name: "Data Quality Automation Framework",
          context: "Cognizant · Wells Fargo",
          description:
            "Every validation rule lives in YAML, so a new check needs no code. Files are checked before ingestion for schema, counts, checksums, nulls and duplicates; loaded tables are checked with SQL and reconciled against the source. Any failure is logged to Splunk, emailed, and stops the pipeline.",
          tags: ["Python", "pandas", "SQLAlchemy", "YAML", "Splunk"],
        },
      ],
    },
    {
      id: "analytics",
      door: "Analytics & BI",
      title: "Numbers people can act on",
      intro: "Six years turning sales and marketplace data into dashboards that changed what teams did next.",
      paint: "#2f5b4c",
      work: [
        {
          name: "Azure Marketplace Sales Insights",
          context: "Launch IT · Microsoft, 2024",
          description:
            "Analysed product performance and customer behaviour on Azure Marketplace: AI versus non-AI revenue, seasonality and top sellers. The findings drove a 15% increase in targeted sales campaigns, and the dashboards made stakeholder decisions 20% faster.",
          tags: ["Python", "Analytics", "Azure", "Dashboards"],
        },
        {
          name: "Pharma Instrument Sales Dashboards",
          context: "Anatek Services, 2018–2024",
          description:
            "Power BI and Excel dashboards on top of tuned SQL (stored procedures, CTEs, temp tables) that tracked pharmaceutical instrument sales and shaped the next year's sales policy.",
          tags: ["Power BI", "DAX", "SQL", "Excel"],
        },
      ],
    },
    {
      id: "products",
      door: "Products I've shipped",
      title: "Full products, built end to end",
      intro: "Things I designed, built and deployed myself, with Claude Code as my pair.",
      paint: "#7a2f2a",
      work: [
        {
          name: "FindItNear",
          context: "Web + Android",
          description:
            "Hyperlocal product search: shopkeepers list products and prices, customers find nearby shops, compare prices and confirm stock in a chat before walking in. English and Telugu, maps, push notifications, and search by photo where Claude names the product.",
          tags: ["NestJS", "PostGIS", "Next.js", "Kotlin", "Redis"],
          url: "https://finditnear.vercel.app",
        },
        {
          name: "IntelAccount",
          context: "GST invoicing SaaS",
          description:
            "GST invoicing and inventory for Indian businesses: compliant invoices and tax, quotations to delivery challans, stock across godowns, party ledgers, GST return reports, and OCR that fills forms from a scanned bill.",
          tags: ["Next.js", "TypeScript", "PostgreSQL", "OCR"],
          url: "https://gst-web-interface.vercel.app",
        },
        {
          name: "Sri Anagha Biosciences",
          context: "Company website",
          description:
            "Website for a custom-synthesis chemistry company: products, services and quality pages, with SEO metadata, sitemap and social preview images.",
          tags: ["Next.js", "Tailwind CSS"],
          url: "https://sri-anagha-bio.vercel.app",
        },
        {
          name: "AutoSys Monitor",
          context: "Batch-job monitoring dashboard",
          description:
            "A live dashboard for AutoSys batch jobs. A FastAPI service polls every 15 to 30 seconds, keeps run history, predicts finish times from p50/p90 baselines and streams updates to a React app. Alerts go to Slack, Teams or email, and Claude explains why a job failed, with an offline rule engine as fallback.",
          tags: ["FastAPI", "SQLAlchemy", "React", "SSE", "Claude API"],
        },
        {
          name: "Inteligent-Trader",
          context: "In progress",
          status: "Phase 1 of 8",
          description:
            "A paper-first signal engine for NSE F&O. Numbers come from code and the LLM only explains them: a guard rejects any text with a number it wasn't given. Every order passes a risk check with a kill switch, daily loss limit and stop-loss.",
          tags: ["Python", "FastAPI", "LLM guardrails"],
        },
      ],
    },
    {
      id: "claude-code",
      door: "How I build",
      title: "Claude Code is my pair programmer",
      intro:
        "434 of the 536 commits across my five side projects were co-authored with Claude Code, all since September 2026.",
      paint: "#33363d",
      work: [
        {
          name: "Spec first, then code",
          context: "Workflow",
          description:
            "Each repo carries a CLAUDE.md or AGENTS.md with its rules, and larger changes start as a written plan in docs/ before any code. That is how a 270-commit GST app stays consistent.",
          tags: ["CLAUDE.md", "Plans", "Skills"],
        },
        {
          name: "Claude inside the product",
          context: "AI features",
          description:
            "Search by photo in FindItNear, failure diagnosis and chat in AutoSys Monitor, and an LLM that may explain trades but never invent a number. I design these with cost caps and offline fallbacks.",
          tags: ["Claude API", "Guardrails", "Fallbacks"],
        },
        {
          name: "Reviewed like a team's code",
          context: "Quality",
          description:
            "Feature branches, pull requests, QA journeys and security reviews, the same habits I use on production banking releases across DEV, SIT, UAT and PROD.",
          tags: ["Git", "PR reviews", "Testing"],
        },
      ],
    },
  ] as Room[],

  story: [
    {
      year: "2018",
      role: "Data Analyst",
      company: "Anatek Services",
      period: "Jul 2018 – Jun 2024",
      highlights: [
        "Analysed pharmaceutical instrument sales to guide strategy and revenue growth.",
        "Built Power BI and Excel dashboards for sales performance and trends.",
        "Wrote advanced SQL: functions, stored procedures, CTEs and temp tables.",
      ],
    },
    {
      year: "2024",
      role: "Data Analyst",
      company: "Launch IT Consulting",
      period: "Jun 2024 – Dec 2024",
      project: "One-GDC for Microsoft",
      highlights: [
        "Found high-revenue sectors and seasonality on Azure Marketplace: 15% more targeted campaigns.",
        "Dashboards and case studies that sped up stakeholder decisions by 20%.",
      ],
    },
    {
      year: "2025",
      role: "Senior Data Analyst",
      company: "Cognizant",
      period: "Previous project",
      project: "Data Quality Automation Framework for Wells Fargo",
      highlights: [
        "YAML-driven checks on files before ingestion and on tables after loading.",
        "Source-to-database reconciliation, Splunk logging, and a pipeline that halts on failure.",
      ],
    },
    {
      year: "Now",
      role: "Data Engineer (Senior Data Associate)",
      company: "Cognizant",
      period: "Current project",
      project: "Financial Data Load & Position Processing Platform",
      highlights: [
        "Commission processing path, column-level lineage, and safe retirement of batch jobs.",
        "Root-causing batch failures and running releases across DEV, SIT, UAT and PROD.",
      ],
    },
  ] as Chapter[],

  toolbox: {
    "Data & SQL": ["Advanced SQL", "Window functions", "Stored procedures", "Star & snowflake schemas", "Data warehousing", "Data lineage"],
    Engineering: ["Python", "pandas", "PySpark", "SQLAlchemy", "FastAPI", "Autosys", "Shell", "Git"],
    "BI & analytics": ["Power BI", "DAX", "Row-level security", "Tableau", "Advanced Excel", "Statistical modelling"],
    "Cloud & products": ["Azure", "BigQuery", "Next.js", "TypeScript", "PostgreSQL", "Docker"],
    "AI tools": ["Claude Code", "Claude API", "GitHub Copilot", "ChatGPT", "Gemini"],
  } as Record<string, string[]>,

  education: {
    degree: "B.Tech, Electronics and Communication Engineering",
    school: "Tirumala Engineering College (JNTUH)",
    period: "2019",
  },
  certifications: [
    "Data Analytics Internship Plan, IBM",
    "Foundations: Data, Data, Everywhere, Google (2023)",
    "Ask Questions to Make Data-Driven Decisions, Google (2023)",
    "Data Science & Analytics using Machine Learning, CloudyML (2023)",
  ],
};
