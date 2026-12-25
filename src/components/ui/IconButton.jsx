import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Round icon-only button. The label names it for screen readers and shows as its tooltip.
 * @param {boolean} [props.active]  For toggles: fills the button violet while on.
 */
export default function IconButton({
  icon: Icon,
  label,
  tooltip = label,
  active,
  className,
  iconClassName = "size-6",
  ...props
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-pressed={active}
      data-tooltip={tooltip}
      className={cn(
        "size-10 rounded-full",
        active
          ? "bg-violet-600 text-white hover:bg-violet-500 dark:hover:bg-violet-500"
          : "text-white/90 hover:bg-white/10 hover:text-white",
        className
      )}
      {...props}
    >
      <Icon className={iconClassName} />
    </Button>
  );
}
