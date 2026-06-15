import { cn } from "@/lib/utils";

// Shared section header: a glowing purple accent bar + title (optional icon
// and right-aligned action). Used across home, detail, watch and listing routes.
export default function SectionHeading({ icon: Icon, title, action, className }) {
  return (
    <div className={cn("mb-5 flex items-center justify-between gap-3", className)}>
      <div className="flex items-center gap-3">
        <span className="h-7 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-purple-400 to-purple-700 shadow-[0_0_12px_rgba(168,85,247,0.6)]" />
        {Icon && <Icon className="h-5 w-5 text-purple-400 md:h-6 md:w-6" />}
        <h2 className="text-xl font-black tracking-tight text-white md:text-2xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
