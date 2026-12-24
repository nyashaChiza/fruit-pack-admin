"use client";

import { useSidebar } from "@/context/SidebarContext";
import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";
import Backdrop from "@/layout/Backdrop";
import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { RoleProvider, type Role } from "@/context/RoleContext";
import { fetchCurrentUser, api } from "@/lib/api";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [supplierId, setSupplierId] = useState<number | null>(null);
  const pathname = usePathname();
  const [accessError, setAccessError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      router.replace("/signin");
      return;
    }

    fetchCurrentUser()
      .then((user) => {
        const r = (user as { role?: string }).role;
        if (r === "supplier") {
          return api.get<{ id: number }>("/suppliers/me").then((sup) => {
            setSupplierId(sup.id);
            setRole("supplier");
            setAuthorized(true);
          });
        }
        if (r !== "admin") {
          setAccessError(`Signed in, but this account's role is "${r}", not "admin" or "supplier".`);
          return;
        }
        setRole("admin");
        setAuthorized(true);
      })
      .catch((err: unknown) => {
        console.error("Access check failed:", err);
        setAccessError(err instanceof Error ? err.message : "Could not verify your account.");
      });
  }, [router]);

  // Suppliers only get their own products and business page.
  useEffect(() => {
    if (role === "supplier" && !["/products", "/my-business"].some((p) => pathname === p || pathname.startsWith(p + "/"))) {
      router.replace("/products");
    }
  }, [role, pathname, router]);

  const handleBackToSignIn = () => {
    localStorage.removeItem("auth_token");
    router.replace("/signin");
  };

  // Dynamic class for main content margin based on sidebar state
  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
    ? "lg:ml-[290px]"
    : "lg:ml-[90px]";

  if (accessError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-red-600 dark:text-red-400">{accessError}</p>
        <button
          onClick={handleBackToSignIn}
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500 dark:text-gray-400">
        Checking access…
      </div>
    );
  }

  return (
    <RoleProvider value={{ role, supplierId }}>
    <div className="min-h-screen xl:flex">
      {/* Sidebar and Backdrop */}
      <AppSidebar />
      <Backdrop />
      {/* Main Content Area */}
      <div
        className={`flex-1 transition-all  duration-300 ease-in-out ${mainContentMargin}`}
      >
        {/* Header */}
        <AppHeader />
        {/* Page Content */}
        <div className="p-4 mx-auto max-w-(--breakpoint-2xl) md:p-6">{children}</div>
      </div>
    </div>
    </RoleProvider>
  );
}
