"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getDeliveryOptions,
  getPackagingOptions,
  getMyCard,
  createOrder,
  type DeliveryOption,
  type PackagingOption,
  type ClientCard,
  type CreateOrderData,
} from "@/shared/api";
import {
  getCart,
  clearCart,
  type BouquetCartItem,
  type FlowerCartItem,
} from "@/shared/cart";
import { AuthGuard } from "@/shared/guards";
import { useLanguage, getName } from "@/shared/i18n";
import { formatPrice } from "@/shared/utils";

function CheckoutPage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [deliveryOptions, setDeliveryOptions] = useState<DeliveryOption[]>([]);
  const [packagingOptions, setPackagingOptions] = useState<PackagingOption[]>(
    []
  );
  const [clientCard, setClientCard] = useState<ClientCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [selectedDeliveryId, setSelectedDeliveryId] = useState("");
  const [selectedPackagingId, setSelectedPackagingId] = useState("");
  const [address, setAddress] = useState("");
  const [bonusToUse, setBonusToUse] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [deliveryOpts, packagingOpts, card] = await Promise.all([
        getDeliveryOptions(),
        getPackagingOptions(),
        getMyCard().catch(() => null),
      ]);

      setDeliveryOptions(deliveryOpts);
      setPackagingOptions(packagingOpts);
      setClientCard(card);

      if (deliveryOpts.length > 0) {
        setSelectedDeliveryId(deliveryOpts[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load checkout data"
      );
    } finally {
      setLoading(false);
    }
  };

  const getSelectedDelivery = () => {
    return deliveryOptions.find((opt) => opt.id === selectedDeliveryId);
  };

  const isAddressRequired = () => {
    const delivery = getSelectedDelivery();
    return delivery?.deliveryType === "COURIER" || delivery?.type === "COURIER";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isAddressRequired() && !address.trim()) {
      setError(t.checkout.addressRequired);
      return;
    }

    const cart = getCart();
    if (cart.items.length === 0) {
      setError(t.cart.empty);
      return;
    }

    // Transform cart items to match backend DTO (bouquets with bouquetId or flowers with flowerId)
    const orderItems = cart.items
      .map((item) => {
        if (item.type === "bouquet") {
          const bouquetItem = item as BouquetCartItem;
          const orderItem: {
            bouquetId: string;
            quantity: number;
            additions?: Array<{ flowerId: string; quantity: number }>;
          } = {
            bouquetId: bouquetItem.bouquetId,
            quantity: item.quantity,
          };

          // Add additions if modifications exist and are valid
          if (
            bouquetItem.modifications &&
            Array.isArray(bouquetItem.modifications) &&
            bouquetItem.modifications.length > 0
          ) {
            const validAdditions = bouquetItem.modifications
              .filter((mod) => mod.flowerId && mod.quantity > 0)
              .map((mod) => ({
                flowerId: mod.flowerId,
                quantity: mod.quantity,
              }));

            // Only include additions if we have valid ones
            if (validAdditions.length > 0) {
              orderItem.additions = validAdditions;
            }
          }

          return orderItem;
        } else if (item.type === "flower") {
          // Handle individual flower items
          const flowerItem = item as FlowerCartItem;
          return {
            flowerId: flowerItem.flowerId,
            quantity: item.quantity,
          };
        }
        return null;
      })
      .filter((item) => item !== null) as Array<{
      bouquetId?: string;
      flowerId?: string;
      quantity: number;
      additions?: Array<{ flowerId: string; quantity: number }>;
    }>;

    const orderData: CreateOrderData = {
      items: orderItems,
      deliveryOptionId: selectedDeliveryId,
    };

    if (selectedPackagingId) {
      orderData.packagingOptionId = selectedPackagingId;
    }

    if (address.trim()) {
      orderData.deliveryAddress = address.trim();
    }

    if (bonusToUse > 0) {
      orderData.bonusToUse = bonusToUse;
    }

    if (comment.trim()) {
      orderData.comment = comment.trim();
    }

    try {
      setSubmitting(true);
      setError(null);
      const order = await createOrder(orderData);
      clearCart();
      router.push(`/order-success/${order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-pink-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.checkout.loading}</p>
          </div>
        </div>
      </div>
    );
  }

  const cart = getCart();
  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <div className="container mx-auto px-4 py-8 max-w-4xl text-center py-20">
          <h1 className="text-3xl font-bold mb-4">{t.checkout.title}</h1>
          <p className="text-gray-600 mb-6">{t.checkout.emptyCart}</p>
          <button
            onClick={() => router.push("/bouquets")}
            className="bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-8 rounded-full transition"
          >
            {t.cart.continueShopping}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          {t.checkout.title}
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-400 text-red-700 px-6 py-4 rounded-xl mb-6">
            <p className="font-semibold">{t.common.error}</p>
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Delivery Options */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
              <svg
                className="w-6 h-6 mr-2 text-pink-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
              </svg>
              {t.checkout.deliveryOption}
            </h2>
            <div className="space-y-3">
              {deliveryOptions.map((option) => (
                <label
                  key={option.id}
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                    selectedDeliveryId === option.id
                      ? "border-pink-600 bg-pink-50"
                      : "border-gray-200 hover:border-pink-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={option.id}
                    checked={selectedDeliveryId === option.id}
                    onChange={(e) => setSelectedDeliveryId(e.target.value)}
                    className="w-5 h-5 text-pink-600"
                  />
                  <div className="ml-3 flex-1">
                    <div className="font-semibold text-gray-800">
                      {getName(option, language)}
                    </div>
                    <div className="text-sm text-gray-800">
                      {option.deliveryType}
                    </div>
                  </div>
                  <div className="font-bold text-pink-600">
                    ${formatPrice(option.price)}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Address */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {t.checkout.deliveryAddress}
              {isAddressRequired() && (
                <span className="text-red-500 ml-1">*</span>
              )}
            </h2>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.checkout.enterAddress}
              required={isAddressRequired()}
              className="w-full border-2 border-gray-200 focus:border-pink-600 p-4 rounded-lg outline-none transition text-black"
            />
            {!isAddressRequired() && (
              <p className="text-sm text-gray-500 mt-2">
                {t.checkout.optional}
              </p>
            )}
          </div>

          {/* Packaging */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {t.checkout.packagingOption} ({t.checkout.optional})
            </h2>
            <div className="space-y-3">
              <label
                className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                  selectedPackagingId === ""
                    ? "border-pink-600 bg-pink-50"
                    : "border-gray-200 hover:border-pink-300"
                }`}
              >
                <input
                  type="radio"
                  name="packaging"
                  value=""
                  checked={selectedPackagingId === ""}
                  onChange={() => setSelectedPackagingId("")}
                  className="w-5 h-5 text-pink-600"
                />
                <span className="ml-3 text-gray-800">
                  {t.checkout.noPackaging}
                </span>
              </label>
              {packagingOptions.map((option) => (
                <label
                  key={option.id}
                  className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                    selectedPackagingId === option.id
                      ? "border-pink-600 bg-pink-50"
                      : "border-gray-200 hover:border-pink-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="packaging"
                    value={option.id}
                    checked={selectedPackagingId === option.id}
                    onChange={(e) => setSelectedPackagingId(e.target.value)}
                    className="w-5 h-5 text-pink-600"
                  />
                  <div className="ml-3 flex-1 font-semibold text-gray-800">
                    {getName(option, language)}
                  </div>
                  <div className="font-bold text-pink-600">
                    ${formatPrice(option.price)}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Bonus Points */}
          {clientCard && clientCard.bonusBalance > 0 && (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-400 rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <svg
                  className="w-6 h-6 mr-2 text-yellow-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                {t.checkout.useBonusPoints}
              </h2>
              <p className="mb-2 text-gray-700">
                {t.checkout.availableBalance}:{" "}
                <span className="font-bold text-yellow-700">
                  {clientCard.bonusBalance}
                </span>
              </p>
              <p className="text-sm text-gray-600 mb-4">
                {t.checkout.discount}: {clientCard.discountPercent}% |{" "}
                {t.checkout.freeDelivery}:{" "}
                {clientCard.freeDelivery ? t.checkout.yes : t.checkout.no}
              </p>
              <input
                type="number"
                min="0"
                max={clientCard.bonusBalance}
                value={bonusToUse}
                onChange={(e) => setBonusToUse(Number(e.target.value))}
                placeholder={t.checkout.enterBonus}
                className="w-full border-2 border-yellow-400 focus:border-yellow-600 p-4 rounded-lg outline-none transition text-black"
              />
            </div>
          )}

          {/* Comment */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {t.checkout.comment} ({t.checkout.optional})
            </h2>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.checkout.commentPlaceholder}
              rows={4}
              className="w-full border-2 border-gray-200 focus:border-pink-600 p-4 rounded-lg outline-none transition text-black"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-bold py-5 px-6 rounded-xl text-lg shadow-xl hover:shadow-2xl transition transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {submitting ? t.checkout.placingOrder : t.checkout.placeOrder}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPageWithGuard() {
  return (
    <AuthGuard>
      <CheckoutPage />
    </AuthGuard>
  );
}
