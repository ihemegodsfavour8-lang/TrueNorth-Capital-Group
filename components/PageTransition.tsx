"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type PageTransitionProps = {
  children: React.ReactNode;
  className?: string;
};

export default function PageTransition({ children, className }: PageTransitionProps) {
  const pathname = usePathname();

  return (
    <div
      key={pathname}
      className={cn(
        "page-transition animate-in fade-in slide-in-from-bottom-2 duration-300 ease-out motion-reduce:animate-none motion-reduce:transition-none",
        className
      )}
    >
      {children}
    </div>
  );
}

