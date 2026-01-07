"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getMyOrders, getFlower, type Order, type Flower } from "@/shared/api";
import { AuthGuard } from "@/shared/guards";
import { useLanguage, getName } from "@/shared/i18n";
import { formatPrice } from "@/shared/utils";
import { getToken } from "@/shared/api/auth";

// Extended Order type with all fields from OrderEntity
interface OrderDetails extends Order {
  status?: string;
  occasion?: string;
  deliveryType?: string;
  deliveryAddress?: string | null;
  subtotal?: number;
  discountTotal?: number;
  deliveryFee?: number;
  total?: number;
  bonusEarned?: number;
  bonusUsed?: number;
  comment?: string | null;
  createdAt?: string;
  items?: Array<{
    id: string;
    bouquetId?: string;
    flowerId?: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    bouquet?: {
      id: string;
      name: string;
    };
    flower?: {
      id: string;
      nameEn?: string;
      nameUk?: string;
      price?: number;
    };
    additions?: Array<{
      flowerId: string;
      quantity: number;
      flower?: {
        id: string;
        name: string;
        price?: number;
      };
    }>;
    customization?: any;
  }>;
  packagingOption?: {
    id: string;
    name: string;
    price: number;
  };
}

function OrdersPage() {
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState<OrderDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [flowersMap, setFlowersMap] = useState<Map<string, Flower>>(new Map());

  const fetchOrders = async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getMyOrders();
      // Sort orders by date (newest first)
      const sortedOrders = (data as OrderDetails[]).sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
      setOrders(sortedOrders);

      // Extract all flower IDs from items and additions, then load flower data
      const flowerIds = new Set<string>();
      sortedOrders.forEach((order) => {
        if (order.items) {
          order.items.forEach((item) => {
            // Add flower ID from the item itself if it's a flower order
            if (item.flowerId && !item.flower) {
              flowerIds.add(item.flowerId);
            }

            // Extract additions (customization flowers)
            let additions: any[] = [];
            if (item.additions && Array.isArray(item.additions)) {
              additions = item.additions;
            } else if ((item as any).customization) {
              const customization = (item as any).customization;
              if (Array.isArray(customization)) {
                additions = customization;
              } else if (
                customization.additions &&
                Array.isArray(customization.additions)
              ) {
                additions = customization.additions;
              } else if (
                customization.flowers &&
                Array.isArray(customization.flowers)
              ) {
                additions = customization.flowers;
              }
            }

            additions.forEach((addition: any) => {
              const flowerId =
                addition.flowerId || addition.id || addition.flower?.id;
              if (flowerId && !addition.flower) {
                flowerIds.add(flowerId);
              }
            });
          });
        }
      });

      // Load flower data for all unique IDs
      if (flowerIds.size > 0) {
        const flowersPromises = Array.from(flowerIds).map(async (id) => {
          try {
            const flower = await getFlower(id);
            return { id, flower };
          } catch (err) {
            console.error(`Failed to load flower ${id}:`, err);
            return null;
          }
        });

        const flowersResults = await Promise.all(flowersPromises);
        const newFlowersMap = new Map<string, Flower>();
        flowersResults.forEach((result) => {
          if (result) {
            newFlowersMap.set(result.id, result.flower);
          }
        });
        setFlowersMap(newFlowersMap);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // Initialize orders on mount
  useEffect(() => {
    fetchOrders();
  }, []);

  // Setup event listeners for auto-refresh
  useEffect(() => {
    const handleFocus = () => {
      fetchOrders();
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "auth_token" || e.key === null) {
        fetchOrders();
      }
    };

    const handleAuthStateChange = () => {
      fetchOrders();
    };

    window.addEventListener("focus", handleFocus);
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("authStateChanged", handleAuthStateChange);

    // Update orders every 30 seconds if authenticated
    const interval = setInterval(() => {
      if (getToken()) {
        fetchOrders();
      }
    }, 30000);

    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("authStateChanged", handleAuthStateChange);
      clearInterval(interval);
    };
  }, []);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "CREATED":
        return "bg-blue-100 text-blue-800";
      case "CONFIRMED":
        return "bg-indigo-100 text-indigo-800";
      case "IN_PROGRESS":
        return "bg-yellow-100 text-yellow-800";
      case "READY":
        return "bg-purple-100 text-purple-800";
      case "DELIVERING":
        return "bg-orange-100 text-orange-800";
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "CANCELED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case "CREATED":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
              clipRule="evenodd"
            />
          </svg>
        );
      case "CONFIRMED":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        );
      case "IN_PROGRESS":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
              clipRule="evenodd"
            />
          </svg>
        );
      case "READY":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path
              fillRule="evenodd"
              d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        );
      case "DELIVERING":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
            <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
          </svg>
        );
      case "COMPLETED":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        );
      case "CANCELED":
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDeliveryTypeLabel = (type?: string) => {
    switch (type) {
      case "COURIER":
        return t.orders.courier;
      case "PICKUP":
        return t.orders.pickup;
      default:
        return type;
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case "CREATED":
        return t.orders.statusCreated;
      case "CONFIRMED":
        return t.orders.statusConfirmed;
      case "IN_PROGRESS":
        return t.orders.statusInProgress;
      case "READY":
        return t.orders.statusReady;
      case "DELIVERING":
        return t.orders.statusDelivering;
      case "COMPLETED":
        return t.orders.statusCompleted;
      case "CANCELED":
        return t.orders.statusCanceled;
      default:
        return status;
    }
  };

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          {t.orders.title}
        </h1>

        {loading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-pink-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.orders.loading}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl">
            <p className="font-semibold">{t.common.error}</p>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && (
          <div>
            {orders.length === 0 ? (
              <div className="text-center py-20">
                <svg
                  className="w-32 h-32 mx-auto text-gray-300 mb-6"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                  <path
                    fillRule="evenodd"
                    d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
                    clipRule="evenodd"
                  />
                </svg>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  {t.orders.noOrders}
                </h2>
                <Link
                  href="/bouquets"
                  className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-8 rounded-full transition"
                >
                  {t.orders.startShopping}
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl shadow-md hover:shadow-lg transition overflow-hidden"
                  >
                    {/* Order Header */}
                    <div
                      className="p-6 cursor-pointer"
                      onClick={() => toggleOrderExpand(order.id)}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-bold text-gray-800">
                              {t.orders.orderNumber}{" "}
                              <span className="text-pink-600">
                                #{order.id.slice(-8).toUpperCase()}
                              </span>
                            </h3>
                            <span
                              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                                order.status
                              )}`}
                            >
                              {getStatusIcon(order.status)}
                              {getStatusLabel(order.status)}
                            </span>
                          </div>
                          <p className="text-gray-500 text-sm">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm text-gray-500">
                              {t.orders.total}
                            </p>
                            <p className="text-2xl font-bold text-pink-600">
                              ${formatPrice(order.total || 0)}
                            </p>
                          </div>
                          <svg
                            className={`w-6 h-6 text-gray-400 transition-transform ${
                              expandedOrderId === order.id ? "rotate-180" : ""
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      </div>

                      {/* Quick Info */}
                      <div className="flex flex-wrap gap-4 mt-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <svg
                            className="w-4 h-4 mr-1 text-pink-500"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                            <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                          </svg>
                          {getDeliveryTypeLabel(order.deliveryType)}
                        </div>
                        {order.items && (
                          <div className="flex items-center text-sm text-gray-600">
                            <svg
                              className="w-4 h-4 mr-1 text-pink-500"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                            </svg>
                            {order.items.length} {t.orders.items}
                          </div>
                        )}
                        {order.bonusEarned && order.bonusEarned > 0 && (
                          <div className="flex items-center text-sm text-yellow-600">
                            <svg
                              className="w-4 h-4 mr-1"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            +{order.bonusEarned} {t.orders.bonusPoints}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {expandedOrderId === order.id && (
                      <div className="border-t border-gray-100 bg-gray-50 p-6">
                        {/* Order Items */}
                        {order.items && order.items.length > 0 && (
                          <div className="mb-6">
                            <h4 className="font-semibold text-gray-800 mb-3">
                              {t.orders.orderItems}
                            </h4>
                            <div className="space-y-3">
                              {order.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="bg-white p-4 rounded-xl"
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                      <div className="w-12 h-12 bg-gradient-to-br from-pink-200 to-purple-200 rounded-lg flex items-center justify-center">
                                        <svg
                                          className="w-6 h-6 text-pink-400"
                                          fill="currentColor"
                                          viewBox="0 0 20 20"
                                        >
                                          <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                                        </svg>
                                      </div>
                                      <div>
                                        <p className="font-semibold text-gray-800">
                                          {item.bouquet
                                            ? getName(
                                                item.bouquet as any,
                                                language
                                              )
                                            : item.flower
                                            ? getName(item.flower, language)
                                            : t.orders.bouquet}
                                        </p>
                                        {(() => {
                                          let additions: any[] = [];
                                          if (
                                            item.additions &&
                                            Array.isArray(item.additions)
                                          ) {
                                            additions = item.additions;
                                          } else if (item.customization) {
                                            if (
                                              Array.isArray(item.customization)
                                            ) {
                                              additions = item.customization;
                                            } else if (
                                              item.customization.additions &&
                                              Array.isArray(
                                                item.customization.additions
                                              )
                                            ) {
                                              additions =
                                                item.customization.additions;
                                            } else if (
                                              item.customization.flowers &&
                                              Array.isArray(
                                                item.customization.flowers
                                              )
                                            ) {
                                              additions =
                                                item.customization.flowers;
                                            }
                                          }
                                          return additions.length > 0;
                                        })() ? (
                                          <div className="text-sm">
                                            <p className="text-gray-500">
                                              {t.orders.quantity || "Quantity"}:{" "}
                                              {item.quantity}
                                            </p>
                                            <p className="text-purple-600 font-medium mt-1">
                                              {t.orders.unitPrice ||
                                                "Unit Price"}
                                              : ${formatPrice(item.unitPrice)}
                                            </p>
                                            <p className="text-xs text-purple-500 mt-1">
                                              {t.orders.priceIncludesFlowers ||
                                                "Price includes added flowers"}
                                            </p>
                                          </div>
                                        ) : (
                                          <p className="text-sm text-gray-500">
                                            {t.orders.quantity || "Quantity"}:{" "}
                                            {item.quantity} |{" "}
                                            {t.orders.unitPrice || "Unit Price"}
                                            : ${formatPrice(item.unitPrice)}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <p className="font-bold text-gray-800">
                                      ${formatPrice(item.lineTotal)}
                                    </p>
                                  </div>
                                  {/* Show additions (flowers) if they exist */}
                                  {(() => {
                                    // Extract additions from various possible fields
                                    let additions: any[] = [];
                                    if (
                                      item.additions &&
                                      Array.isArray(item.additions)
                                    ) {
                                      additions = item.additions;
                                    } else if (item.customization) {
                                      if (Array.isArray(item.customization)) {
                                        additions = item.customization;
                                      } else if (
                                        item.customization.additions &&
                                        Array.isArray(
                                          item.customization.additions
                                        )
                                      ) {
                                        additions =
                                          item.customization.additions;
                                      } else if (
                                        item.customization.flowers &&
                                        Array.isArray(
                                          item.customization.flowers
                                        )
                                      ) {
                                        additions = item.customization.flowers;
                                      }
                                    }
                                    return additions.length > 0 ? (
                                      <div className="mt-3 pt-3 border-t-2 border-purple-200 bg-purple-50 rounded-lg p-3">
                                        <p className="text-sm font-bold text-purple-700 mb-2 flex items-center gap-2">
                                          <svg
                                            className="w-4 h-4"
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                          >
                                            <path
                                              fillRule="evenodd"
                                              d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
                                              clipRule="evenodd"
                                            />
                                          </svg>
                                          {t.orders.addedFlowers ||
                                            "Added Flowers"}
                                          :
                                        </p>
                                        <div className="space-y-2">
                                          {additions.map((addition, idx) => (
                                            <div
                                              key={idx}
                                              className="flex items-center justify-between text-sm bg-white p-2 rounded-lg border border-purple-200"
                                            >
                                              <div className="flex items-center gap-2">
                                                <svg
                                                  className="w-4 h-4 text-purple-600"
                                                  fill="currentColor"
                                                  viewBox="0 0 20 20"
                                                >
                                                  <path
                                                    fillRule="evenodd"
                                                    d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
                                                    clipRule="evenodd"
                                                  />
                                                </svg>
                                                <span className="text-gray-700">
                                                  {(() => {
                                                    let flower =
                                                      addition.flower;
                                                    if (!flower) {
                                                      const flowerId =
                                                        addition.flowerId ||
                                                        addition.id;
                                                      if (flowerId) {
                                                        flower =
                                                          flowersMap.get(
                                                            flowerId
                                                          );
                                                      }
                                                    }

                                                    if (flower) {
                                                      // Flower object from API should have nameEn and nameUk
                                                      // Use getName to get translated name based on current language
                                                      return getName(
                                                        flower as any,
                                                        language
                                                      );
                                                    }

                                                    // Fallback: try to get name from addition itself
                                                    if (
                                                      addition.nameEn ||
                                                      addition.nameUk
                                                    ) {
                                                      return getName(
                                                        addition as any,
                                                        language
                                                      );
                                                    }

                                                    return `Flower ${(
                                                      addition.flowerId ||
                                                      addition.id ||
                                                      ""
                                                    ).slice(0, 8)}`;
                                                  })()}
                                                </span>
                                                <span className="text-gray-500">
                                                  × {addition.quantity}
                                                </span>
                                              </div>
                                              {(() => {
                                                let price =
                                                  addition.flower?.price ||
                                                  addition.price;
                                                if (!price) {
                                                  const flowerId =
                                                    addition.flowerId ||
                                                    addition.id;
                                                  if (flowerId) {
                                                    const flower =
                                                      flowersMap.get(flowerId);
                                                    price = flower?.price;
                                                  }
                                                }

                                                return price ? (
                                                  <span className="text-purple-600 font-semibold">
                                                    ${formatPrice(price)} each
                                                  </span>
                                                ) : null;
                                              })()}
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    ) : null;
                                  })()}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Order Summary */}
                        <div className="bg-white p-4 rounded-xl">
                          <h4 className="font-semibold text-gray-800 mb-3">
                            {t.orders.orderSummary}
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-800">
                                {t.orders.subtotal}
                              </span>
                              <span className="font-medium text-gray-800">
                                ${formatPrice(order.subtotal || 0)}
                              </span>
                            </div>
                            {order.discountTotal && order.discountTotal > 0 && (
                              <div className="flex justify-between text-green-600">
                                <span>{t.orders.discount}</span>
                                <span className="font-medium">
                                  -${formatPrice(order.discountTotal)}
                                </span>
                              </div>
                            )}
                            {order.deliveryFee !== undefined && (
                              <div className="flex justify-between">
                                <span className="text-gray-800">
                                  {t.orders.deliveryFee}
                                </span>
                                <span className="font-medium text-gray-800">
                                  {order.deliveryFee === 0
                                    ? t.orders.free
                                    : `$${formatPrice(order.deliveryFee)}`}
                                </span>
                              </div>
                            )}
                            {order.packagingOption && (
                              <div className="flex justify-between">
                                <span className="text-gray-800">
                                  {t.orders.packaging}:{" "}
                                  {getName(
                                    order.packagingOption as any,
                                    language
                                  )}
                                </span>
                                <span className="font-medium text-gray-800">
                                  ${formatPrice(order.packagingOption.price)}
                                </span>
                              </div>
                            )}
                            {order.bonusUsed && order.bonusUsed > 0 && (
                              <div className="flex justify-between text-yellow-600">
                                <span>{t.orders.bonusUsed}</span>
                                <span className="font-medium">
                                  -${order.bonusUsed || 0}
                                </span>
                              </div>
                            )}
                            <div className="flex justify-between pt-2 border-t border-gray-200 text-lg font-bold">
                              <span className="text-gray-800">
                                {t.orders.total}
                              </span>
                              <span className="text-pink-600">
                                ${formatPrice(order.total || 0)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Delivery Address */}
                        {order.deliveryAddress && (
                          <div className="mt-4 bg-white p-4 rounded-xl">
                            <h4 className="font-semibold text-gray-800 mb-2">
                              {t.orders.deliveryAddress}
                            </h4>
                            <p className="text-gray-800">
                              {order.deliveryAddress}
                            </p>
                          </div>
                        )}

                        {/* Comment */}
                        {order.comment && (
                          <div className="mt-4 bg-white p-4 rounded-xl">
                            <h4 className="font-semibold text-gray-800 mb-2">
                              {t.orders.comment}
                            </h4>
                            <p>{order.comment}</p>
                          </div>
                        )}
                      </div>
                    )}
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

export default function OrdersPageWithGuard() {
  return (
    <AuthGuard>
      <OrdersPage />
    </AuthGuard>
  );
}
