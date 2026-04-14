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
        "page-transition transform-gpu backface-hidden animate-in fade-in zoom-in-[0.992] slide-in-from-bottom-3 duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none motion-reduce:duration-0",
        className
      )}
    >
      {children}
    </div>
  );
}

