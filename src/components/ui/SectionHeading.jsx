import { cn } from "@/lib/utils";

// Shared section header: title with an optional icon
// and right-aligned action. Used across home, detail, watch and listing routes.
export default function SectionHeading({ icon: Icon, title, action, className }) {
  return (
    <div className={cn("mb-5 flex items-center justify-between gap-3", className)}>
      <div className="flex items-center gap-3">
        {Icon && <Icon className="h-5 w-5 text-violet-400 md:h-6 md:w-6" />}
        <h2 className="text-xl font-black tracking-tight text-white md:text-2xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
