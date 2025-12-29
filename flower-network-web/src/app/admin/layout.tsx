"use client";

import { AdminSidebar } from "@/components/AdminSidebar";
import { AuthGuard, RoleGuard } from "@/shared/guards";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <RoleGuard requiredRole="ADMIN">
        <div className="flex min-h-screen bg-gray-50">
          <AdminSidebar />
          <main className="flex-1 ml-64">{children}</main>
        </div>
      </RoleGuard>
    </AuthGuard>
  );
}
