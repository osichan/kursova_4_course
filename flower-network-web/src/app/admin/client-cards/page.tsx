"use client";

import { useEffect, useState } from "react";
import {
  getAllClientCards,
  updateClientCard,
  addBonusToCard,
  useBonusFromCard,
  type ClientCard,
  type UpdateClientCardData,
} from "@/shared/api";
import { useLanguage } from "@/shared/i18n";

type CardType = "BRONZE" | "SILVER" | "GOLD";

interface CardDetails extends ClientCard {
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
}

function AdminClientCardsPage() {
  const { t } = useLanguage();
  const [cards, setCards] = useState<CardDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingCard, setEditingCard] = useState<CardDetails | null>(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    type: "BRONZE" as CardType,
    discountPercent: 0,
    freeDelivery: false,
  });

  const [bonusToAdd, setBonusToAdd] = useState(0);
  const [bonusMode, setBonusMode] = useState<"add" | "subtract">("add");

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllClientCards();
      setCards(data as CardDetails[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load client cards"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (card: CardDetails) => {
    setEditingCard(card);
    setFormData({
      type: (card.type as CardType) || "BRONZE",
      discountPercent: card.discountPercent || 0,
      freeDelivery: card.freeDelivery || false,
    });
    setBonusToAdd(0);
    setBonusMode("add");
  };

  const handleSave = async () => {
    if (!editingCard) return;

    try {
      setSaving(true);
      setError(null);

      // Update card settings
      const updateData: UpdateClientCardData = {
        type: formData.type,
        discountPercent: formData.discountPercent,
        freeDelivery: formData.freeDelivery,
      };
      await updateClientCard(editingCard.id, updateData);

      // Add or subtract bonus if specified
      if (bonusToAdd > 0) {
        if (bonusMode === "add") {
          await addBonusToCard(editingCard.id, { amount: bonusToAdd });
        } else {
          await useBonusFromCard(editingCard.id, { amount: bonusToAdd });
        }
      }

      await fetchCards();
      setEditingCard(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update card");
    } finally {
      setSaving(false);
    }
  };

  const getCardTypeStyles = (type?: string) => {
    switch (type) {
      case "GOLD":
        return {
          bg: "bg-gradient-to-br from-yellow-400 to-amber-500",
          badge: "bg-yellow-100 text-yellow-800",
          icon: "text-yellow-600",
        };
      case "SILVER":
        return {
          bg: "bg-gradient-to-br from-gray-300 to-gray-400",
          badge: "bg-gray-200 text-gray-800",
          icon: "text-gray-600",
        };
      default:
        return {
          bg: "bg-gradient-to-br from-orange-400 to-amber-600",
          badge: "bg-orange-100 text-orange-800",
          icon: "text-orange-600",
        };
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">
            {t.admin.clientCards}
          </h1>
          <p className="text-gray-600 mt-1">{t.admin.manageClientCards}</p>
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
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-yellow-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.admin.loading}</p>
          </div>
        )}

        {/* Cards Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map((card) => {
              const styles = getCardTypeStyles(card.type);
              return (
                <div
                  key={card.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition"
                >
                  {/* Card Header */}
                  <div className={`${styles.bg} p-6 text-white`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="bg-white/20 p-2 rounded-xl">
                          <svg
                            className="w-8 h-8"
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
                        </div>
                        <div>
                          <h3 className="text-xl font-bold">{card.type}</h3>
                          <p className="text-white/80 text-sm">
                            ID: {card.id.slice(-8)}
                          </p>
                        </div>
                      </div>
                    </div>
                    {card.user && (
                      <div className="mt-4 pt-4 border-t border-white/20">
                        <p className="font-semibold">{card.user.fullName}</p>
                        <p className="text-white/80 text-sm">
                          {card.user.email}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Card Details */}
                  <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-4 rounded-xl">
                        <div className="flex items-center space-x-2 mb-1">
                          <svg
                            className={`w-5 h-5 ${styles.icon}`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          <span className="text-sm text-gray-500">
                            {t.admin.bonusBalance}
                          </span>
                        </div>
                        <p className="text-2xl font-bold text-gray-800">
                          {card.bonusBalance}
                        </p>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-xl">
                        <div className="flex items-center space-x-2 mb-1">
                          <svg
                            className="w-5 h-5 text-green-600"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="text-sm text-gray-500">
                            {t.admin.discountPercent}
                          </span>
                        </div>
                        <p className="text-2xl font-bold text-green-600">
                          {card.discountPercent}%
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center space-x-2">
                        <svg
                          className="w-5 h-5 text-blue-600"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                          <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                        </svg>
                        <span className="text-gray-600">
                          {t.admin.freeDelivery}
                        </span>
                      </div>
                      {card.freeDelivery ? (
                        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                          ✓ {t.checkout.yes}
                        </span>
                      ) : (
                        <span className="bg-gray-200 text-gray-600 px-3 py-1 rounded-full text-sm font-semibold">
                          ✗ {t.checkout.no}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleEdit(card)}
                      className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition"
                    >
                      {t.common.edit}
                    </button>
                  </div>
                </div>
              );
            })}

            {cards.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-2xl">
                {t.admin.noClientCards}
              </div>
            )}
          </div>
        )}

        {/* Edit Modal */}
        {editingCard && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                {t.admin.editClientCard}
              </h2>
              {editingCard.user && (
                <p className="text-gray-600 mb-6">
                  {editingCard.user.fullName} ({editingCard.user.email})
                </p>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.cardType}
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        type: e.target.value as CardType,
                      })
                    }
                    className="w-full border-2 border-gray-200 focus:border-yellow-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900"
                  >
                    <option value="BRONZE">🥉 BRONZE</option>
                    <option value="SILVER">🥈 SILVER</option>
                    <option value="GOLD">🥇 GOLD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.currentBalance}
                  </label>
                  <div className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 bg-gray-50 text-gray-600 font-semibold">
                    {editingCard?.bonusBalance || 0} {t.admin.bonuses}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">
                    {bonusMode === "add" ? t.admin.addBonuses : "Відняти бонуси"}
                  </label>

                  {/* Mode Toggle */}
                  <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => {
                        setBonusMode("add");
                        setBonusToAdd(0);
                      }}
                      className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all ${
                        bonusMode === "add"
                          ? "bg-green-500 text-white shadow-md"
                          : "bg-transparent text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                        </svg>
                        <span>Додати</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBonusMode("subtract");
                        setBonusToAdd(0);
                      }}
                      className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all ${
                        bonusMode === "subtract"
                          ? "bg-red-500 text-white shadow-md"
                          : "bg-transparent text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                        </svg>
                        <span>Відняти</span>
                      </div>
                    </button>
                  </div>

                  {/* Quick Amount Buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    {[10, 50, 100, 500].map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => setBonusToAdd(amount)}
                        className={`py-2 px-3 rounded-lg font-semibold transition-all transform hover:scale-105 ${
                          bonusToAdd === amount
                            ? bonusMode === "add"
                              ? "bg-green-500 text-white shadow-md"
                              : "bg-red-500 text-white shadow-md"
                            : bonusMode === "add"
                            ? "bg-green-50 text-green-700 border-2 border-green-200 hover:bg-green-100"
                            : "bg-red-50 text-red-700 border-2 border-red-200 hover:bg-red-100"
                        }`}
                      >
                        {bonusMode === "add" ? "+" : "-"}
                        {amount}
                      </button>
                    ))}
                  </div>

                  {/* Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>0</span>
                      <span className={`font-bold ${bonusMode === "add" ? "text-green-600" : "text-red-600"}`}>
                        {bonusMode === "add" ? "+" : "-"}
                        {bonusToAdd}
                      </span>
                      <span>1000</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      step="10"
                      value={bonusToAdd}
                      onChange={(e) => setBonusToAdd(Number(e.target.value))}
                      className={`w-full h-2 rounded-lg appearance-none cursor-pointer ${
                        bonusMode === "add"
                          ? "bg-green-200 slider-green"
                          : "bg-red-200 slider-red"
                      }`}
                      style={{
                        background: bonusMode === "add"
                          ? `linear-gradient(to right, #10b981 0%, #10b981 ${(bonusToAdd / 1000) * 100}%, #bbf7d0 ${(bonusToAdd / 1000) * 100}%, #bbf7d0 100%)`
                          : `linear-gradient(to right, #ef4444 0%, #ef4444 ${(bonusToAdd / 1000) * 100}%, #fecaca ${(bonusToAdd / 1000) * 100}%, #fecaca 100%)`
                      }}
                    />
                  </div>

                  {/* Manual Input */}
                  <div>
                    <input
                      type="number"
                      value={bonusToAdd}
                      onChange={(e) => setBonusToAdd(Number(e.target.value))}
                      min="0"
                      max={bonusMode === "subtract" ? editingCard?.bonusBalance || 0 : undefined}
                      placeholder="0"
                      className={`w-full border-2 focus:ring-2 rounded-lg px-4 py-3 outline-none transition bg-white text-gray-900 font-semibold text-center text-lg ${
                        bonusMode === "add"
                          ? "border-green-300 focus:border-green-500 focus:ring-green-200"
                          : "border-red-300 focus:border-red-500 focus:ring-red-200"
                      }`}
                    />
                    <p className="text-xs text-gray-500 mt-1 text-center">
                      {bonusMode === "add"
                        ? t.admin.addBonusesHint
                        : `Максимум для віднімання: ${editingCard?.bonusBalance || 0}`
                      }
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.discountPercent} (%)
                  </label>
                  <input
                    type="number"
                    value={formData.discountPercent}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discountPercent: Number(e.target.value),
                      })
                    }
                    min="0"
                    max="100"
                    className="w-full border-2 border-gray-200 focus:border-yellow-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <span className="font-medium text-gray-700">
                    {t.admin.freeDelivery}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        freeDelivery: !formData.freeDelivery,
                      })
                    }
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                      formData.freeDelivery ? "bg-green-500" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                        formData.freeDelivery
                          ? "translate-x-6"
                          : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingCard(null)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className={`flex-1 font-bold py-3 rounded-xl transition disabled:opacity-50 transform hover:scale-105 ${
                    bonusToAdd > 0
                      ? bonusMode === "add"
                        ? "bg-green-500 hover:bg-green-600 text-white shadow-lg"
                        : "bg-red-500 hover:bg-red-600 text-white shadow-lg"
                      : "bg-yellow-500 hover:bg-yellow-600 text-white"
                  }`}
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

export default function AdminClientCardsPageWithGuards() {
  return <AdminClientCardsPage />;
}
