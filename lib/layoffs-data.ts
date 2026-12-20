export type Layoff = {
  company: string;
  date: string | null;
  percent: string | null;
  industry: string;
  /** One link, several links, or a short non-URL label such as "anonymous and verified". */
  source: string | string[] | null;
  notes: string | null;
};

export function layoffSources(source: Layoff["source"]): string[] {
  if (!source) return [];
  return Array.isArray(source) ? source : [source];
}

export const LAYOFFS: Layoff[] = [
  {
    company: "Addo AI",
    date: "Jul–Sep, 2026",
    percent: "170 people",
    industry: "services",
    source: [
      "https://www.reddit.com/r/developersPak/comments/1w8qb9j/kaan_se_pakar_k_nikalenge_svp_ceo_of_addo_ai/",
      "https://www.reddit.com/r/developersPak/comments/1udn61k/im_kinda_freaking_out_right_now/",
      "https://www.linkedin.com/posts/muhammad-ajmal-khan_laidoff-job-data-share-7483948545096704000-qmrl/",
    ],
    notes: "170 people, confirmed by two employees. cuts ran through mid-to-late 2026.",
  },
  {
    company: "Altegon Software",
    date: "Aug, 2026",
    percent: "80% of delivery roles",
    industry: "services",
    source: "https://www.arabnews.pk/pakistan/ai-reshapes-pakistans-software-industry-as-entry-level-roles-decline-by-25-percent-2653728",
    notes:
      "Ceo Shah Nawaz told Arab News the company reduced 80% of jobs on the delivery side and replaced that work with ai. the quote is about delivery roles, not the whole company.",
  },
  {
    company: "Jeeny",
    date: "Sep, 2026",
    percent: "35-40 people",
    industry: "logistics",
    source: "https://www.linkedin.com/posts/abidjamil_jeeny-layoffs-career-share-7501621428119814144-0iLt/",
    notes: "Layoffs were reported on Linkedin. Most were QA's, and rest Android and Backend developers.",
  },
  {
    company: "Motive",
    date: "Aug, 2026",
    percent: "~5% (251 people)",
    industry: "safety",
    source: "https://www.trueup.io/co/keeptruckin",
    notes: "reported by layoff trackers; not confirmed by the company.",
  },
  {
    company: "Emumba",
    date: "2026",
    percent: "50+ people",
    industry: "services",
    source: "https://www.reddit.com/r/developersPak/comments/1vb47ar/emumba_laid_off_50_and_now_they_are_recruiting/",
    notes: "reported by employees; cuts across multiple teams. the company has since started hiring again.",
  },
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
