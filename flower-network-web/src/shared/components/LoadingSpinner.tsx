"use client";

interface LoadingSpinnerProps {
  text?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingSpinner({ text, size = "md" }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-16 w-16",
    lg: "h-24 w-24",
  };

  return (
    <div className="text-center py-20">
      <div
        className={`inline-block animate-spin rounded-full ${sizeClasses[size]} border-b-2 border-pink-600`}
      ></div>
      {text && <p className="mt-4 text-gray-600 text-lg">{text}</p>}
    </div>
  );
}
