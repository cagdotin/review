import { SlidersHorizontal } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useTheme } from "./theme-provider";

export function SettingsDropdown() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="xs" aria-label="Open settings">
            <SlidersHorizontal className="size-3.5" />
          </Button>
        }
      />
      <DropdownMenuContent className="w-56 z-50" align="start">
        <DropdownMenuGroup>
          <DropdownMenuItem>Support</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-xs font-medium">
            Appearance
          </DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => {
              if (resolvedTheme === "dark") {
                setTheme("light");
                return;
              }

              return setTheme("dark");
            }}
          >
            Theme
            <span className="ml-auto text-xs">
              {resolvedTheme === "dark" ? "dark" : "light"}
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem disabled>API</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
