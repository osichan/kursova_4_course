"use client";

interface AlertProps {
  variant?: "error" | "success" | "warning" | "info";
  title?: string;
  message: string;
  className?: string;
}

export function Alert({
  variant = "error",
  title,
  message,
  className = "",
}: AlertProps) {
  const variantStyles = {
    error: "bg-red-50 border-red-200 text-red-700",
    success: "bg-green-50 border-green-200 text-green-700",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-700",
    info: "bg-blue-50 border-blue-200 text-blue-700",
  };

  return (
    <div
      className={`border px-6 py-4 rounded-xl ${variantStyles[variant]} ${className}`}
    >
      {title && <p className="font-semibold">{title}</p>}
      <p className={title ? "" : "font-medium"}>{message}</p>
    </div>
  );
}
