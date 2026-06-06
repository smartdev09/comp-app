export type Layoff = {
  company: string;
  date: string | null;
  percent: string | null;
  industry: string;
  source: string | null;
  notes: string | null;
};

export const LAYOFFS: Layoff[] = [
  {
    company: "Netsol",
    date: "June, 2026",
    percent: "100 people",
    industry: "services",
    source: "anonymous and verified",
    notes: "Thay laid off their engineering team.",
  },
  {
    company: "Nectar social",
    date: "April, 2026",
    percent: "-",
    industry: "social media",
    source: "anonymous and verified",
    notes: "Thay laid off their product team in pakistan. Engineers are still employed.",
  },
  {
    company: "TX Dynamics",
    date: "May, 2026",
    percent: "30-40%",
    industry: "services",
    source: "https://www.linkedin.com/posts/yahya10shoaib_𝗦𝗮𝗱-𝗻𝗲𝘄𝘀-𝗳𝗿𝗼𝗺-𝗮-𝗽𝗹𝗮𝗰𝗲-𝗜-activity-7458557861145513984-imWQ/?utm_source=share&utm_medium=member_ios&rcm=ACoAAB-RScMBLfcyF0bkYOZlZGz2kpc8PIdtXdI",
    notes: "",
  },
  {
    company: "Careem",
    date: "May, 2026",
    percent: null,
    industry: "logistics",
    source: "https://en.dailypakistan.com.pk/05-May-2026/careem-layoffs-intensify-after-exit-from-ride-hailing-services-in-pakistan",
    notes: "",
  },
  {
    company: "Eworx International",
    date: "Feb 27, 2026",
    percent: "40%",
    industry: "services",
    source: "anonymous and verified",
    notes: "due of losing key projects, resulting in lack of funds to sustain employees.",
  },
  {
    company: "Sadapay",
    date: "Jul 12, 2024",
    percent: "30%",
    industry: "finance",
    source: "https://www.crowdfundinsider.com/2024/07/227287-fintech-sadapay-has-reportedly-announced-layoffs-while-citing-cost-cutting-measures-after-acquisition-equity-injection/",
    notes: null,
  },
  {
    company: "Dastgyr",
    date: "Jan 12, 2024",
    percent: "80%",
    industry: "retail",
    source: "https://wetalkstartups.com/2024/01/dastgyr-has-reportedly-laid-off-80-workforce/",
    notes: null,
  },
  {
    company: "Airlift",
    date: "Jul 12, 2022",
    percent: "100%",
    industry: "logistics",
    source: "https://techcrunch.com/2022/07/12/airlift-shutdown/",
    notes: "full shutdown",
  },
  {
    company: "Motive",
    date: "Dec, 2022",
    percent: "6%",
    industry: "safety",
    source: "https://www.freightwaves.com/news/motive-lays-off-6-of-workforce-blames-slowing-demand",
    notes: "",
  },
  {
    company: "Truck It In",
    date: "Jun 1, 2022",
    percent: "30%",
    industry: "logistics",
    source: "https://techx.pk/truck-it-in-follows-the-airlift-and-swvl-path-laying-off-around-30-of-its-workforce/",
    notes: null,
  },
  {
    company: "Airlift",
    date: "May 25, 2022",
    percent: "31%",
    industry: "logistics",
    source: "https://profit.pakistantoday.com.pk/2022/05/25/airlift-closes-down-operations-in-south-africa-smaller-cities-in-pakistan-amidst-global-downturn/",
    notes: "closed south africa & smaller city operations",
  },
  {
    company: "Daraz",
    date: "Feb 6, 2022",
    percent: "11%",
    industry: "ecommerce",
    source: "https://propakistani.pk/2023/02/06/daraz-to-layoff-11-workforce-due-to-extremely-difficult-market-conditions/",
    notes: null,
  },
  {
    company: "Arbisoft",
    date: null,
    percent: null,
    industry: "services",
    source: null,
    notes: "~500 employees laid off; source is anonymous. a year and half ago, they were at 1200 employees. currently, at ~700.",
  },
  {
    company: "Affinitii",
    date: "2024",
    percent: null,
    industry: "services",
    source: null,
    notes: "~660 employees laid off globally; exact count not disclosed by company",
  },
  {
    company: "Vartana",
    date: "2024",
    percent: "100%",
    industry: "services",
    source: null,
    notes: "acquired by capchase; entire staff laid off",
  },
  {
    company: "Slashnext",
    date: "2024",
    percent: "100%",
    industry: "services",
    source: null,
    notes: "acquired by varonis; entire staff laid off",
  },
];
