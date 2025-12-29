"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMe } from "@/shared/api";

interface RoleGuardProps {
  children: React.ReactNode;
  requiredRole?: "ADMIN" | "CLIENT";
  show403?: boolean;
}

export function RoleGuard({
  children,
  requiredRole = "ADMIN",
  show403 = false
}: RoleGuardProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isForbidden, setIsForbidden] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkRole = async () => {
      try {
        setLoading(true);
        const user = await getMe();

        if (user.role === requiredRole) {
          setIsAuthorized(true);
        } else {
          if (show403) {
            setIsForbidden(true);
          } else {
            router.push("/");
          }
        }
      } catch (error) {
        console.error("Role check failed:", error);
        if (show403) {
          setIsForbidden(true);
        } else {
          router.push("/");
        }
      } finally {
        setLoading(false);
      }
    };

    checkRole();
  }, [router, requiredRole, show403]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Verifying permissions...</p>
      </div>
    );
  }

  if (isForbidden) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-6xl font-bold text-red-600 mb-4">403</h1>
        <h2 className="text-2xl font-semibold mb-2">Access Forbidden</h2>
        <p className="text-gray-600 mb-6">You don't have permission to access this page.</p>
        <button
          onClick={() => router.push("/")}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Go to Home
        </button>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}
