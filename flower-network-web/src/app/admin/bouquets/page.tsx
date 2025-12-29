"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getBouquets,
  getBouquet,
  createBouquet,
  updateBouquet,
  deleteBouquet,
  addFlowerToBouquet,
  removeFlowerFromBouquet,
  getFlowers,
  type Bouquet,
  type CreateBouquetData,
  type UpdateBouquetData,
  type AddFlowerToBouquetData,
  type Flower,
  type BouquetFilters,
} from "@/shared/api";
import { useLanguage, getName, getDescription } from "@/shared/i18n";
import { formatPrice } from "@/shared/utils";

type Occasion = "WEDDING" | "BIRTHDAY" | "VALENTINES" | "FUNERAL" | "OTHER";

interface BouquetItem {
  id: string;
  bouquetId: string;
  flowerId: string;
  quantity: number;
  flower?: {
    id: string;
    name: string;
    price: number;
  };
}

interface BouquetDetails extends Bouquet {
  description?: string;
  imageUrl?: string;
  isCustomizable?: boolean;
  occasion?: Occasion;
  isActive?: boolean;
  createdAt?: string;
  items?: BouquetItem[];
}

function AdminBouquetsPage() {
  const { t, language } = useLanguage();
  const [bouquets, setBouquets] = useState<BouquetDetails[]>([]);
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingBouquet, setEditingBouquet] = useState<BouquetDetails | null>(
    null
  );
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // For adding flowers to bouquet
  const [selectedFlowerId, setSelectedFlowerId] = useState<string>("");
  const [flowerQuantity, setFlowerQuantity] = useState<number>(1);

  // Filters and search
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filters, setFilters] = useState<
    Omit<BouquetFilters, "includeInactive">
  >({
    occasion: undefined,
    isActive: undefined,
    isCustomizable: undefined,
    minPrice: undefined,
    maxPrice: undefined,
  });
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  const emptyForm = {
    nameEn: "",
    nameUk: "",
    descriptionEn: "",
    descriptionUk: "",
    imageUrl: "",
    basePrice: 0,
    isCustomizable: true,
    occasion: "OTHER" as Occasion,
    isActive: true,
  };

  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    fetchBouquets();
    fetchFlowers();
  }, [searchQuery, filters]);

  const fetchBouquets = async () => {
    try {
      setLoading(true);
      setError(null);
      const filterParams: Omit<BouquetFilters, "includeInactive"> = {
        ...filters,
        search: searchQuery || undefined,
      };
      const data = await getBouquets(false, filterParams);
      setBouquets(data as BouquetDetails[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bouquets");
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilters({
      occasion: undefined,
      isActive: undefined,
      isCustomizable: undefined,
      minPrice: undefined,
      maxPrice: undefined,
    });
  };

  const fetchFlowers = async () => {
    try {
      const data = await getFlowers(false);
      setFlowers(data as Flower[]);
    } catch (err) {
      console.error("Failed to load flowers", err);
    }
  };

  const handleCreate = () => {
    setIsCreating(true);
    setEditingBouquet(null);
    setFormData(emptyForm);
  };

  const handleEdit = async (bouquet: BouquetDetails) => {
    setIsCreating(false);
    const bouquetAny = bouquet as any;
    setFormData({
      nameEn: bouquetAny.nameEn || "",
      nameUk: bouquetAny.nameUk || "",
      descriptionEn: bouquetAny.descriptionEn || "",
      descriptionUk: bouquetAny.descriptionUk || "",
      imageUrl: bouquet.imageUrl || "",
      basePrice: bouquet.basePrice || 0,
      isCustomizable: bouquet.isCustomizable ?? true,
      occasion: bouquet.occasion || "OTHER",
      isActive: bouquet.isActive ?? true,
    });

    // Load full bouquet with items
    try {
      const fullBouquet = await getBouquet(bouquet.id);
      setEditingBouquet(fullBouquet as BouquetDetails);
    } catch (err) {
      console.error("Failed to load bouquet details", err);
      setEditingBouquet(bouquet);
    }
  };

  const handleSave = async () => {
    // Validation
    if (!formData.nameEn.trim() && !formData.nameUk.trim()) {
      setError(t.admin.nameEnRequired + " / " + t.admin.nameUkRequired);
      return;
    }

    if (!formData.nameEn.trim()) {
      setError(t.admin.nameEnRequired);
      return;
    }

    if (!formData.nameUk.trim()) {
      setError(t.admin.nameUkRequired);
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccessMessage(null);

      const bouquetPayload = {
        nameEn: formData.nameEn.trim(),
        nameUk: formData.nameUk.trim(),
        basePrice: formData.basePrice,
        descriptionEn: formData.descriptionEn.trim() || undefined,
        descriptionUk: formData.descriptionUk.trim() || undefined,
        imageUrl: formData.imageUrl.trim() || undefined,
        isCustomizable: formData.isCustomizable,
        occasion: formData.occasion,
        isActive: formData.isActive,
        ...(isCreating ? { items: [] } : {}),
      };

      if (isCreating) {
        await createBouquet(bouquetPayload as any);
        setSuccessMessage(t.admin.bouquetCreated);
      } else if (editingBouquet) {
        await updateBouquet(editingBouquet.id, bouquetPayload as any);
        setSuccessMessage(t.admin.bouquetUpdated);
      }

      await fetchBouquets();

      // Close modal after a short delay to show success message
      setTimeout(() => {
        setEditingBouquet(null);
        setIsCreating(false);
        setSuccessMessage(null);
      }, 1000);
    } catch (err: any) {
      // Handle validation errors from API
      if (err?.response?.data?.message) {
        const messages = Array.isArray(err.response.data.message)
          ? err.response.data.message
          : [err.response.data.message];
        setError(t.admin.validationError + ": " + messages.join(", "));
      } else {
        setError(err instanceof Error ? err.message : "Failed to save bouquet");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setSaving(true);
      setError(null);
      setSuccessMessage(null);
      await deleteBouquet(id);
      setSuccessMessage(t.admin.bouquetDeleted);
      await fetchBouquets();
      setDeleteConfirm(null);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete bouquet");
    } finally {
      setSaving(false);
    }
  };

  const handleAddFlower = async () => {
    if (!editingBouquet || !selectedFlowerId || flowerQuantity <= 0) return;

    try {
      setSaving(true);
      setError(null);
      const data: AddFlowerToBouquetData = {
        flowerId: selectedFlowerId,
        quantity: flowerQuantity,
      };
      const updated = await addFlowerToBouquet(editingBouquet.id, data);
      setEditingBouquet(updated as BouquetDetails);
      await fetchBouquets();
      setSelectedFlowerId("");
      setFlowerQuantity(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add flower");
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFlower = async (itemId: string) => {
    if (!editingBouquet) return;

    try {
      setSaving(true);
      setError(null);
      const updated = await removeFlowerFromBouquet(editingBouquet.id, itemId);
      setEditingBouquet(updated as BouquetDetails);
      await fetchBouquets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove flower");
    } finally {
      setSaving(false);
    }
  };

  const getOccasionBadge = (occasion?: string) => {
    const colors: Record<string, string> = {
      WEDDING: "bg-pink-100 text-pink-800",
      BIRTHDAY: "bg-blue-100 text-blue-800",
      VALENTINES: "bg-red-100 text-red-800",
      FUNERAL: "bg-gray-200 text-gray-800",
      OTHER: "bg-purple-100 text-purple-800",
    };
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-semibold ${
          colors[occasion || "OTHER"]
        }`}
      >
        {occasion || "OTHER"}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">
              {t.admin.bouquets}
            </h1>
            <p className="text-gray-600 mt-1">{t.admin.manageBouquets}</p>
          </div>
          <button
            onClick={handleCreate}
            className="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2 rounded-lg transition font-semibold"
          >
            + {t.admin.addBouquet}
          </button>
        </div>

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
                filters.isActive !== undefined ||
                filters.isCustomizable !== undefined ||
                filters.minPrice ||
                filters.maxPrice) && (
                <span className="bg-pink-600 text-white text-xs rounded-full px-2 py-0.5">
                  {(filters.occasion ? 1 : 0) +
                    (filters.isActive !== undefined ? 1 : 0) +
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

                {/* Active Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Статус
                  </label>
                  <select
                    value={
                      filters.isActive === undefined
                        ? ""
                        : filters.isActive
                        ? "true"
                        : "false"
                    }
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        isActive:
                          e.target.value === ""
                            ? undefined
                            : e.target.value === "true",
                      })
                    }
                    className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition"
                  >
                    <option value="">Всі</option>
                    <option value="true">Активні</option>
                    <option value="false">Неактивні</option>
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

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6">
            <p className="font-semibold">{t.common.error}</p>
            <p>{error}</p>
          </div>
        )}

        {/* Success */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-xl mb-6">
            <p className="font-semibold">{successMessage}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-pink-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.admin.loading}</p>
          </div>
        )}

        {/* Bouquets Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bouquets.map((bouquet) => (
              <div
                key={bouquet.id}
                className={`bg-white rounded-2xl shadow-lg overflow-hidden transition hover:shadow-xl ${
                  !bouquet.isActive ? "opacity-60" : ""
                }`}
              >
                {/* Image */}
                <div className="bg-gradient-to-br from-pink-200 to-purple-200 h-40 flex items-center justify-center relative">
                  <svg
                    className="w-20 h-20 text-pink-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                  </svg>
                  {!bouquet.isActive && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                      {t.admin.inactive}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-800">
                      {getName(bouquet as any, language)}
                    </h3>
                    {getOccasionBadge(bouquet.occasion)}
                  </div>

                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {getDescription(bouquet as any, language) ||
                      t.admin.noDescription}
                  </p>

                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold text-pink-600">
                      ${formatPrice(bouquet.basePrice)}
                    </span>
                    {bouquet.isCustomizable && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                        {t.admin.customizable}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/bouquets/${bouquet.id}`}
                      className="flex-1 text-center bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg transition text-sm font-medium"
                    >
                      {t.admin.view}
                    </Link>
                    <button
                      onClick={() => handleEdit(bouquet)}
                      className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 py-2 rounded-lg transition text-sm font-medium"
                    >
                      {t.common.edit}
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(bouquet.id)}
                      className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-2 rounded-lg transition"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {bouquets.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500">
                {t.admin.noBouquets}
              </div>
            )}
          </div>
        )}

        {/* Edit/Create Modal */}
        {(editingBouquet || isCreating) && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {isCreating ? t.admin.addBouquet : t.admin.editBouquet}
              </h2>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t.admin.name} (EN) *
                    </label>
                    <input
                      type="text"
                      value={formData.nameEn}
                      onChange={(e) =>
                        setFormData({ ...formData, nameEn: e.target.value })
                      }
                      className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t.admin.name} (UK) *
                    </label>
                    <input
                      type="text"
                      value={formData.nameUk}
                      onChange={(e) =>
                        setFormData({ ...formData, nameUk: e.target.value })
                      }
                      className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t.admin.description} (EN)
                    </label>
                    <textarea
                      value={formData.descriptionEn}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          descriptionEn: e.target.value,
                        })
                      }
                      rows={3}
                      className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t.admin.description} (UK)
                    </label>
                    <textarea
                      value={formData.descriptionUk}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          descriptionUk: e.target.value,
                        })
                      }
                      rows={3}
                      className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.basePrice} *
                  </label>
                  <input
                    type="number"
                    value={formData.basePrice}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        basePrice: parseFloat(e.target.value) || 0,
                      })
                    }
                    min="0"
                    step="0.01"
                    className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.occasion}
                  </label>
                  <select
                    value={formData.occasion}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        occasion: e.target.value as Occasion,
                      })
                    }
                    className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                  >
                    <option value="WEDDING">Wedding</option>
                    <option value="BIRTHDAY">Birthday</option>
                    <option value="VALENTINES">Valentines</option>
                    <option value="FUNERAL">Funeral</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.imageUrl}
                  </label>
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, imageUrl: e.target.value })
                    }
                    className="w-full border-2 border-gray-200 focus:border-pink-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isCustomizable}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isCustomizable: e.target.checked,
                        })
                      }
                      className="w-5 h-5 text-pink-600 rounded"
                    />
                    <span className="ml-2 text-gray-700">
                      {t.admin.customizable}
                    </span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData({ ...formData, isActive: e.target.checked })
                      }
                      className="w-5 h-5 text-pink-600 rounded"
                    />
                    <span className="ml-2 text-gray-700">{t.admin.active}</span>
                  </label>
                </div>

                {/* Flowers Section - only show when editing */}
                {editingBouquet && (
                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                      <svg
                        className="w-5 h-5 mr-2 text-pink-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                      </svg>
                      Квіти в букеті
                    </h3>

                    {/* Current Flowers List */}
                    {editingBouquet.items && editingBouquet.items.length > 0 ? (
                      <div className="space-y-2 mb-4">
                        {editingBouquet.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-3 bg-pink-50 rounded-lg"
                          >
                            <div className="flex-1">
                              <p className="font-semibold text-gray-800">
                                {getName(item.flower as any, language) ||
                                  t.flower.defaultFlowerName}
                              </p>
                              <p className="text-sm text-gray-600">
                                {t.flower.quantity}: {item.quantity}{" "}
                                {t.flower.pcs} | {t.flower.price}: $
                                {formatPrice(item.flower?.price || 0)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveFlower(item.id)}
                              disabled={saving}
                              className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-2 rounded-lg transition disabled:opacity-50"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm mb-4 italic">
                        Букет ще не містить квітів
                      </p>
                    )}

                    {/* Add Flower Form */}
                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                      <p className="font-medium text-gray-700 text-sm">
                        Додати квітку
                      </p>
                      <div className="flex gap-2">
                        <select
                          value={selectedFlowerId}
                          onChange={(e) => setSelectedFlowerId(e.target.value)}
                          className="flex-1 border-2 border-gray-200 focus:border-pink-500 rounded-lg px-3 py-2 outline-none transition bg-white text-gray-900"
                        >
                          <option value="">Виберіть квітку</option>
                          {flowers.map((flower) => (
                            <option key={flower.id} value={flower.id}>
                              {getName(flower as any, language)} ($
                              {formatPrice(flower.price)})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          value={flowerQuantity}
                          onChange={(e) =>
                            setFlowerQuantity(Number(e.target.value))
                          }
                          placeholder="К-ть"
                          className="w-20 border-2 border-gray-200 focus:border-pink-500 rounded-lg px-3 py-2 outline-none transition bg-white text-gray-900"
                        />
                        <button
                          type="button"
                          onClick={handleAddFlower}
                          disabled={!selectedFlowerId || saving}
                          className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50 font-semibold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setEditingBouquet(null);
                    setIsCreating(false);
                  }}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition"
                >
                  {t.common.cancel}
                </button>
                <button
                  onClick={handleSave}
                  disabled={
                    saving || !formData.nameEn.trim() || !formData.nameUk.trim()
                  }
                  className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50"
                >
                  {saving ? t.admin.saving : t.common.save}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                {t.admin.confirmDelete}
              </h2>
              <p className="text-gray-600 mb-6">
                {t.admin.deleteBouquetWarning}
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition"
                >
                  {t.common.cancel}
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  disabled={saving}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50"
                >
                  {saving ? t.admin.deleting : t.common.delete}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminBouquetsPageWithGuards() {
  return <AdminBouquetsPage />;
}
