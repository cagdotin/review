import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface Props {
  viewed: boolean;
  toggleViewed: () => void;
}

export const ToggleViewedButton = ({ viewed, toggleViewed }: Props) => (
  <Button
    variant={viewed ? "secondary" : "outline"}
    size="xs"
    className={cn(
      "shrink-0 gap-1.5",
      viewed && "border-transparent bg-muted text-foreground",
    )}
    aria-pressed={viewed}
    onClick={toggleViewed}
  >
    <span
      className={cn(
        "flex size-3.5 items-center justify-center rounded-[4px] border transition-colors",
        viewed
          ? "border-primary bg-primary text-primary-foreground"
          : "border-input bg-background/80 text-transparent",
      )}
    >
      <Check className="size-3" />
    </span>
    Viewed
  </Button>
);
