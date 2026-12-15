import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

// Same look as the AnonymityModal trigger: lime icon tile, title, muted subtitle, arrow.
// White + shadow-sm (like the submit form card) so these stand out on the beige page.
export const actionCardClass =
  "group flex w-full items-center gap-3 px-4 py-3.5 rounded-xl border border-neutral-200 bg-white shadow-sm hover:border-neutral-300 hover:shadow transition-all text-left";

// Non-clickable version of the card, for when it holds a form.
export const actionPanelClass =
  "w-full px-4 py-3 rounded-xl border border-neutral-200 bg-white shadow-sm";

// Match the submit page's inputs and buttons.
export const inputCls =
  "w-full h-9 px-3 text-sm border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#E4FF70]/60 focus:border-neutral-400 placeholder:text-neutral-300 transition-all";
export const buttonCls =
  "inline-flex items-center justify-center gap-1.5 px-4 h-9 bg-neutral-900 text-white text-sm font-semibold rounded-lg hover:bg-neutral-700 disabled:opacity-40 transition-colors whitespace-nowrap";
export const labelCls = "text-xs font-medium text-neutral-600";

// Accent variant for the primary card: soft orange tint with an orange icon
// tile, so it stands apart from the white cards without shouting.
export const actionCardAccentClass =
  "group flex w-full items-center gap-3 px-4 py-3.5 rounded-xl border border-orange-200 bg-orange-50 shadow-sm hover:border-orange-300 hover:bg-orange-100/60 hover:shadow transition-all text-left";

export function ActionCardContent({
  icon: Icon,
  title,
  subtitle,
  showArrow = true,
  accent = false,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  showArrow?: boolean;
  accent?: boolean;
}) {
  return (
    <>
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${accent ? "bg-orange-500" : "bg-[#E4FF70]"}`}
      >
        <Icon className={`w-4 h-4 ${accent ? "text-white" : "text-neutral-800"}`} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-neutral-900">{title}</p>
        <p className={`text-xs mt-0.5 ${accent ? "text-neutral-500" : "text-neutral-400"}`}>{subtitle}</p>
      </div>
      {showArrow && (
        <ArrowRight
          className={`w-4 h-4 ml-auto flex-shrink-0 transition-colors ${accent ? "text-orange-300 group-hover:text-orange-600" : "text-neutral-300 group-hover:text-neutral-600"}`}
        />
      )}
    </>
  );
}
