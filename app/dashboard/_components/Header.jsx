"use client";

import { UserButton } from "@clerk/nextjs";
import Image from "next/image";
import React, { useContext } from "react";
import { UserDetailContext } from "@/app/_context/UserDetailContext";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";

function Header() {
  const { userDetail } = useContext(UserDetailContext);
  const pathname = usePathname();

  const isDashboard = pathname === "/dashboard";

  // Primary (black gradient) — matches Home page
  const primaryBtn =
    "rounded-full bg-gradient-to-r from-slate-900 to-zinc-800 text-white font-semibold shadow-md " +
    "transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95 " +
    "focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2";

  // Secondary (soft/ghost)
  const ghostBtn =
    "rounded-full border border-slate-200 bg-white text-slate-800 font-medium shadow-sm " +
    "transition-all duration-300 hover:bg-slate-50 hover:shadow-md hover:scale-[1.03] active:scale-95 " +
    "focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2";

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.svg" width={40} height={40} alt="AI Room Design" />
          <span className="text-sm font-semibold text-slate-800">
            AI Room Design
          </span>
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-2">
          {/* Show History ONLY if NOT already on /dashboard */}
          {!isDashboard && (
            <Link href="/dashboard/history">
              <Button size="sm" className={ghostBtn + " cursor-pointer"}>
                History
              </Button>
            </Link>
          )}

          <Link href="/dashboard/credits">
            <Button size="sm" className={primaryBtn + " cursor-pointer"}>
              Get more credits
            </Button>
          </Link>
        </div>

        {/* Credits + User */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm shadow-sm">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200">
              <Image src="/star.png" width={14} height={14} alt="Credits" />
            </span>
            <span className="font-semibold text-slate-900">
              {userDetail?.credits ?? 0}
            </span>
          </div>

          <UserButton />
        </div>
      </div>
    </header>
  );
}

export default Header;
