"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getCart,
  updateCartItemQuantity,
  removeCartItem,
  getCartItemKey,
  type BouquetCartItem,
  type FlowerCartItem,
} from "@/shared/cart";
import {
  getBouquet,
  getFlower,
  getMyCard,
  type Bouquet,
  type Flower,
  type ClientCard,
} from "@/shared/api";
import { useLanguage, getName } from "@/shared/i18n";
import { formatPrice } from "@/shared/utils";

interface BouquetCartItemWithDetails extends BouquetCartItem {
  bouquet?: Bouquet;
  modificationFlowers?: { flower: Flower; quantity: number }[];
  loading?: boolean;
  error?: string;
  itemKey: string;
}

interface FlowerCartItemWithDetails extends FlowerCartItem {
  flower?: Flower;
  loading?: boolean;
  error?: string;
  itemKey: string;
}

type CartItemWithDetails =
  | BouquetCartItemWithDetails
  | FlowerCartItemWithDetails;

export default function CartPage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [cartItems, setCartItems] = useState<CartItemWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientCard, setClientCard] = useState<ClientCard | null>(null);

  useEffect(() => {
    loadCart();
    loadClientCard();
  }, []);

  const loadClientCard = async () => {
    try {
      const card = await getMyCard();
      setClientCard(card);
    } catch (error) {
      console.error("Failed to load client card:", error);
      setClientCard(null);
    }
  };

  const loadCart = async () => {
    setLoading(true);
    const cart = getCart();
    const itemsWithDetails: CartItemWithDetails[] = cart.items.map((item) => ({
      ...item,
      loading: true,
      itemKey: getCartItemKey(item),
    }));
    setCartItems(itemsWithDetails);

    for (let i = 0; i < cart.items.length; i++) {
      const item = cart.items[i];
      const itemKey = getCartItemKey(item);

      try {
        if (item.type === "bouquet") {
          const bouquet = await getBouquet(item.bouquetId);

          // Load modification flowers if any
          const modificationFlowers: { flower: Flower; quantity: number }[] =
            [];
          if (item.modifications && item.modifications.length > 0) {
            for (const mod of item.modifications) {
              try {
                const flower = await getFlower(mod.flowerId);
                modificationFlowers.push({ flower, quantity: mod.quantity });
              } catch (e) {
                console.error("Failed to load modification flower:", e);
              }
            }
          }

          setCartItems((prev) =>
            prev.map((prevItem) =>
              prevItem.itemKey === itemKey
                ? { ...prevItem, bouquet, modificationFlowers, loading: false }
                : prevItem
            )
          );
        } else if (item.type === "flower") {
          const flower = await getFlower(item.flowerId);
          setCartItems((prev) =>
            prev.map((prevItem) =>
              prevItem.itemKey === itemKey
                ? { ...prevItem, flower, loading: false }
                : prevItem
            )
          );
        }
      } catch (error) {
        setCartItems((prev) =>
          prev.map((prevItem) =>
            prevItem.itemKey === itemKey
              ? {
                  ...prevItem,
                  error:
                    error instanceof Error ? error.message : "Failed to load",
                  loading: false,
                }
              : prevItem
          )
        );
      }
    }
    setLoading(false);
  };

  const handleUpdateQuantity = (itemKey: string, quantity: number) => {
    updateCartItemQuantity(itemKey, quantity);
    loadCart();
  };

  const handleRemove = (itemKey: string) => {
    removeCartItem(itemKey);
    loadCart();
  };

  const calculateItemPrice = (item: CartItemWithDetails): number => {
    if (item.type === "bouquet") {
      const bouquetItem = item as BouquetCartItemWithDetails;
      let price = bouquetItem.bouquet?.basePrice || 0;
      if (bouquetItem.modificationFlowers) {
        price += bouquetItem.modificationFlowers.reduce(
          (sum, mod) => sum + mod.flower.price * mod.quantity,
          0
        );
      }
      return price * item.quantity;
    } else {
      const flowerItem = item as FlowerCartItemWithDetails;
      return (flowerItem.flower?.price || 0) * item.quantity;
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce(
      (total, item) => total + calculateItemPrice(item),
      0
    );
  };

  const calculateDiscount = () => {
    if (!clientCard || !clientCard.discountPercent) return 0;
    const subtotal = calculateSubtotal();
    return Math.floor((subtotal * clientCard.discountPercent) / 100);
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount();
  };

  const handleCheckout = () => {
    router.push("/checkout");
  };

  if (loading && cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-pink-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.cart.loading}</p>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center py-20">
            <svg
              className="w-32 h-32 mx-auto text-gray-300 mb-6"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
            </svg>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              {t.cart.empty}
            </h2>
            <Link
              href="/bouquets"
              className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-8 rounded-full transition"
            >
              {t.cart.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          {t.cart.title}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.itemKey}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition"
              >
                {item.loading && (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
                    <p className="ml-4 text-gray-600">{t.common.loading}</p>
                  </div>
                )}

                {item.error && (
                  <p className="text-red-600">
                    {t.common.error}: {item.error}
                  </p>
                )}

                {/* Bouquet Item */}
                {item.type === "bouquet" &&
                  (item as BouquetCartItemWithDetails).bouquet && (
                    <div className="flex gap-6">
                      {/* Image */}
                      <div className="w-24 h-24 bg-gradient-to-br from-pink-200 to-purple-200 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg
                          className="w-12 h-12 text-pink-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                        </svg>
                      </div>

                      {/* Details */}
                      <div className="flex-1">
                        <Link
                          href={`/bouquets/${
                            (item as BouquetCartItemWithDetails).bouquet!.id
                          }`}
                          className="text-xl font-bold text-gray-800 hover:text-pink-600 transition"
                        >
                          {getName(
                            (item as BouquetCartItemWithDetails).bouquet as any,
                            language
                          )}
                        </Link>
                        <p className="text-gray-600 mt-1">
                          {t.cart.basePrice}:{" "}
                          <span className="font-semibold">
                            $
                            {formatPrice(
                              (item as BouquetCartItemWithDetails).bouquet!
                                .basePrice
                            )}
                          </span>
                        </p>

                        {/* Show modifications if any */}
                        {(item as BouquetCartItemWithDetails)
                          .modificationFlowers &&
                          (item as BouquetCartItemWithDetails)
                            .modificationFlowers!.length > 0 && (
                            <div className="mt-2 p-2 bg-purple-50 rounded-lg">
                              <p className="text-sm font-semibold text-purple-700 mb-1">
                                {t.cart.addedFlowers}:
                              </p>
                              {(
                                item as BouquetCartItemWithDetails
                              ).modificationFlowers!.map((mod) => (
                                <p
                                  key={mod.flower.id}
                                  className="text-sm text-purple-600"
                                >
                                  + {getName(mod.flower as any, language)} x
                                  {mod.quantity} ($
                                  {formatPrice(mod.flower.price * mod.quantity)}
                                  )
                                </p>
                              ))}
                            </div>
                          )}

                        <p className="text-gray-800 font-bold mt-2">
                          {t.cart.subtotal}: $
                          {formatPrice(calculateItemPrice(item))}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex flex-col items-end justify-between">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.itemKey,
                                item.quantity - 1
                              )
                            }
                            className="bg-pink-100 hover:bg-pink-200 text-pink-600 w-8 h-8 rounded-lg font-bold transition"
                          >
                            -
                          </button>
                          <span className="text-lg font-bold text-gray-800 w-12 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.itemKey,
                                item.quantity + 1
                              )
                            }
                            className="bg-pink-100 hover:bg-pink-200 text-pink-600 w-8 h-8 rounded-lg font-bold transition"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => handleRemove(item.itemKey)}
                          className="text-red-600 hover:text-red-700 font-medium text-sm transition"
                        >
                          {t.cart.remove}
                        </button>
                      </div>
                    </div>
                  )}

                {/* Flower Item */}
                {item.type === "flower" &&
                  (item as FlowerCartItemWithDetails).flower && (
                    <div className="flex gap-6">
                      {/* Image */}
                      <div className="w-24 h-24 bg-gradient-to-br from-green-200 to-teal-200 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg
                          className="w-12 h-12 text-green-500"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                        </svg>
                      </div>

                      {/* Details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/flowers/${
                              (item as FlowerCartItemWithDetails).flower!.id
                            }`}
                            className="text-xl font-bold text-gray-800 hover:text-green-600 transition"
                          >
                            {getName(
                              (item as FlowerCartItemWithDetails).flower as any,
                              language
                            )}
                          </Link>
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                            {t.cart.flower}
                          </span>
                        </div>
                        <p className="text-gray-600 mt-1">
                          {t.cart.price}:{" "}
                          <span className="font-semibold">
                            $
                            {formatPrice(
                              (item as FlowerCartItemWithDetails).flower!.price
                            )}
                          </span>
                        </p>
                        <p className="text-gray-800 font-bold mt-2">
                          {t.cart.subtotal}: $
                          {formatPrice(calculateItemPrice(item))}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex flex-col items-end justify-between">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.itemKey,
                                item.quantity - 1
                              )
                            }
                            className="bg-green-100 hover:bg-green-200 text-green-600 w-8 h-8 rounded-lg font-bold transition"
                          >
                            -
                          </button>
                          <span className="text-lg font-bold text-gray-800 w-12 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(
                                item.itemKey,
                                item.quantity + 1
                              )
                            }
                            className="bg-green-100 hover:bg-green-200 text-green-600 w-8 h-8 rounded-lg font-bold transition"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => handleRemove(item.itemKey)}
                          className="text-red-600 hover:text-red-700 font-medium text-sm transition"
                        >
                          {t.cart.remove}
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-xl p-6 sticky top-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {t.cart.orderSummary}
              </h2>

              <div className="border-t border-gray-200 pt-4 mb-6 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-800">{t.cart.subtotal}</span>
                  <span className="text-lg font-semibold text-gray-800">
                    ${formatPrice(calculateSubtotal())}
                  </span>
                </div>

                {calculateDiscount() > 0 &&
                  clientCard?.discountPercent &&
                  clientCard.discountPercent > 0 && (
                    <div className="flex justify-between items-center text-green-600">
                      <span className="flex items-center gap-1">
                        <svg
                          className="w-5 h-5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Знижка ({clientCard.discountPercent}%):
                      </span>
                      <span className="text-lg font-semibold">
                        -${formatPrice(calculateDiscount())}
                      </span>
                    </div>
                  )}

                <div className="border-t border-gray-200 pt-3 mt-3">
                  <div className="flex justify-between items-center text-2xl font-bold text-pink-600">
                    <span>{t.cart.total}</span>
                    <span>${formatPrice(calculateTotal())}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-4 rounded-xl transition shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {t.cart.checkout}
              </button>

              <Link
                href="/bouquets"
                className="block text-center text-pink-600 hover:text-pink-700 font-medium mt-4 transition"
              >
                {t.cart.continueShopping}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
