"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getBouquets, type Bouquet } from "@/shared/api";
import { useLanguage, getName } from "@/shared/i18n";
import { LoadingSpinner, Alert } from "@/shared/components";
import { formatPrice } from "@/shared/utils";

export default function Home() {
  const { t, language } = useLanguage();
  const [bouquets, setBouquets] = useState<Bouquet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBouquets = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getBouquets();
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
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-5xl font-bold mb-4">{t.home.title}</h1>
          <p className="text-xl mb-8">{t.home.subtitle}</p>
          <div className="flex justify-center gap-4">
            <Link
              href="/bouquets"
              className="bg-white text-pink-600 px-8 py-3 rounded-full font-semibold hover:bg-pink-50 transition"
            >
              {t.home.viewBouquets}
            </Link>
            <Link
              href="/cart"
              className="bg-pink-700 text-white px-8 py-3 rounded-full font-semibold hover:bg-pink-800 transition"
            >
              {t.home.goToCart}
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Bouquets */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold text-gray-800 mb-3">
            {t.home.popularBouquets}
          </h2>
          <p className="text-gray-600">{t.home.selectOccasion}</p>
        </div>

        {loading && <LoadingSpinner text={t.home.loading} size="md" />}

        {error && (
          <div className="max-w-2xl mx-auto">
            <Alert variant="error" title={t.common.error} message={error} />
          </div>
        )}

        {!loading && !error && (
          <div>
            {bouquets.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">{t.home.noBouquets}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {bouquets.map((bouquet) => (
                  <Link
                    key={bouquet.id}
                    href={`/bouquets/${bouquet.id}`}
                    className="group"
                  >
                    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden">
                      {/* Image placeholder */}
                      <div className="h-48 bg-gradient-to-br from-pink-200 to-purple-200 flex items-center justify-center">
                        <svg
                          className="w-24 h-24 text-pink-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                        </svg>
                      </div>

                      {/* Content */}
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-pink-600 transition">
                          {getName(bouquet as any, language)}
                        </h3>
                        <div className="flex items-center justify-between">
                          <span className="text-3xl font-bold text-pink-600">
                            ${formatPrice(bouquet.basePrice)}
                          </span>
                          <span className="text-white bg-pink-600 px-4 py-2 rounded-full text-sm font-semibold group-hover:bg-pink-700 transition">
                            {t.home.viewDetails} →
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

      {/* Features Section */}
      <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-pink-600"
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
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {t.home.feature1Title}
              </h3>
              <p className="text-gray-600">{t.home.feature1Desc}</p>
            </div>

            <div className="text-center">
              <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-pink-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                  <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {t.home.feature2Title}
              </h3>
              <p className="text-gray-600">{t.home.feature2Desc}</p>
            </div>

            <div className="text-center">
              <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-pink-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {t.home.feature3Title}
              </h3>
              <p className="text-gray-600">{t.home.feature3Desc}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
