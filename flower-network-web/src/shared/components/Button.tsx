"use client";

import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    "font-bold rounded-xl transition inline-flex items-center justify-center";

  const variantStyles = {
    primary: disabled
      ? "bg-gray-400 text-white cursor-not-allowed"
      : "bg-pink-600 hover:bg-pink-700 text-white",
    secondary: disabled
      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
      : "bg-white border-2 border-pink-600 text-pink-600 hover:bg-pink-50",
    outline: disabled
      ? "border-2 border-gray-300 text-gray-400 cursor-not-allowed"
      : "border-2 border-pink-600 text-pink-600 hover:bg-pink-50",
    danger: disabled
      ? "bg-gray-400 text-white cursor-not-allowed"
      : "bg-red-600 hover:bg-red-700 text-white",
    ghost: disabled
      ? "text-gray-400 cursor-not-allowed"
      : "text-pink-600 hover:bg-pink-50",
  };

  const sizeStyles = {
    sm: "py-2 px-4 text-sm",
    md: "py-3 px-6 text-base",
    lg: "py-4 px-8 text-lg",
  };

  const widthStyle = fullWidth ? "w-full" : "";

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${widthStyle} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
