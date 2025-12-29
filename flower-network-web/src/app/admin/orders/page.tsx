"use client";

import { useEffect, useState } from "react";
import {
  getAllOrders,
  updateOrder,
  getFlower,
  type Order,
  type UpdateOrderData,
  type Flower,
} from "@/shared/api";
import { useLanguage, getName } from "@/shared/i18n";
import { formatPrice } from "@/shared/utils";

type OrderStatus =
  | "CREATED"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "READY"
  | "DELIVERING"
  | "COMPLETED"
  | "CANCELED";

interface OrderDetails extends Order {
  status?: OrderStatus;
  deliveryType?: string;
  deliveryAddress?: string;
  subtotal?: number;
  discountTotal?: number;
  deliveryFee?: number;
  total?: number;
  bonusEarned?: number;
  bonusUsed?: number;
  createdAt?: string;
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
  items?: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    bouquet?: { id: string; name: string };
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
}

function AdminOrdersPage() {
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState<OrderDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flowersMap, setFlowersMap] = useState<Map<string, Flower>>(new Map());
  const [editingOrder, setEditingOrder] = useState<OrderDetails | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>("CREATED");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const statuses: OrderStatus[] = [
    "CREATED",
    "CONFIRMED",
    "IN_PROGRESS",
    "READY",
    "DELIVERING",
    "COMPLETED",
    "CANCELED",
  ];

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllOrders();
      // Sort by date (newest first)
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
            if ((item as any).flowerId && !item.flower) {
              flowerIds.add((item as any).flowerId);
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

  const handleEditStatus = (order: OrderDetails) => {
    setEditingOrder(order);
    setSelectedStatus(order.status || "CREATED");
  };

  const handleSaveStatus = async () => {
    if (!editingOrder) return;

    try {
      setSaving(true);
      setError(null);
      const updateData: UpdateOrderData = { status: selectedStatus };
      await updateOrder(editingOrder.id, updateData);
      await fetchOrders();
      setEditingOrder(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update order");
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status?: string) => {
    const colors: Record<string, string> = {
      CREATED: "bg-blue-100 text-blue-800",
      CONFIRMED: "bg-indigo-100 text-indigo-800",
      IN_PROGRESS: "bg-yellow-100 text-yellow-800",
      READY: "bg-purple-100 text-purple-800",
      DELIVERING: "bg-orange-100 text-orange-800",
      COMPLETED: "bg-green-100 text-green-800",
      CANCELED: "bg-red-100 text-red-800",
    };
    return colors[status || "CREATED"] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleString();
  };

  const filteredOrders = orders.filter(
    (order) => statusFilter === "ALL" || order.status === statusFilter
  );

  const getStatusCounts = () => {
    const counts: Record<string, number> = { ALL: orders.length };
    orders.forEach((order) => {
      const status = order.status || "CREATED";
      counts[status] = (counts[status] || 0) + 1;
    });
    return counts;
  };

  const statusCounts = getStatusCounts();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">{t.admin.orders}</h1>
          <p className="text-gray-600 mt-1">{t.admin.manageOrders}</p>
        </div>

        {/* Status Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setStatusFilter("ALL")}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              statusFilter === "ALL"
                ? "bg-gray-800 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            {t.admin.all} ({statusCounts.ALL || 0})
          </button>
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                statusFilter === status
                  ? getStatusColor(status)
                      .replace("100", "600")
                      .replace("800", "white")
                  : `${getStatusColor(status)} hover:opacity-80`
              }`}
            >
              {status} ({statusCounts[status] || 0})
            </button>
          ))}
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
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-orange-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.admin.loading}</p>
          </div>
        )}

        {/* Orders List */}
        {!loading && !error && (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden"
              >
                {/* Order Header */}
                <div
                  className="p-6 cursor-pointer hover:bg-gray-50 transition"
                  onClick={() =>
                    setExpandedOrderId(
                      expandedOrderId === order.id ? null : order.id
                    )
                  }
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-lg font-bold text-gray-800">
                          #{order.id.slice(-8).toUpperCase()}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <span>{formatDate(order.createdAt)}</span>
                        {order.user && (
                          <span>
                            {t.admin.customer}:{" "}
                            <strong>{order.user.fullName}</strong>
                          </span>
                        )}
                        <span>
                          {t.admin.delivery}: {order.deliveryType}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-pink-600">
                          ${formatPrice(order.total || 0)}
                        </p>
                        {order.items && (
                          <p className="text-sm text-gray-500">
                            {order.items.length} {t.admin.items}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditStatus(order);
                        }}
                        className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-lg transition font-medium"
                      >
                        {t.admin.changeStatus}
                      </button>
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
                </div>

                {/* Expanded Details */}
                {expandedOrderId === order.id && (
                  <div className="border-t border-gray-100 bg-gray-50 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Customer Info */}
                      {order.user && (
                        <div className="bg-white p-4 rounded-xl">
                          <h4 className="font-semibold text-gray-800 mb-3">
                            {t.admin.customerInfo}
                          </h4>
                          <p className="text-gray-600">{order.user.fullName}</p>
                          <p className="text-gray-600">{order.user.email}</p>
                        </div>
                      )}

                      {/* Delivery Info */}
                      <div className="bg-white p-4 rounded-xl">
                        <h4 className="font-semibold text-gray-800 mb-3">
                          {t.admin.deliveryInfo}
                        </h4>
                        <p className="text-gray-600">
                          {t.admin.type}: {order.deliveryType}
                        </p>
                        {order.deliveryAddress && (
                          <p className="text-gray-600">
                            {t.admin.address}: {order.deliveryAddress}
                          </p>
                        )}
                      </div>

                      {/* Order Items */}
                      {order.items && order.items.length > 0 && (
                        <div className="bg-white p-4 rounded-xl md:col-span-2">
                          <h4 className="font-semibold text-gray-800 mb-3">
                            {t.admin.orderItems}
                          </h4>
                          <div className="space-y-2">
                            {order.items.map((item) => (
                              <div
                                key={item.id}
                                className="p-3 bg-gray-50 rounded-lg"
                              >
                                <div className="flex justify-between items-center mb-2">
                                  <div>
                                    <span className="font-medium text-gray-800">
                                      {item.bouquet
                                        ? getName(item.bouquet as any, language)
                                        : item.flower
                                        ? getName(item.flower, language)
                                        : "Bouquet"}
                                    </span>
                                    {(() => {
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
                                          additions =
                                            item.customization.flowers;
                                        }
                                      }
                                      return additions.length > 0;
                                    })() && (
                                      <p className="text-xs text-purple-600 mt-1">
                                        {t.orders.priceIncludesFlowers ||
                                          "Price includes added flowers"}
                                      </p>
                                    )}
                                  </div>
                                  <div className="text-right">
                                    <span className="text-gray-600 block">
                                      ${formatPrice(item.unitPrice)} ×{" "}
                                      {item.quantity}
                                    </span>
                                    <span className="font-bold text-gray-800">
                                      = ${formatPrice(item.lineTotal)}
                                    </span>
                                  </div>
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
                                      additions = item.customization.additions;
                                    } else if (
                                      item.customization.flowers &&
                                      Array.isArray(item.customization.flowers)
                                    ) {
                                      additions = item.customization.flowers;
                                    }
                                  }
                                  return additions.length > 0 ? (
                                    <div className="mt-2 pt-2 border-t-2 border-purple-200 bg-purple-50 rounded-lg p-2">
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
                                      <div className="space-y-1">
                                        {additions.map((addition, idx) => (
                                          <div
                                            key={idx}
                                            className="flex justify-between items-center text-sm bg-white px-2 py-1 rounded border border-purple-200"
                                          >
                                            <span className="text-gray-700">
                                              {(() => {
                                                let flower = addition.flower;
                                                if (!flower) {
                                                  const flowerId =
                                                    addition.flowerId ||
                                                    addition.id;
                                                  if (flowerId) {
                                                    flower =
                                                      flowersMap.get(flowerId);
                                                  }
                                                }

                                                if (flower) {
                                                  // Ensure we have the flower object with nameEn/nameUk
                                                  const flowerWithNames =
                                                    flower as {
                                                      nameEn?: string;
                                                      nameUk?: string;
                                                    };
                                                  if (
                                                    flowerWithNames.nameEn ||
                                                    flowerWithNames.nameUk
                                                  ) {
                                                    return getName(
                                                      flowerWithNames,
                                                      language
                                                    );
                                                  }
                                                }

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
                                              })()}{" "}
                                              × {addition.quantity}
                                            </span>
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
                      <div className="bg-white p-4 rounded-xl md:col-span-2">
                        <h4 className="font-semibold text-gray-800 mb-3">
                          {t.admin.orderSummary}
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-gray-800">{t.orders.subtotal}</p>
                            <p className="font-bold text-gray-800">
                              ${formatPrice(order.subtotal || 0)}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-800">{t.orders.discount}</p>
                            <p className="font-bold text-green-600">
                              {order.discountTotal && order.discountTotal > 0
                                ? `-${formatPrice(order.discountTotal)}`
                                : `$${formatPrice(0)}`}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-800">
                              {t.orders.deliveryFee}
                            </p>
                            <p className="font-bold text-gray-800">
                              ${formatPrice(order.deliveryFee || 0)}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-800">{t.orders.total}</p>
                            <p className="font-bold text-xl text-pink-600">
                              ${formatPrice(order.total || 0)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {filteredOrders.length === 0 && (
              <div className="text-center py-12 text-gray-500 bg-white rounded-2xl">
                {t.admin.noOrders}
              </div>
            )}
          </div>
        )}

        {/* Change Status Modal */}
        {editingOrder && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                {t.admin.changeStatus}
              </h2>
              <p className="text-gray-600 mb-4">
                {t.admin.order}: #{editingOrder.id.slice(-8).toUpperCase()}
              </p>

              <div className="space-y-2 mb-6">
                {statuses.map((status) => (
                  <label
                    key={status}
                    className={`flex items-center p-3 rounded-lg cursor-pointer transition ${
                      selectedStatus === status
                        ? getStatusColor(status)
                        : "bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={status}
                      checked={selectedStatus === status}
                      onChange={() => setSelectedStatus(status)}
                      className="w-4 h-4 mr-3"
                    />
                    <span className="font-medium">{status}</span>
                  </label>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setEditingOrder(null)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition"
                >
                  {t.common.cancel}
                </button>
                <button
                  onClick={handleSaveStatus}
                  disabled={saving}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50"
                >
                  {saving ? t.admin.saving : t.common.save}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminOrdersPageWithGuards() {
  return <AdminOrdersPage />;
}
