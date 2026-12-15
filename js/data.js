/* =========================================================
   data.js – ALL the editable content for the dynamic sections.
   Change these arrays and the page updates automatically.
   ========================================================= */

// Words cycled by the typing effect in the hero
const ROLES = [
  "Cloud Computing Student",
  "Aspiring Cloud Engineer",
  "Web Developer",
  "Problem Solver"
];

// Module grades as TU Dublin alpha grades (A1, B2, C3, PS ...).
// Use grade: null for modules still in progress. "PS" (pass) is not counted in the GPA.
// sample: true marks example modules (real module names not available – the year GPA is real).
const MODULES = [
  // ---- Year 1 (2023–24) – sample modules, real GPA 2.6 ----
  { year: 1, code: "", name: "Computer Programming 1",          credits: 10, grade: "B3", sample: true },
  { year: 1, code: "", name: "Networking Fundamentals",         credits: 10, grade: "C1", sample: true },
  { year: 1, code: "", name: "Computer Systems & Hardware",     credits: 10, grade: "C2", sample: true },
  { year: 1, code: "", name: "Web Development",                 credits: 10, grade: "B2", sample: true },
  { year: 1, code: "", name: "Mathematics for Computing",       credits: 10, grade: "C3", sample: true },
  { year: 1, code: "", name: "Introduction to Cloud Computing", credits: 5,  grade: "B1", sample: true },
  { year: 1, code: "", name: "Professional Development",        credits: 5,  grade: "C2", sample: true },
  // ---- Year 2 (2024–25) – sample modules, real GPA 2.4 ----
  { year: 2, code: "", name: "Object-Oriented Programming",     credits: 10, grade: "C2", sample: true },
  { year: 2, code: "", name: "Database Systems",                credits: 10, grade: "C1", sample: true },
  { year: 2, code: "", name: "Routing & Switching Essentials",  credits: 10, grade: "C3", sample: true },
  { year: 2, code: "", name: "Linux Systems Administration",    credits: 10, grade: "B3", sample: true },
  { year: 2, code: "", name: "Cloud Services",                  credits: 10, grade: "C2", sample: true },
  { year: 2, code: "", name: "Web Application Development",     credits: 5,  grade: "C3", sample: true },
  { year: 2, code: "", name: "Scripting for Automation",        credits: 5,  grade: "C2", sample: true },
  // ---- Year 3 (2025–26) ----
  { year: 3, code: "OPSYH3003", name: "Operating Systems",            credits: 5,  grade: "C2" },
  { year: 3, code: "DBASH3001", name: "Big Data Technologies",        credits: 5,  grade: "C3" },
  { year: 3, code: "COMP3041",  name: "Public Cloud Architecting",    credits: 10, grade: "B1" },
  { year: 3, code: "CRDDH1200", name: "Digital Transformation",       credits: 5,  grade: "B2" },
  { year: 3, code: "NETWH3002", name: "Advanced Routing & Switching", credits: 5,  grade: "C3" },
  { year: 3, code: "EXLEH3035", name: "Experiential Learning (work placement at TUH)", credits: 30, grade: "PS" }
];

