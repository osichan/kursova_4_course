"use client";

import { useEffect, useState } from "react";
import {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  type Notification,
} from "@/shared/api";
import { AuthGuard } from "@/shared/guards";
import { useLanguage, getMessage } from "@/shared/i18n";

interface NotificationDetails extends Notification {
  createdAt?: string;
}

function NotificationsPage() {
  const { t, language } = useLanguage();
  const [notifications, setNotifications] = useState<NotificationDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getMyNotifications();
      // Sort by date (newest first)
      const sorted = (data as NotificationDetails[]).sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
      setNotifications(sorted);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load notifications"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      // Update locally without refetch
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      // Trigger event to update navigation badge
      window.dispatchEvent(new Event("notificationsUpdated"));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to mark notification as read"
      );
    }
  };

  const handleMarkAllRead = async () => {
    try {
      setMarkingAll(true);
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      // Trigger event to update navigation badge
      window.dispatchEvent(new Event("notificationsUpdated"));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to mark all notifications as read"
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return t.notifications.justNow;
    if (diffMins < 60) return `${diffMins} ${t.notifications.minutesAgo}`;
    if (diffHours < 24) return `${diffHours} ${t.notifications.hoursAgo}`;
    if (diffDays < 7) return `${diffDays} ${t.notifications.daysAgo}`;
    return date.toLocaleDateString();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "ORDER_STATUS":
        return (
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <svg
              className="w-6 h-6 text-blue-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path
                fillRule="evenodd"
                d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        );
      case "BONUS":
        return (
          <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
            <svg
              className="w-6 h-6 text-yellow-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
        );
      case "PROMO":
        return (
          <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
            <svg
              className="w-6 h-6 text-pink-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm2.5 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm6.207.293a1 1 0 00-1.414 0l-6 6a1 1 0 101.414 1.414l6-6a1 1 0 000-1.414zM12.5 10a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            <svg
              className="w-6 h-6 text-gray-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
          </div>
        );
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "ORDER_STATUS":
        return t.notifications.orderStatus;
      case "BONUS":
        return t.notifications.bonus;
      case "PROMO":
        return t.notifications.promo;
      default:
        return t.notifications.general;
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">
              {t.notifications.title}
            </h1>
            {unreadCount > 0 && (
              <p className="text-gray-600 mt-1">
                {unreadCount} {t.notifications.unread}
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              disabled={markingAll}
              className="bg-pink-600 hover:bg-pink-700 text-white px-5 py-2 rounded-xl transition font-semibold flex items-center space-x-2 disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{t.notifications.markAllRead}</span>
            </button>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6">
            <p className="font-semibold">{t.common.error}</p>
            <p>{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-pink-600"></div>
            <p className="mt-4 text-gray-600 text-lg">
              {t.notifications.loading}
            </p>
          </div>
        )}

        {/* Notifications List */}
        {!loading && !error && (
          <div>
            {notifications.length === 0 ? (
              <div className="text-center py-20">
                <svg
                  className="w-32 h-32 mx-auto text-gray-300 mb-6"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                </svg>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  {t.notifications.noNotifications}
                </h2>
                <p className="text-gray-600">
                  {t.notifications.noNotificationsDesc}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`bg-white rounded-2xl shadow-md hover:shadow-lg transition overflow-hidden ${
                      !notification.isRead ? "border-l-4 border-pink-500" : ""
                    }`}
                  >
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        {getTypeIcon(notification.type)}

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                notification.type === "ORDER_STATUS"
                                  ? "bg-blue-100 text-blue-700"
                                  : notification.type === "BONUS"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : notification.type === "PROMO"
                                  ? "bg-pink-100 text-pink-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {getTypeLabel(notification.type)}
                            </span>
                            {!notification.isRead && (
                              <span className="w-2 h-2 bg-pink-500 rounded-full"></span>
                            )}
                          </div>
                          <p
                            className={`text-gray-800 ${
                              !notification.isRead ? "font-semibold" : ""
                            }`}
                          >
                            {getMessage(notification as any, language)}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {formatDate(notification.createdAt)}
                          </p>
                        </div>

                        {/* Mark Read Button */}
                        {!notification.isRead && (
                          <button
                            onClick={() => handleMarkRead(notification.id)}
                            className="flex-shrink-0 text-pink-600 hover:text-pink-700 p-2 hover:bg-pink-50 rounded-lg transition"
                            title={t.notifications.markRead}
                          >
                            <svg
                              className="w-5 h-5"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function NotificationsPageWithGuard() {
  return (
    <AuthGuard>
      <NotificationsPage />
    </AuthGuard>
  );
}
