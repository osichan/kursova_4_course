"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  getBouquet,
  getFlowers,
  type Bouquet,
  type Flower,
} from "@/shared/api";
import { addToCart, type BouquetModification } from "@/shared/cart";
import { useLanguage, getName } from "@/shared/i18n";
import { formatPrice } from "@/shared/utils";

export default function BouquetPage() {
  const params = useParams();
  const router = useRouter();
  const { t, language } = useLanguage();
  const id = params.id as string;
  const [bouquet, setBouquet] = useState<Bouquet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  // Modification state
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [availableFlowers, setAvailableFlowers] = useState<Flower[]>([]);
  const [loadingFlowers, setLoadingFlowers] = useState(false);
  const [modifications, setModifications] = useState<BouquetModification[]>([]);

  useEffect(() => {
    const fetchBouquet = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getBouquet(id);
        setBouquet(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : t.bouquet.error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchBouquet();
    }
  }, [id]);

  const loadAvailableFlowers = async () => {
    if (availableFlowers.length === 0) {
      setLoadingFlowers(true);
      try {
        const flowers = await getFlowers();
        setAvailableFlowers(flowers.filter((f) => f.available));
      } catch (err) {
        console.error("Failed to load flowers:", err);
      } finally {
        setLoadingFlowers(false);
      }
    }
  };

  const handleOpenModifyModal = () => {
    loadAvailableFlowers();
    setShowModifyModal(true);
  };

  const handleAddModification = (flowerId: string) => {
    setModifications((prev) => {
      const existing = prev.find((m) => m.flowerId === flowerId);
      if (existing) {
        return prev.map((m) =>
          m.flowerId === flowerId ? { ...m, quantity: m.quantity + 1 } : m
        );
      }
      return [...prev, { flowerId, quantity: 1 }];
    });
  };

  const handleRemoveModification = (flowerId: string) => {
    setModifications((prev) => {
      const existing = prev.find((m) => m.flowerId === flowerId);
      if (existing && existing.quantity > 1) {
        return prev.map((m) =>
          m.flowerId === flowerId ? { ...m, quantity: m.quantity - 1 } : m
        );
      }
      return prev.filter((m) => m.flowerId !== flowerId);
    });
  };

  const getModificationQuantity = (flowerId: string): number => {
    return modifications.find((m) => m.flowerId === flowerId)?.quantity || 0;
  };

  // Check if bouquet is customizable
  const isCustomizable = (bouquet as any)?.isCustomizable === true;

  const handleAddToCart = () => {
    if (bouquet) {
      // Only pass modifications if bouquet is customizable and modifications exist
      const modificationsToAdd =
        isCustomizable && modifications.length > 0 ? modifications : undefined;

      addToCart(bouquet.id, quantity, modificationsToAdd);
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  const handleGoToCart = () => {
    router.push("/cart");
  };

  // Frontend doesn't calculate final price - only show base price
  // Backend will calculate the final price including additions

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {loading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-pink-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.bouquet.loading}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg max-w-2xl mx-auto">
            <p className="font-semibold">{t.bouquet.error}</p>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && bouquet && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Image Section */}
            <div>
              <div className="bg-gradient-to-br from-pink-200 to-purple-200 rounded-2xl shadow-xl h-96 flex items-center justify-center mb-6">
                <svg
                  className="w-48 h-48 text-pink-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                </svg>
              </div>

              {/* Flowers in Bouquet */}
              {(bouquet as any).items &&
                Array.isArray((bouquet as any).items) &&
                (bouquet as any).items.length > 0 && (
                  <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-pink-100">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <svg
                        className="w-6 h-6 mr-2 text-pink-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                      </svg>
                      {t.bouquet.flowersInBouquet}
                    </h3>
                    <div className="space-y-2">
                      {((bouquet as any).items as any[]).map(
                        (item: any, index: number) => (
                          <div
                            key={item.id || index}
                            className="flex items-center justify-between p-4 bg-gradient-to-r from-pink-50 to-purple-50 hover:from-pink-100 hover:to-purple-100 rounded-xl transition-all border border-pink-200 hover:border-pink-300 hover:shadow-md"
                          >
                            <div className="flex items-center flex-1">
                              <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-purple-400 rounded-xl flex items-center justify-center mr-4 shadow-md">
                                <svg
                                  className="w-7 h-7 text-white"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                                </svg>
                              </div>
                              <div className="flex-1">
                                <p className="font-bold text-gray-800 text-lg">
                                  {getName(item.flower as any, language) ||
                                    t.flower.defaultFlowerName}
                                </p>
                                <div className="flex items-center gap-3 mt-1">
                                  <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded-lg">
                                    {t.flower.quantity}:{" "}
                                    <span className="font-semibold text-pink-600">
                                      {item.quantity} {t.flower.pcs}
                                    </span>
                                  </span>
                                  {item.flower?.price && (
                                    <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded-lg">
                                      {t.flower.price}:{" "}
                                      <span className="font-semibold text-purple-600">
                                        ${formatPrice(item.flower.price)}
                                      </span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <Link
                              href={`/flowers/${
                                item.flower?.id || item.flowerId
                              }`}
                              className="ml-3 p-2 bg-pink-600 hover:bg-pink-700 rounded-lg transition-all hover:scale-110 shadow-sm"
                            >
                              <svg
                                className="w-5 h-5 text-white"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </Link>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
            </div>

            {/* Details Section */}
            <div>
              <div className="bg-white rounded-2xl shadow-xl p-8">
                <h1 className="text-4xl font-bold text-gray-800 mb-4">
                  {getName(bouquet as any, language)}
                </h1>

                <div className="flex items-baseline mb-8">
                  <span className="text-5xl font-bold text-pink-600">
                    ${formatPrice(bouquet.basePrice)}
                  </span>
                  <span className="text-gray-500 ml-2">
                    {t.bouquet.basePrice}
                  </span>
                </div>

                {/* Quantity Selector */}
                <div className="mb-8">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    {t.bouquet.quantity}
                  </label>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity === 1}
                      className={`w-12 h-12 rounded-lg font-bold text-xl transition ${
                        quantity === 1
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-pink-100 hover:bg-pink-200 text-pink-600"
                      }`}
                    >
                      -
                    </button>
                    <span className="text-2xl font-bold text-gray-800 w-16 text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="bg-pink-100 hover:bg-pink-200 text-pink-600 w-12 h-12 rounded-lg font-bold text-xl transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Modifications Summary - only show if customizable */}
                {isCustomizable && modifications.length > 0 && (
                  <div className="bg-purple-50 rounded-xl p-4 mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-purple-700 font-semibold">
                        {t.bouquet.addedFlowers}:
                      </span>
                      <button
                        onClick={() => setModifications([])}
                        className="text-sm text-purple-600 hover:text-purple-800"
                      >
                        {t.common.clear}
                      </button>
                    </div>
                    <div className="space-y-1">
                      {modifications.map((mod) => {
                        const flower = availableFlowers.find(
                          (f) => f.id === mod.flowerId
                        );
                        return (
                          <div
                            key={mod.flowerId}
                            className="flex justify-between text-sm text-purple-700"
                          >
                            <span>
                              {getName(flower as any, language) ||
                                t.flower.defaultFlowerName}{" "}
                              x{mod.quantity}
                            </span>
                            <span className="text-purple-600">
                              +{mod.quantity} {t.flower.pcs}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-2 pt-2 border-t border-purple-200 text-sm text-purple-600">
                      {t.bouquet.finalPriceCalculated}
                    </div>
                  </div>
                )}

                {/* Base Price - Frontend only shows base price, backend calculates final */}
                <div className="bg-pink-50 rounded-xl p-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">
                      {t.bouquet.basePrice}:
                    </span>
                    <span className="text-3xl font-bold text-pink-600">
                      ${formatPrice(bouquet.basePrice * quantity)}
                    </span>
                  </div>
                  {isCustomizable && modifications.length > 0 && (
                    <p className="text-sm text-gray-600 mt-2">
                      {t.bouquet.additionalFlowersAdded}
                    </p>
                  )}
                </div>

                {/* Modify Bouquet Button - only show if customizable */}
                {isCustomizable && (
                  <button
                    onClick={handleOpenModifyModal}
                    className="w-full bg-purple-100 hover:bg-purple-200 text-purple-700 font-bold py-3 px-6 rounded-xl mb-4 transition flex items-center justify-center"
                  >
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                    </svg>
                    {t.bouquet.modifyBouquet}
                  </button>
                )}

                {/* Action Buttons */}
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
                        {t.bouquet.addedToCart}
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
                        {t.bouquet.addToCart}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={handleGoToCart}
                    className="w-full bg-white border-2 border-pink-600 text-pink-600 font-bold py-4 px-6 rounded-xl hover:bg-pink-50 transition"
                  >
                    {t.bouquet.goToCart}
                  </button>
                </div>

                {/* Features */}
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <svg
                        className="w-5 h-5 mr-2 text-pink-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                        <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                      </svg>
                      {t.bouquet.delivery}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <svg
                        className="w-5 h-5 mr-2 text-pink-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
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

        {/* Modify Bouquet Modal */}
        {showModifyModal && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {t.bouquet.addFlowersToBouquet}
                  </h2>
                  <button
                    onClick={() => setShowModifyModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[50vh]">
                {loadingFlowers ? (
                  <div className="text-center py-10">
                    <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-pink-600"></div>
                    <p className="mt-2 text-gray-600">{t.flower.loading}</p>
                  </div>
                ) : availableFlowers.length === 0 ? (
                  <div className="text-center py-10 text-gray-600">
                    {t.flower.noFlowers}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {availableFlowers.map((flower) => {
                      const qty = getModificationQuantity(flower.id);
                      return (
                        <div
                          key={flower.id}
                          className={`p-4 rounded-xl border-2 transition ${
                            qty > 0
                              ? "border-purple-400 bg-purple-50"
                              : "border-gray-200 hover:border-purple-300"
                          }`}
                        >
                          <div className="flex items-center mb-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-pink-200 to-purple-200 rounded-lg flex items-center justify-center mr-3">
                              <svg
                                className="w-6 h-6 text-pink-400"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                              </svg>
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-gray-800">
                                {getName(flower as any, language)}
                              </p>
                              <p className="text-pink-600 font-bold">
                                ${formatPrice(flower.price)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-center space-x-3">
                            <button
                              onClick={() =>
                                handleRemoveModification(flower.id)
                              }
                              disabled={qty === 0}
                              className={`w-10 h-10 rounded-lg font-bold text-lg transition ${
                                qty > 0
                                  ? "bg-purple-200 hover:bg-purple-300 text-purple-700"
                                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
                              }`}
                            >
                              -
                            </button>
                            <span className="text-xl font-bold text-gray-800 w-12 text-center">
                              {qty}
                            </span>
                            <button
                              onClick={() => handleAddModification(flower.id)}
                              className="w-10 h-10 bg-purple-200 hover:bg-purple-300 text-purple-700 rounded-lg font-bold text-lg transition"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-200 bg-gray-50">
                {modifications.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">
                      {t.bouquet.addedFlowersCount}:{" "}
                      {modifications.reduce((sum, m) => sum + m.quantity, 0)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t.bouquet.finalPriceCalculated}
                    </p>
                  </div>
                )}
                <button
                  onClick={() => setShowModifyModal(false)}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl transition"
                >
                  {t.common.done}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
