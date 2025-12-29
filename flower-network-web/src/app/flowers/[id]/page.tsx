"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getFlower, type Flower } from "@/shared/api";
import { addFlowerToCart } from "@/shared/cart";
import { useLanguage, getName } from "@/shared/i18n";
import { LoadingSpinner, Alert, QuantitySelector } from "@/shared/components";
import { formatPrice } from "@/shared/utils";

export default function FlowerPage() {
  const params = useParams();
  const router = useRouter();
  const { t, language } = useLanguage();
  const id = params.id as string;
  const [flower, setFlower] = useState<Flower | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchFlower = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getFlower(id);
        setFlower(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load flower");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchFlower();
    }
  }, [id]);

  const handleAddToCart = () => {
    if (flower && flower.available) {
      addFlowerToCart(flower.id, quantity);
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  const handleGoToCart = () => {
    router.push("/cart");
  };

  const maxQuantity = flower ? Math.min(flower.quantity, 99) : 1;

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {loading && <LoadingSpinner text={t.flower.loading} />}

        {error && (
          <div className="max-w-2xl mx-auto">
            <Alert variant="error" title={t.flower.error} message={error} />
          </div>
        )}

        {!loading && !error && flower && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Image Section */}
            <div>
              <div className="bg-gradient-to-br from-pink-200 to-purple-200 rounded-2xl shadow-xl h-96 flex items-center justify-center">
                <svg
                  className="w-48 h-48 text-pink-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                </svg>
              </div>
            </div>

            {/* Details Section */}
            <div>
              <div className="bg-white rounded-2xl shadow-xl p-8">
                <h1 className="text-4xl font-bold text-gray-800 mb-4">
                  {getName(flower as any, language)}
                </h1>

                <div className="flex items-baseline mb-6">
                  <span className="text-5xl font-bold text-pink-600">
                    ${formatPrice(flower.price)}
                  </span>
                  <span className="text-gray-500 ml-2">{t.flower.perStem}</span>
                </div>

                {/* Availability */}
                <div className="mb-6">
                  {flower.available ? (
                    <div className="flex items-center text-green-600">
                      <svg
                        className="w-8 h-8 mr-2"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="text-xl font-bold">
                        {t.flower.inStock}
                      </span>
                      <span className="ml-2 text-gray-600">
                        ({flower.quantity} {t.flower.available})
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center text-red-600">
                      <svg
                        className="w-8 h-8 mr-2"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="text-xl font-bold">
                        {t.flower.outOfStock}
                      </span>
                    </div>
                  )}
                </div>

                {/* Quantity Selector */}
                {flower.available && (
                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      {t.flower.selectQuantity}
                    </label>
                    <QuantitySelector
                      value={quantity}
                      onChange={setQuantity}
                      min={1}
                      max={maxQuantity}
                    />
                  </div>
                )}

                {/* Total Price */}
                {flower.available && (
                  <div className="bg-pink-50 rounded-xl p-4 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-medium">
                        {t.flower.total}:
                      </span>
                      <span className="text-3xl font-bold text-pink-600">
                        ${formatPrice(flower.price * quantity)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                {flower.available ? (
                  <div className="space-y-4">
                    <button
                      onClick={handleAddToCart}
                      className={`w-full font-bold py-4 px-6 rounded-xl transition-all transform ${
                        addedToCart
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-pink-600 hover:bg-pink-700"
                      } text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5`}
                    >
                      {addedToCart ? (
                        <span className="flex items-center justify-center">
                          <svg
                            className="w-5 h-5 mr-2"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {t.flower.addedToCart}
                        </span>
                      ) : (
                        <span className="flex items-center justify-center">
                          <svg
                            className="w-5 h-5 mr-2"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                          </svg>
                          {t.flower.addToCart}
                        </span>
                      )}
                    </button>

                    <button
                      onClick={handleGoToCart}
                      className="w-full bg-white border-2 border-pink-600 text-pink-600 font-bold py-4 px-6 rounded-xl hover:bg-pink-50 transition"
                    >
                      {t.flower.goToCart}
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/flowers"
                    className="w-full bg-gray-400 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center cursor-not-allowed"
                  >
                    {t.flower.outOfStock}
                  </Link>
                )}

                {/* Back to Flowers */}
                <Link
                  href="/flowers"
                  className="mt-4 w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-6 rounded-xl transition flex items-center justify-center"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {t.flower.backToFlowers}
                </Link>

                {/* Features */}
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <svg
                        className="w-5 h-5 mr-2 text-pink-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                      </svg>
                      {t.flower.freshFlowers}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <svg
                        className="w-5 h-5 mr-2 text-pink-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {t.bouquet.bonuses}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
