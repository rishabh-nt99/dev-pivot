"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { NavLinks } from "@/components/devpivot/nav-links";
import { ModeToggle } from "@/components/mode-toggle";

export function MobileNav() {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex items-center gap-2 lg:hidden">
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        className="min-h-11 min-w-11 transition-colors duration-75"
        aria-label="Open navigation menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu className="size-5" />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[min(100%,20rem)] p-0">
          <SheetHeader className="border-b border-border p-4 text-left">
            <SheetTitle className="font-heading text-lg text-brand">DevPivot</SheetTitle>
          </SheetHeader>
          <NavLinks onNavigate={() => setOpen(false)} />
          <div className="mt-auto border-t border-border p-4">
            <ModeToggle />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
