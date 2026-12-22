import { cn } from "@/lib/utils";

/** Static (non-animated) hairline for server-rendered layouts. */
export function Hairline({ className, soft = false }: { className?: string; soft?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn("h-px w-full", soft ? "bg-hairline-soft" : "bg-hairline", className)}
    />
  );
}