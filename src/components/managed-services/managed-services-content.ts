import {
  Activity,
  BadgeCheck,
  DollarSign,
  GitBranch,
  Globe,
  HardDriveDownload,
  RefreshCw,
  ServerCog,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export type PracticePillar = {
  readonly title: string;
  readonly description: string;
  readonly icon: LucideIcon;
};

export type DifferentiatorItem = {
  readonly number: string;
  readonly title: string;
  readonly summary: string;
  readonly tone: "primary" | "muted";
  readonly icon: LucideIcon;
  readonly steps?: readonly string[];
};

export type ManagedCaseStudy = {
  readonly client: string;
  readonly title: string;
  readonly description: string;
  readonly metric: string;
  readonly slug: string;
};

export const PRACTICE_PILLARS: readonly PracticePillar[] = [
  {
    title: "24/7 Monitoring & Incident Response",
    description:
      "Real-time health metrics, alerting, and escalation across infrastructure and application layers, with defined response-time SLAs by support tier.",
    icon: Activity,
  },
  {
    title: "Automated Patch & Configuration Management",
    description: "Systems stay current and compliant without manual intervention or scheduled downtime windows.",
    icon: RefreshCw,
  },
  {
    title: "Backup, Disaster Recovery & Business Continuity",
    description:
      "Automated backups tested against each workload's recovery time and recovery point objectives, not just backups that exist.",
    icon: HardDriveDownload,
  },
  {
    title: "Security Operations",
    description:
      "Continuous threat detection (GuardDuty), web application protection (WAF), and centralized identity and access governance across every managed account.",
    icon: ShieldCheck,
  },
  {
    title: "Cloud Financial Management",
    description:
      "Ongoing cost optimization and usage reporting, so your AWS bill reflects what you actually need, not what you forgot to turn off.",
    icon: DollarSign,
  },
  {
    title: "Release & Change Management",
    description:
      "Version-controlled deployments, staged testing, and rollback-ready release processes for every production change we make on your behalf.",
    icon: GitBranch,
  },
];

export const LIFECYCLE_STEPS = ["Discovery", "Design", "Implementation", "Go-Live", "Optimization"] as const;

export const DIFFERENTIATORS: readonly DifferentiatorItem[] = [
  {
    number: "01",
    title: "A proven process, not a one-off build.",
    summary:
      "Every engagement follows the same disciplined path: Discovery, Design, Implementation, Go-Live, and Optimization. We assess your current infrastructure and business requirements, design against the AWS Well-Architected Framework, migrate and validate in phases, go live with two weeks of hypercare support, and then move into ongoing monthly performance and security reviews. That last step — Optimization — is where most partners stop engaging. It's where our managed services practice begins.",
    tone: "primary",
    icon: ServerCog,
    steps: LIFECYCLE_STEPS,
  },
  {
    number: "02",
    title: "We build for the infrastructure Nigerian businesses actually operate in.",
    summary:
      "Our architectures account for real Nigerian connectivity conditions — offline data transfer options for large migrations, caching strategies that reduce bandwidth dependency, and hybrid setups where needed. We also build for NDPR compliance and data residency by default, not as an afterthought, including keeping data within African AWS regions (af-south-1) when data sovereignty is a requirement — as it was for both Muzart Ventures and ZeroIncidenceCrew.",
    tone: "muted",
    icon: Globe,
  },
  {
    number: "03",
    title: "Certified expertise, not generalist cloud support.",
    summary:
      "Our team holds AWS Solutions Architect, Security Specialty, and Database Specialty certifications, backed by 15+ AWS-certified professionals. We've delivered 65+ cloud solutions across fintech, e-commerce, healthcare, education, safety/compliance, and civic-technology sectors — each with measurable, published outcomes.",
    tone: "muted",
    icon: BadgeCheck,
  },
  {
    number: "04",
    title: "We operate what we build.",
    summary:
      "The architectures below weren't handed off after go-live. Uptime and performance figures quoted for Jerkin Services, Muzart Ventures, and ZeroIncidenceCrew reflect results measured after months of Arthurite Integrated running the platform in production — including recovered revenue, sustained uptime through live traffic spikes, and multi-month audit and compliance cycles.",
    tone: "primary",
    icon: Activity,
  },
];

export const MANAGED_CASE_STUDIES: readonly ManagedCaseStudy[] = [
  {
    client: "Jerkin Services",
    title: "How Jerkin Services Eliminated Downtime and Scaled Operations",
    description:
      "A Lagos cleaning and facilities company was losing business to 20+ hours/month of server downtime and a 12% double-booking rate. We rebuilt their booking platform on a multi-AZ AWS architecture (EC2, RDS Multi-AZ, Lambda/SNS).",
    metric: "99.95% uptime · 0% double-bookings · ~$54,000 revenue recovered",
    slug: "the-3-am-phone-call-that-never-came-how-jerkin-services-stopped-losing-business-to-a-broken-booking-sheet",
  },
  {
    client: "ZeroIncidenceCrew",
    title: "How ZeroIncidenceCrew Turned Compliance Into Its Biggest Sales Asset",
    description:
      "A safety consulting firm had $500,000 in enterprise contracts stalled for lack of provable compliance. We built a security-first incident management platform on AWS (ECS Fargate, RDS Multi-AZ, CloudTrail, Config, GuardDuty, Security Hub) in af-south-1 for NDPR/POPIA data residency.",
    metric: "98% compliance score · <2 hr audit prep · ~$485,000 contracts closed",
    slug: "the-500000-waiting-on-a-spreadsheet-how-zeroincidencecrew-turned-compliance-into-its-biggest-sales-asset",
  },
  {
    client: "Muzart Ventures",
    title: "How Muzart Ventures Went Global Without Leaving Africa Behind",
    description:
      "A digital art gallery serving 45,000+ collectors worldwide was losing 42% of international visitors to 8–12 second load times, with data sovereignty requirements keeping infrastructure in Africa. We deployed a CloudFront global edge layer over an af-south-1 origin.",
    metric: "1.7s global load · 280% higher conversion · 99.96% uptime",
    slug: "the-exhibition-that-almost-didnt-happen-how-muzart-ventures-went-global-without-leaving-africa-behind",
  },
  {
    client: "Oldnavi",
    title: "500,000 Customers and Counting: How Oldnavi Rebuilt Its Booking Platform",
    description:
      "A retail, marketplace and logistics platform serving up to 500,000 customers needed infrastructure that wouldn't need outgrowing again, plus AI-native booking. We built a multi-AZ EC2/RDS PostgreSQL architecture with Amazon Bedrock powering agentic booking assistance through controlled, authorized APIs.",
    metric: "500,000+ customers · Live in production since November 2025",
    slug: "500000-customers-and-counting-how-oldnavi-rebuilt-its-booking-platform-to-stop-outgrowing-itself",
  },
  {
    client: "Spark",
    title: "How Spark Powers Conversational Banking on WhatsApp",
    description:
      "An enterprise fintech needed customers to bank conversationally over WhatsApp with sub-2-second response times and zero data leakage between institutions. We built Spark on Amazon Bedrock (Claude), Transcribe, Polly, and RLS-isolated RDS PostgreSQL.",
    metric: "60% lower routine overhead · 90%+ AI intent accuracy",
    slug: "engineering-the-future-of-conversational-banking-how-spark-combines-amazon-bedrock-vector-rag-and-meta-cloud-api-on-aws",
  },
  {
    client: "VoteXpert",
    title: "How VoteXpert Made Election Integrity Mathematically Provable",
    description:
      "A digital elections platform needed to make duplicate voting provably impossible. We built VoteXpert on DynamoDB atomic conditional writes and KMS-encrypted, S3 Object Lock–protected audit trails.",
    metric: "100% single-vote enforcement · Sub-10ms peak transactions",
    slug: "restoring-trust-in-digital-elections-how-votexpert-leverages-aws-cryptographic-security-and-atomic-writes-for-verifiable-e-voting",
  },
  {
    client: "Tavern Central",
    title: "How Tavern Central Handles Registration Surges at Scale",
    description:
      "An event ticketing platform needed to survive viral registration spikes without server crashes. We built a 100% serverless architecture (Lambda, API Gateway, DynamoDB On-Demand, CloudFront).",
    metric: "Sub-10ms database writes · Sub-500ms QR check-in validation",
    slug: "zero-friction-ticketing-at-scale-how-tavern-central-handles-registration-surges-with-aws-serverless-architecture",
  },
  {
    client: "Hive SaaS",
    title: "How Hive SaaS Protects Video Content at Scale",
    description:
      "An online academy platform needed piracy-proof video and resilience during cohort launches. We built S3 pre-signed URL protection and ElastiCache Redis caching that offloads 70%+ of read traffic.",
    metric: "Sub-200ms P95 response · 70%+ read offload · Zero leakage",
    slug: "scaling-digital-academies-inside-hive-saass-video-protection-and-high-concurrency-architecture-on-aws",
  },
];

export const WHY_CHOOSE_MANAGED_POINTS: readonly string[] = [
  "AWS Advanced Tier Partner, AWS Service Delivery Program",
  "15+ AWS Certified Professionals (Solutions Architect, Security Specialty, Database Specialty)",
  "65+ Cloud Solutions Delivered",
  "92% Customer Retention Rate",
  "4.9/5 Customer Satisfaction",
  "50+ SMB Customers in Nigeria",
  "Nigerian-based team, in your timezone, NDPR-compliant by design",
];