// Projects. year must be 2, 3 or 4 so the filter buttons work.
// Optional: image: "img/your-screenshot.jpg" replaces the icon thumbnail.
const PROJECTS = [
  {
    id: "gym",
    title: "Gym Booking Website",
    year: 3,
    icon: "bi-heart-pulse",
    color: "#0f766e",
    summary: "A group project: a gym website where members book classes and personal coaches.",
    description: "Built as a team in 3rd year. Members can browse the gym's classes, see the different coaches, and book a class or a session with a coach.",
    highlights: ["Group project", "Class and coach booking", "Browse classes and coach profiles"],
    tech: ["HTML", "CSS", "JavaScript"],
    github: "https://github.com/ArturMaksimenkov",
    live: ""
  },
  {
    id: "plush",
    title: "Plush Toy Shop",
    year: 2,
    icon: "bi-bag-heart",
    color: "#be185d",
    summary: "An online shop for plush toys that customers can customise before buying.",
    description: "My 2nd-year project. Customers can browse a range of plush toys, customise them, and add them to a basket to buy.",
    highlights: ["Product catalogue", "Toy customisation", "Shopping basket"],
    tech: ["HTML", "CSS", "JavaScript"],
    github: "https://github.com/ArturMaksimenkov",
    live: ""
    },
  // ---- Example projects (sample: true shows an "Example project" label) ----
  {
    id: "fyp", sample: true,
    title: "Cloud Cost Monitor – Final Year Project",
    year: 4,
    icon: "bi-cloud-check",
    color: "#1e3a5f",
    summary: "In progress: a dashboard that tracks cloud spending and alerts when costs spike.",
    description: "My final year project idea. It collects usage and cost data from Azure, stores it in Azure SQL, and shows trends on a web dashboard, with alerts when spending goes over a set budget.",
    highlights: ["Azure cost data collected automatically", "Budget alerts", "Infrastructure deployed with Terraform"],
    tech: ["Azure", "Python", "Azure SQL", "Terraform"],
    github: "https://github.com/ArturMaksimenkov",
    live: ""
  },
  {
    id: "terraform", sample: true,
    title: "Azure Infrastructure with Terraform",
    year: 3,
    icon: "bi-diagram-3",
    color: "#0369a1",
    summary: "A virtual network, VMs and storage on Azure, built and torn down with code.",
    description: "Defined a full Azure environment (virtual network, subnets, virtual machines and a storage account) as Terraform code, so it can be created or removed with one command and deployed through a CI/CD pipeline.",
    highlights: ["Infrastructure as code", "Subnets and network security rules", "Deployed with GitHub Actions"],
    tech: ["Terraform", "Azure", "GitHub Actions"],
    github: "https://github.com/ArturMaksimenkov",
    live: ""
  },
  {
    id: "network", sample: true,
    title: "Multi-site Network Design",
    year: 3,
    icon: "bi-router",
    color: "#7c3aed",
    summary: "A routed and switched network for a small company with three offices.",
    description: "Designed and configured a network linking three offices, with subnetting, VLANs, routing between sites and a site-to-site VPN, then tested it in a simulator.",
    highlights: ["Subnetting and VLANs", "Site-to-site VPN", "Full connectivity testing"],
    tech: ["Routing & Switching", "Subnetting", "VPNs", "DNS"],
    github: "",
    live: ""
  },
  {
    id: "linux", sample: true,
    title: "Linux Server Automation Scripts",
    year: 2,
    icon: "bi-terminal",
    color: "#b45309",
    summary: "Bash scripts that set up a Linux web server and back it up automatically.",
    description: "A set of Bash scripts that install and configure a web server, create users, and run scheduled backups, with a Docker version for quick testing.",
    highlights: ["Automated server setup", "Scheduled backups with cron", "Docker container for testing"],
    tech: ["Linux", "Bash", "Docker"],
    github: "https://github.com/ArturMaksimenkov",
    live: ""
  }
];

// Skills shown as animated bars (level is a percentage – adjust to suit)
const SKILLS = {
  cloud: [
    { name: "Microsoft Azure",               level: 80 },
    { name: "AWS",                           level: 75 },
    { name: "Virtual machines & cloud storage", level: 80 },
    { name: "Serverless functions",          level: 65 },
    { name: "Terraform",                     level: 60 },
    { name: "Docker",                        level: 65 },
    { name: "Git & CI/CD",                   level: 70 }
  ],
  code: [
    { name: "Python",                 level: 70 },
    { name: "Java",                   level: 65 },
    { name: "JavaScript",             level: 65 },
    { name: "HTML & CSS",             level: 80 },
    { name: "SQL (MySQL, Azure SQL)", level: 70 },
    { name: "MongoDB",                level: 60 }
  ],
  network: [
    { name: "Linux",                  level: 75 },
    { name: "Bash & PowerShell",      level: 65 },
    { name: "TCP/IP & DNS",           level: 70 },
    { name: "Subnetting",             level: 70 },
    { name: "VPNs",                   level: 65 },
    { name: "Troubleshooting",        level: 85 }
  ],
  soft: [
    { name: "Teamwork",               level: 90 },
    { name: "Communication",          level: 85 },
    { name: "Problem solving",        level: 85 },
    { name: "Russian & English (fluent)", level: 95 }
  ]
};
