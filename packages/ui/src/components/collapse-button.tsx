import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";

interface Props {
  collapsed: boolean;
  toggleCollapsed: () => void;
}

export const CollapseButton = ({ collapsed, toggleCollapsed }: Props) => (
  <Button
    variant="ghost"
    size="icon-xs"
    className="shrink-0"
    aria-label={collapsed ? "Expand diff" : "Collapse diff"}
    onClick={toggleCollapsed}
  >
    {collapsed ? (
      <ChevronRight className="size-3.5" />
    ) : (
      <ChevronDown className="size-3.5" />
    )}
  </Button>
);
