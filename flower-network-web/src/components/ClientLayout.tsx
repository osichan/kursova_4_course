"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Navigation } from "./Navigation";
import { AdminSidebar } from "./AdminSidebar";
import { LanguageProvider } from "@/shared/i18n";
import { getToken } from "@/shared/api/auth";
import { getMe } from "@/shared/api";

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      const token = getToken();
      if (token) {
        try {
          const user = await getMe();
          setIsAdmin((user as { role?: string }).role === "ADMIN");
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setIsLoading(false);
    };

    checkAdmin();

    // Listen for login/logout
    const handleStorageChange = () => {
      checkAdmin();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [pathname]);

  // Don't show sidebar on admin pages (they have their own layout)
  const isAdminPage = pathname?.startsWith("/admin");

  return (
    <LanguageProvider>
      <Navigation />
      <div className="flex">
        {/* Show sidebar for admins on non-admin pages */}
        {isAdmin && !isAdminPage && !isLoading && <AdminSidebar />}
        <main
          className={
            isAdmin && !isAdminPage && !isLoading ? "flex-1 ml-64" : "flex-1"
          }
        >
          {children}
        </main>
      </div>
    </LanguageProvider>
  );
}
