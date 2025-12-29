"use client";

import Link from "next/link";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionText,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="text-center py-20">
      {icon && <div className="mb-6">{icon}</div>}
      <h2 className="text-3xl font-bold text-gray-800 mb-4">{title}</h2>
      {description && <p className="text-gray-600 mb-6">{description}</p>}
      {actionText && (
        <>
          {actionHref ? (
            <Link
              href={actionHref}
              className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-8 rounded-full transition"
            >
              {actionText}
            </Link>
          ) : (
            <button
              onClick={onAction}
              className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-8 rounded-full transition"
            >
              {actionText}
            </button>
          )}
        </>
      )}
    </div>
  );
}
