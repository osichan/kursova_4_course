"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getBouquets, type Bouquet, type BouquetFilters } from "@/shared/api";
import { useLanguage, getName } from "@/shared/i18n";
import { LoadingSpinner, Alert, EmptyState } from "@/shared/components";
import { formatPrice } from "@/shared/utils";

export default function BouquetsPage() {
  const { t, language } = useLanguage();
  const [bouquets, setBouquets] = useState<Bouquet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters and search
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filters, setFilters] = useState<
    Omit<BouquetFilters, "includeInactive">
  >({
    occasion: undefined,
    isCustomizable: undefined,
    minPrice: undefined,
    maxPrice: undefined,
  });
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  useEffect(() => {
    const fetchBouquets = async () => {
      try {
        setLoading(true);
        setError(null);
        const filterParams: Omit<BouquetFilters, "includeInactive"> = {
          ...filters,
          search: searchQuery || undefined,
          isActive: true, // Only show active bouquets for users
        };
        const data = await getBouquets(false, filterParams);
        setBouquets(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load bouquets"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBouquets();
  }, [searchQuery, filters]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilters({
      occasion: undefined,
      isCustomizable: undefined,
      minPrice: undefined,
      maxPrice: undefined,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          {t.nav.bouquets}
        </h1>

        {/* Search and Filters Bar */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="flex gap-3 items-center">
            {/* Search Input */}
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  className="h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Пошук за назвою або описом..."
                className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 focus:border-pink-500 rounded-lg outline-none transition"
              />
            </div>

            {/* Filters Button */}
            <button
              onClick={() => setShowFiltersModal(true)}
              className="px-4 py-2.5 bg-pink-100 hover:bg-pink-200 text-pink-700 rounded-lg transition font-medium flex items-center gap-2 whitespace-nowrap"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                />
              </svg>
              Фільтри
              {(filters.occasion ||
                filters.isCustomizable !== undefined ||
                filters.minPrice ||
                filters.maxPrice) && (
                <span className="bg-pink-600 text-white text-xs rounded-full px-2 py-0.5">
                  {(filters.occasion ? 1 : 0) +
                    (filters.isCustomizable !== undefined ? 1 : 0) +
                    (filters.minPrice ? 1 : 0) +
                    (filters.maxPrice ? 1 : 0)}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Filters Modal */}
        {showFiltersModal && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Фільтри</h2>
                <button
                  onClick={() => setShowFiltersModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {/* Occasion Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Нагода
                  </label>
                  <select
                    value={filters.occasion || ""}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        occasion: e.target.value || undefined,
                      })
                    }
                    className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition"
                  >
                    <option value="">Всі</option>
                    <option value="WEDDING">Wedding</option>
                    <option value="BIRTHDAY">Birthday</option>
                    <option value="VALENTINES">Valentines</option>
                    <option value="FUNERAL">Funeral</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                {/* Customizable Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Кастомізація
                  </label>
                  <select
                    value={
                      filters.isCustomizable === undefined
                        ? ""
                        : filters.isCustomizable
                        ? "true"
                        : "false"
                    }
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        isCustomizable:
                          e.target.value === ""
                            ? undefined
                            : e.target.value === "true",
                      })
                    }
                    className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition"
                  >
                    <option value="">Всі</option>
                    <option value="true">Кастомізовані</option>
                    <option value="false">Не кастомізовані</option>
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Діапазон ціни
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <input
                        type="number"
                        value={filters.minPrice || ""}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            minPrice: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        placeholder="Мін."
                        min="0"
                        step="0.01"
                        className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        value={filters.maxPrice || ""}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            maxPrice: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        placeholder="Макс."
                        min="0"
                        step="0.01"
                        className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleResetFilters}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition"
                >
                  Скинути
                </button>
                <button
                  onClick={() => setShowFiltersModal(false)}
                  className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 rounded-xl transition"
                >
                  Застосувати
                </button>
              </div>
            </div>
          </div>
        )}

        {loading && <LoadingSpinner text={t.home.loading} />}

        {error && (
          <div className="max-w-2xl mx-auto">
            <Alert variant="error" title={t.common.error} message={error} />
          </div>
        )}

        {!loading && !error && (
          <div>
            {bouquets.length === 0 ? (
              <EmptyState
                icon={
                  <svg
                    className="w-32 h-32 mx-auto text-gray-300"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                  </svg>
                }
                title={t.home.noBouquets}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bouquets.map((bouquet) => (
                  <Link
                    key={bouquet.id}
                    href={`/bouquets/${bouquet.id}`}
                    className="group"
                  >
                    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden h-full transform hover:-translate-y-1">
                      {/* Bouquet Icon */}
                      <div className="bg-gradient-to-br from-pink-200 to-purple-200 h-48 flex items-center justify-center">
                        <svg
                          className="w-24 h-24 text-pink-400 group-hover:scale-110 transition-transform"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                        </svg>
                      </div>

                      {/* Content */}
                      <div className="p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-pink-600 transition-colors">
                          {getName(bouquet as any, language)}
                        </h2>

                        <div className="flex justify-between items-center mb-4">
                          <span className="text-gray-600">
                            {t.bouquet.basePrice}:
                          </span>
                          <span className="text-2xl font-bold text-pink-600">
                            ${formatPrice(bouquet.basePrice)}
                          </span>
                        </div>

                        {/* View Details Button */}
                        <div className="pt-4 border-t border-gray-200">
                          <span className="text-pink-600 font-semibold group-hover:text-pink-700 flex items-center">
                            {t.home.viewDetails}
                            <svg
                              className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
