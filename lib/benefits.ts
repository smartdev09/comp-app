export type Benefit = { label: string; description?: string };
export type BenefitCategory = { name: string; icon: string; items: Benefit[] };

export const COMPANY_BENEFITS: Record<string, BenefitCategory[]> = {
  securiti: [
    {
      name: "Compensation & Bonuses",
      icon: "💰",
      items: [
        { label: "Dollar Adjustment Allowance", description: "Tied to average USD rate of preceding month; difference paid monthly" },
        { label: "Performance Bonus", description: "8% quarterly disbursement" },
        { label: "Employee Referral Bonus", description: "PKR 25,000–65,000 based on seniority of referral" },
      ],
    },
    {
      name: "Health & Insurance",
      icon: "🏥",
      items: [
        { label: "OPD Coverage", description: "PKR 100K (single) · PKR 135K (married) · PKR 200K (family incl. parents)" },
        { label: "IPD Coverage", description: "PKR 750,000 per dependent · age up to 84 · pre-existing cases covered" },
        { label: "Maternity (Normal)", description: "PKR 339,000" },
        { label: "Maternity (C-Section)", description: "PKR 509,000 · pre & post natal coverage" },
        { label: "EOBI", description: "PKR 1,850/month employer contribution" },
      ],
    },
    {
      name: "Financial",
      icon: "🏦",
      items: [
        { label: "Provident Fund", description: "PKR 18,667/month employer contribution · after probation" },
        { label: "Leave Encashment", description: "Up to 7 days (Gross Annual Salary ÷ 365)" },
      ],
    },
    {
      name: "Allowances",
      icon: "🚗",
      items: [
        { label: "Vehicle Parking", description: "PKR 3,000/month" },
        { label: "Internet Reimbursement", description: "PKR 4,000/month" },
      ],
    },
    {
      name: "Learning & Development",
      icon: "📚",
      items: [
        { label: "L&D Coaching Budget", description: "$150/year claimable" },
        { label: "Tuition Reimbursement", description: "PKR 300,000/year claimable" },
      ],
    },
    {
      name: "Leaves",
      icon: "🏖️",
      items: [
        { label: "Annual Leave", description: "14 days" },
        { label: "Casual Leave", description: "10 days" },
        { label: "Sick Leave", description: "8 days" },
        { label: "Maternity Leave", description: "112 days" },
        { label: "Paternity Leave", description: "5 days" },
        { label: "Hajj Leave", description: "5 days" },
        { label: "Bereavement Leave", description: "5 days" },
      ],
    },
  ],

  devsinc: [
    {
      name: "Compensation & Bonuses",
      icon: "💰",
      items: [
        { label: "Provident Fund" },
        { label: "Paid Overtime" },
        { label: "Referral Bonus" },
        { label: "Interest Free Loan Facility" },
        { label: "Advance Salaries" },
        { label: "Client Communication Allowance", description: "Variable — as per standard policy" },
        { label: "Night Shift / Support Allowance", description: "Variable — as per standard policy" },
        { label: "Client Bonuses", description: "Variable — as per standard policy" },
        { label: "Project Upsell Incentives", description: "Variable — as per standard policy" },
      ],
    },
    {
      name: "Health & Insurance",
      icon: "🏥",
      items: [
        { label: "Medical Inpatient (IPD)" },
        { label: "Medical Outpatient (OPD)" },
      ],
    },
    {
      name: "Perks & Culture",
      icon: "🎉",
      items: [
        { label: "Subsidized Lunch & Dinner" },
        { label: "Late Night Dinner Allowance" },
        { label: "In-house Gym Facility" },
        { label: "Sponsored Annual Trip" },
        { label: "Quarterly Team Dinners" },
        { label: "Entertaining Activities" },
        { label: "Work From Home Facility" },
      ],
    },
    {
      name: "Leaves",
      icon: "🏖️",
      items: [
        { label: "Paid Holidays" },
        { label: "Leaves Reimbursement" },
      ],
    },
  ],

  zigron: [
    {
      name: "Financial",
      icon: "🏦",
      items: [
        { label: "Provident Fund", description: "5% after completion of probation" },
        { label: "EOBI" },
      ],
    },
    {
      name: "Health & Insurance",
      icon: "🏥",
      items: [
        { label: "Medical Reimbursement", description: "Against actual receipts · applicable after probation" },
      ],
    },
    {
      name: "Food & Transport",
      icon: "🍽️",
      items: [
        { label: "Subsidized Lunch" },
        { label: "Late Sitting Food Allowance" },
        { label: "Executive Dinners & Lunches", description: "Arranged and paid by the company" },
        { label: "Late Sitting Conveyance Allowance" },
      ],
    },
    {
      name: "Perks & Development",
      icon: "🎯",
      items: [
        { label: "Sports Allowance", description: "Arranged and paid by the company" },
        { label: "Activities Allowance", description: "Arranged and paid by the company" },
        { label: "Training Allowance", description: "Arranged and paid by the company" },
      ],
    },
    {
      name: "Leaves",
      icon: "🏖️",
      items: [
        { label: "Paid Time Off" },
      ],
    },
  ],
};
