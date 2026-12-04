import { LoaderCircle } from "lucide-react";
import { cn } from "cn";

export default function AppLoading({ label = "Caricamento…", className }) {
  return (
    <span
      role="status"
      className={cn("flex min-h-40 w-full items-center justify-center text-muted-foreground", className)}
    >
      <LoaderCircle aria-hidden="true" className="size-6 animate-spin motion-reduce:animate-none" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
