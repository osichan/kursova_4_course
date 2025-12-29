"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiClient } from "@/shared/api/client";
import { getFlower, type Flower } from "@/shared/api";
import { AuthGuard } from "@/shared/guards";
import { useLanguage, getName, getDescription } from "@/shared/i18n";
import { formatPrice } from "@/shared/utils";
import type { CreatedOrder } from "@/shared/api";

function OrderSuccessPage() {
  const params = useParams();
  const { t, language } = useLanguage();
  const orderId = params.id as string;
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flowersMap, setFlowersMap] = useState<Map<string, Flower>>(new Map());

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.get<CreatedOrder>(`/orders/${orderId}`);
        setOrder(data);

        // Extract all flower IDs from items and additions, then load flower data
        const flowerIds = new Set<string>();
        const orderData = data as any;

        if (orderData.items) {
          orderData.items.forEach((item: any) => {
            // Add flower ID from the item itself if it's a flower order
            if (item.flowerId && !item.flower) {
              flowerIds.add(item.flowerId);
            }

            // Extract additions (customization flowers)
            let additions: any[] = [];
            if (item.additions && Array.isArray(item.additions)) {
              additions = item.additions;
            } else if (item.customization) {
              if (Array.isArray(item.customization)) {
                additions = item.customization;
              } else if (
                item.customization.additions &&
                Array.isArray(item.customization.additions)
              ) {
                additions = item.customization.additions;
              } else if (
                item.customization.flowers &&
                Array.isArray(item.customization.flowers)
              ) {
                additions = item.customization.flowers;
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
        setError(err instanceof Error ? err.message : t.orderSuccess.notFound);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId, t.orderSuccess.notFound]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-pink-600"></div>
            <p className="mt-4 text-gray-600 text-lg">
              {t.orderSuccess.loading}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6">
            <p className="font-semibold">{t.orderSuccess.error}</p>
            <p>{error || t.orderSuccess.notFound}</p>
          </div>
          <Link
            href="/orders"
            className="text-pink-600 hover:text-pink-700 font-semibold"
          >
            {t.orderSuccess.viewAllOrders}
          </Link>
        </div>
      </div>
    );
  }

  const orderData = order as any;

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Success Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl shadow-2xl p-8 mb-8 text-center">
          <svg
            className="w-24 h-24 mx-auto mb-4"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <h1 className="text-4xl font-bold mb-3">{t.orderSuccess.title}</h1>
          <p className="text-xl opacity-90">
            {t.orderSuccess.orderId}:{" "}
            <span className="font-mono font-bold">{order.id}</span>
          </p>
        </div>

        {/* Order Breakdown */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
            <svg
              className="w-8 h-8 mr-3 text-pink-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path
                fillRule="evenodd"
                d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
                clipRule="evenodd"
              />
            </svg>
            {t.orderSuccess.orderSummary}
          </h2>

          <div className="space-y-4">
            <div className="flex justify-between items-center text-lg pb-2">
              <span className="text-gray-800">{t.orderSuccess.subtotal}:</span>
              <span className="font-semibold text-gray-800">
                ${formatPrice(orderData.subtotal)}
              </span>
            </div>

            {orderData.discountTotal > 0 && (
              <div className="flex justify-between items-center text-lg text-green-600 pb-2">
                <span>{t.orderSuccess.discount}:</span>
                <span className="font-semibold">
                  -${formatPrice(orderData.discountTotal)}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center text-lg pb-2">
              <span className="text-gray-800">
                {t.orderSuccess.deliveryFee}:
              </span>
              <span className="font-semibold text-gray-800">
                ${formatPrice(orderData.deliveryFee)}
              </span>
            </div>

            {orderData.packagingOption && (
              <div className="flex justify-between items-center text-lg pb-2">
                <span className="text-gray-800">
                  {t.orderSuccess.packaging}:
                </span>
                <span className="font-semibold text-gray-800">
                  ${formatPrice(orderData.packagingOption.price)}
                </span>
              </div>
            )}

            {orderData.bonusUsed > 0 && (
              <div className="flex justify-between items-center text-lg text-blue-600 pb-2">
                <span>{t.orderSuccess.bonusUsed}:</span>
                <span className="font-semibold">
                  -${formatPrice(orderData.bonusUsed)}
                </span>
              </div>
            )}

            <div className="border-t-2 border-gray-200 pt-4 mt-4">
              <div className="flex justify-between items-center text-3xl font-bold text-pink-600">
                <span>{t.orderSuccess.totalPaid}:</span>
                <span>${formatPrice(orderData.total)}</span>
              </div>
            </div>

            {orderData.bonusEarned > 0 && (
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-400 rounded-xl p-6 mt-6">
                <div className="flex items-center">
                  <svg
                    className="w-12 h-12 text-yellow-600 mr-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <div>
                    <p className="text-xl font-bold text-yellow-800">
                      {t.orderSuccess.bonusEarned}: {orderData.bonusEarned}{" "}
                      {t.orderSuccess.points}
                    </p>
                    <p className="text-sm text-gray-800 mt-1">
                      {t.orderSuccess.bonusEarnedDesc}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Items */}
        {(orderData.items || orderData.orderItems || []) &&
          (orderData.items || orderData.orderItems || []).length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <svg
                  className="w-6 h-6 mr-2 text-pink-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                </svg>
                {t.orderSuccess.orderItems}
              </h2>
              <div className="space-y-4">
                {(orderData.items || orderData.orderItems || []).map(
                  (item: any) => {
                    // Check if additions exist in any form - try multiple possible field names
                    // Server might return additions in 'customization' field
                    let additions: any[] = [];

                    if (item.additions && Array.isArray(item.additions)) {
                      additions = item.additions;
                    } else if (item.customization) {
                      // customization might be an object with additions array, or the additions themselves
                      if (Array.isArray(item.customization)) {
                        additions = item.customization;
                      } else if (
                        item.customization.additions &&
                        Array.isArray(item.customization.additions)
                      ) {
                        additions = item.customization.additions;
                      } else if (
                        item.customization.flowers &&
                        Array.isArray(item.customization.flowers)
                      ) {
                        additions = item.customization.flowers;
                      }
                    } else if (
                      item.flowerAdditions &&
                      Array.isArray(item.flowerAdditions)
                    ) {
                      additions = item.flowerAdditions;
                    } else if (
                      item.additionalFlowers &&
                      Array.isArray(item.additionalFlowers)
                    ) {
                      additions = item.additionalFlowers;
                    }

                    const hasAdditions = additions.length > 0;

                    // Debug log to see what we're getting
                    if (item.bouquet) {
                      console.log("Order item:", {
                        bouquetName: getName(item.bouquet as any, language),
                        additions: item.additions,
                        customization: item.customization,
                        flowerAdditions: item.flowerAdditions,
                        allKeys: Object.keys(item),
                        extractedAdditions: additions,
                        hasAdditions,
                      });
                    }

                    return (
                      <div
                        key={item.id}
                        className="p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border-2 border-pink-200"
                      >
                        <div className="flex items-center gap-4 mb-3">
                          {item.bouquet?.imageUrl && (
                            <img
                              src={item.bouquet.imageUrl}
                              alt={getName(item.bouquet as any, language)}
                              className="w-20 h-20 object-cover rounded-lg"
                            />
                          )}
                          {!item.bouquet && item.flower && (
                            <div className="w-20 h-20 bg-gradient-to-br from-pink-200 to-purple-200 rounded-lg flex items-center justify-center">
                              <svg
                                className="w-10 h-10 text-pink-400"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                          )}
                          <div className="flex-1">
                            <h3 className="font-bold text-lg text-gray-800">
                              {item.bouquet
                                ? getName(item.bouquet as any, language)
                                : item.flower
                                ? getName(item.flower as any, language)
                                : ""}
                            </h3>
                            {item.bouquet &&
                              getDescription(item.bouquet as any, language) && (
                                <p className="text-sm text-gray-600">
                                  {getDescription(
                                    item.bouquet as any,
                                    language
                                  )}
                                </p>
                              )}
                            {item.flower &&
                              getDescription(item.flower as any, language) && (
                                <p className="text-sm text-gray-600">
                                  {getDescription(item.flower as any, language)}
                                </p>
                              )}
                            <div className="mt-2">
                              <div className="flex items-center gap-4">
                                <span className="text-sm font-semibold text-pink-600">
                                  {t.orderSuccess.quantity}: {item.quantity}
                                </span>
                                <span
                                  className={`text-sm font-medium ${
                                    hasAdditions
                                      ? "text-purple-600"
                                      : "text-gray-800"
                                  }`}
                                >
                                  {t.orderSuccess.unitPrice}: $
                                  {formatPrice(item.unitPrice)}
                                </span>
                              </div>
                              {hasAdditions && (
                                <p className="text-xs text-purple-500 mt-1">
                                  {t.orders.priceIncludesFlowers ||
                                    "Price includes added flowers"}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-pink-600">
                              ${formatPrice(item.lineTotal)}
                            </div>
                          </div>
                        </div>
                        {/* Show additions (flowers) if they exist */}
                        {hasAdditions && (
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
                              {t.orders.addedFlowers || "Added Flowers"}:
                            </p>
                            <div className="space-y-2">
                              {additions.map((addition: any, idx: number) => (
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
                                        // Try to get flower object from various sources
                                        let flower = addition.flower;
                                        if (!flower) {
                                          const flowerId =
                                            addition.flowerId || addition.id;
                                          if (flowerId) {
                                            flower = flowersMap.get(flowerId);
                                          }
                                        }

                                        if (flower) {
                                          // Ensure we have the flower object with nameEn/nameUk
                                          const flowerWithNames = flower as {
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

                                        return `Flower ${
                                          addition.flowerId?.slice(0, 8) ||
                                          addition.id?.slice(0, 8) ||
                                          idx
                                        }`;
                                      })()}
                                    </span>
                                    <span className="text-gray-500">
                                      × {addition.quantity}
                                    </span>
                                  </div>
                                  {(() => {
                                    // Try to get price from various sources
                                    let price =
                                      addition.flower?.price || addition.price;
                                    if (!price) {
                                      const flowerId =
                                        addition.flowerId || addition.id;
                                      if (flowerId) {
                                        const flower = flowersMap.get(flowerId);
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
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          )}

        {/* Delivery & Status Information */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <svg
              className="w-6 h-6 mr-2 text-pink-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                clipRule="evenodd"
              />
            </svg>
            {t.orderSuccess.deliveryInfo}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-800 mb-1">
                {t.orderSuccess.status}
              </p>
              <p className="font-semibold text-lg text-gray-800">
                {orderData.status === "CREATED" && t.orders.statusCreated}
                {orderData.status === "CONFIRMED" && t.orders.statusConfirmed}
                {orderData.status === "IN_PROGRESS" &&
                  t.orders.statusInProgress}
                {orderData.status === "READY" && t.orders.statusReady}
                {orderData.status === "DELIVERING" && t.orders.statusDelivering}
                {orderData.status === "COMPLETED" && t.orders.statusCompleted}
                {orderData.status === "CANCELED" && t.orders.statusCanceled}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-800 mb-1">
                {t.orderSuccess.deliveryType}
              </p>
              <p className="font-semibold text-lg text-gray-800">
                {orderData.deliveryType === "COURIER" && t.orders.courier}
                {orderData.deliveryType === "PICKUP" && t.orders.pickup}
              </p>
            </div>
            {orderData.deliveryAddress && (
              <div className="p-4 bg-gray-50 rounded-lg md:col-span-2">
                <p className="text-sm text-gray-800 mb-1">
                  {t.orderSuccess.deliveryAddress}
                </p>
                <p className="font-semibold text-lg text-gray-800">
                  {orderData.deliveryAddress}
                </p>
              </div>
            )}
            {orderData.comment && (
              <div className="p-4 bg-gray-50 rounded-lg md:col-span-2">
                <p className="text-sm text-gray-800 mb-1">
                  {t.orderSuccess.comment}
                </p>
                <p className="font-semibold text-lg text-gray-800">
                  {orderData.comment}
                </p>
              </div>
            )}
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-800 mb-1">
                {t.orderSuccess.createdDate}
              </p>
              <p className="font-semibold text-gray-800">
                {new Date(orderData.createdAt).toLocaleString("uk-UA")}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-800 mb-1">
                {t.orderSuccess.occasion}
              </p>
              <p className="font-semibold text-gray-800">
                {orderData.occasion === "WEDDING" &&
                  t.orderSuccess.occasionWedding}
                {orderData.occasion === "BIRTHDAY" &&
                  t.orderSuccess.occasionBirthday}
                {orderData.occasion === "VALENTINES" &&
                  t.orderSuccess.occasionValentines}
                {orderData.occasion === "FUNERAL" &&
                  t.orderSuccess.occasionFuneral}
                {orderData.occasion === "OTHER" && t.orderSuccess.occasionOther}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/orders"
            className="bg-pink-600 hover:bg-pink-700 text-white font-bold py-4 px-6 rounded-xl text-center transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            {t.orderSuccess.viewAllOrders}
          </Link>
          <Link
            href="/bouquets"
            className="bg-white border-2 border-pink-600 text-pink-600 hover:bg-pink-50 font-bold py-4 px-6 rounded-xl text-center transition"
          >
            {t.orderSuccess.continueShopping}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPageWithGuard() {
  return (
    <AuthGuard>
      <OrderSuccessPage />
    </AuthGuard>
  );
}
