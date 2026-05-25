
interface SalarySummaryProps {
  agg: {
    count: number;
    min: number;
    max: number;
    avg: number;
    median: number;
    currency: string;
    hasConversion: boolean;
  };
}

function fmtNum(n: number) {
  return Math.round(n).toLocaleString("en-PK");
}


export function SalarySummary({ agg }: SalarySummaryProps) {
  const { min, max, median, avg, count, currency, hasConversion } = agg;

  return (
    <div>
      <div className="rounded-xl border border-neutral-200 bg-[#fcfcfa]/30 px-6 py-5 flex flex-col gap-4">
        <div>
          <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wide mb-1">
            Median Salary
          </p>
          <div className="flex items-end gap-2">
            <p className="text-4xl font-bold text-neutral-900 leading-none tracking-tight">
              {fmtNum(median)}
            </p>
            <p className="text-sm text-neutral-600 mb-0.5">{currency} /mo</p>
          </div>
        </div>

        <div className="border-t border-neutral-100" />

        <div className="grid grid-cols-2 gap-y-3 gap-x-4">
          <div>
            <p className="text-[11px] text-neutral-600 uppercase tracking-wide font-medium">Avg / month</p>
            <p className="text-sm font-semibold text-neutral-800 mt-0.5">{fmtNum(avg)}</p>
          </div>
          <div>
            <p className="text-[11px] text-neutral-600 uppercase tracking-wide font-medium">Verified</p>
            <p className="text-sm font-semibold text-neutral-800 mt-0.5">
              {count} {count === 1 ? "salary" : "salaries"}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-neutral-600 uppercase tracking-wide font-medium">Lowest / mo</p>
            <p className="text-sm font-semibold text-neutral-800 mt-0.5">{fmtNum(min)}</p>
          </div>
          <div>
            <p className="text-[11px] text-neutral-600 uppercase tracking-wide font-medium">Highest / mo</p>
            <p className="text-sm font-semibold text-neutral-800 mt-0.5">{fmtNum(max)}</p>
          </div>
        </div>

        {hasConversion && (
          <p className="text-[11px] text-neutral-300 leading-relaxed border-t border-neutral-100 pt-3">
            USD &amp; EUR submissions converted to PKR at indicative rates for comparison.
          </p>
        )}
      </div>
    </div>
  );
}
