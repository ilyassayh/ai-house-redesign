"use client";

import React, { useContext, useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter, usePathname } from "next/navigation";
import { UserDetailContext } from "@/app/_context/UserDetailContext";
import Link from "next/link";
import Image from "next/image";
import { UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { LayoutDashboard, Users, Palette, Home, Shield, Loader2 } from "lucide-react";

function AdminLayout({ children }) {
  const { user } = useUser();
  const { userDetail } = useContext(UserDetailContext);
  const router = useRouter();
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress) {
      checkAdminStatus();
    }
  }, [user, userDetail]);

  const checkAdminStatus = async () => {
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) {
        router.push("/");
        return;
      }

      const res = await axios.post("/api/admin/check-admin", {
        userEmail: email,
      });

      if (res.data.isAdmin) {
        setIsAdmin(true);
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      console.error("Admin check failed:", err);
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-slate-900 mx-auto" />
          <p className="text-sm text-muted-foreground font-medium">Checking admin access...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/redesigns", label: "Redesigns", icon: Palette },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Header */}
      <header className="border-b-2 border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-50 shadow-sm">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/admin" className="flex items-center gap-3 group">
              <div className="p-2 rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 group-hover:from-slate-800 group-hover:to-slate-600 transition-all">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-base font-bold text-slate-900">Admin Panel</span>
                <p className="text-xs text-muted-foreground">DesignDari Management</p>
              </div>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      size="sm"
                      className={`rounded-full ${
                        isActive
                          ? "bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-md"
                          : "hover:bg-slate-100"
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-3">
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="rounded-full hidden sm:flex">
                  <Home className="w-4 h-4 mr-2" />
                  User Dashboard
                </Button>
              </Link>
              <UserButton />
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-slate-200 bg-white">
          <nav className="flex items-center justify-around px-4 py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className={`rounded-full ${
                      isActive
                        ? "bg-gradient-to-r from-slate-900 to-slate-800 text-white"
                        : ""
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>

      {/* Footer */}
      <footer className="border-t-2 border-slate-200 bg-white mt-12">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} DesignDari Admin Panel</p>
            <p>Logged in as: {user?.primaryEmailAddress?.emailAddress}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default AdminLayout;
