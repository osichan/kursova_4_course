"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getFlowers,
  createFlower,
  updateFlower,
  deleteFlower,
  type Flower,
  type CreateFlowerData,
  type UpdateFlowerData,
  type FlowerFilters,
} from "@/shared/api";
import { useLanguage, getName } from "@/shared/i18n";
import { formatPrice } from "@/shared/utils";

function AdminFlowersPage() {
  const { t, language } = useLanguage();
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingFlower, setEditingFlower] = useState<Flower | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const emptyForm = {
    nameEn: "",
    nameUk: "",
    price: 0,
    quantity: 0,
    available: true,
  };

  const [formData, setFormData] = useState(emptyForm);

  // Filters and search
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filters, setFilters] = useState<
    Omit<FlowerFilters, "includeInactive">
  >({
    isActive: undefined,
    available: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    minQuantity: undefined,
    maxQuantity: undefined,
  });
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  useEffect(() => {
    fetchFlowers();
  }, [searchQuery, filters]);

  const fetchFlowers = async () => {
    try {
      setLoading(true);
      setError(null);
      const filterParams: Omit<FlowerFilters, "includeInactive"> = {
        ...filters,
        search: searchQuery || undefined,
      };
      const data = await getFlowers(false, filterParams);
      setFlowers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load flowers");
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilters({
      isActive: undefined,
      available: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      minQuantity: undefined,
      maxQuantity: undefined,
    });
  };

  const handleCreate = () => {
    setIsCreating(true);
    setEditingFlower(null);
    setFormData(emptyForm);
  };

  const handleEdit = (flower: Flower) => {
    setEditingFlower(flower);
    setIsCreating(false);
    const flowerAny = flower as any;
    setFormData({
      nameEn: flowerAny.nameEn || "",
      nameUk: flowerAny.nameUk || "",
      price: flower.price || 0,
      quantity: flower.quantity || 0,
      available: flower.available ?? true,
    });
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

      if (isCreating) {
        const createData: CreateFlowerData = {
          nameEn: formData.nameEn.trim(),
          nameUk: formData.nameUk.trim(),
          price: formData.price,
          quantity: formData.quantity,
          available: formData.available,
        };
        await createFlower(createData);
      } else if (editingFlower) {
        const updateData: UpdateFlowerData = {
          nameEn: formData.nameEn.trim(),
          nameUk: formData.nameUk.trim(),
          price: formData.price,
          quantity: formData.quantity,
          available: formData.available,
        };
        await updateFlower(editingFlower.id, updateData);
      }

      await fetchFlowers();
      setEditingFlower(null);
      setIsCreating(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save flower");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setSaving(true);
      setError(null);
      await deleteFlower(id);
      await fetchFlowers();
      setDeleteConfirm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete flower");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">
              {t.admin.flowers}
            </h1>
            <p className="text-gray-600 mt-1">{t.admin.manageFlowers}</p>
          </div>
          <button
            onClick={handleCreate}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition font-semibold"
          >
            + {t.admin.addFlower}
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
                placeholder="Пошук за назвою..."
                className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 focus:border-green-500 rounded-lg outline-none transition"
              />
            </div>

            {/* Filters Button */}
            <button
              onClick={() => setShowFiltersModal(true)}
              className="px-4 py-2.5 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition font-medium flex items-center gap-2 whitespace-nowrap"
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
              {(filters.isActive !== undefined ||
                filters.available !== undefined ||
                filters.minPrice ||
                filters.maxPrice ||
                filters.minQuantity ||
                filters.maxQuantity) && (
                <span className="bg-green-600 text-white text-xs rounded-full px-2 py-0.5">
                  {(filters.isActive !== undefined ? 1 : 0) +
                    (filters.available !== undefined ? 1 : 0) +
                    (filters.minPrice ? 1 : 0) +
                    (filters.maxPrice ? 1 : 0) +
                    (filters.minQuantity ? 1 : 0) +
                    (filters.maxQuantity ? 1 : 0)}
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
                    className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition"
                  >
                    <option value="">Всі</option>
                    <option value="true">Активні</option>
                    <option value="false">Неактивні</option>
                  </select>
                </div>

                {/* Available Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Доступність
                  </label>
                  <select
                    value={
                      filters.available === undefined
                        ? ""
                        : filters.available
                        ? "true"
                        : "false"
                    }
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        available:
                          e.target.value === ""
                            ? undefined
                            : e.target.value === "true",
                      })
                    }
                    className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition"
                  >
                    <option value="">Всі</option>
                    <option value="true">Доступні</option>
                    <option value="false">Недоступні</option>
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
                        className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition"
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
                        className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Quantity Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Діапазон кількості
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <input
                        type="number"
                        value={filters.minQuantity || ""}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            minQuantity: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        placeholder="Мін."
                        min="0"
                        className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        value={filters.maxQuantity || ""}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            maxQuantity: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        placeholder="Макс."
                        min="0"
                        className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition"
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
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition"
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

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-green-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.admin.loading}</p>
          </div>
        )}

        {/* Flowers Table */}
        {!loading && !error && (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.flower}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.price}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.quantity}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.status}
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">
                      {t.admin.actions}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {flowers.map((flower) => (
                    <tr key={flower.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-br from-green-200 to-teal-200 rounded-lg flex items-center justify-center">
                            <svg
                              className="w-6 h-6 text-green-500"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                            </svg>
                          </div>
                          <div className="ml-3">
                            <Link
                              href={`/flowers/${flower.id}`}
                              className="font-semibold text-gray-800 hover:text-green-600 transition"
                            >
                              {getName(flower as any, language)}
                            </Link>
                            <p className="text-xs text-gray-500">
                              ID: {flower.id.slice(-8)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xl font-bold text-green-600">
                          ${formatPrice(flower.price)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`font-semibold ${
                            flower.quantity <= 10
                              ? "text-red-600"
                              : "text-gray-800"
                          }`}
                        >
                          {flower.quantity}
                        </span>
                        {flower.quantity <= 10 && (
                          <span className="ml-2 text-xs text-red-600">
                            ({t.admin.lowStock})
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {flower.available ? (
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-semibold rounded-full">
                            {t.admin.available}
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-semibold rounded-full">
                            {t.admin.unavailable}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleEdit(flower)}
                          className="text-blue-600 hover:text-blue-800 font-medium mr-3"
                        >
                          {t.common.edit}
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(flower.id)}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          {t.common.delete}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {flowers.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                {t.admin.noFlowers}
              </div>
            )}
          </div>
        )}

        {/* Edit/Create Modal */}
        {(editingFlower || isCreating) && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {isCreating ? t.admin.addFlower : t.admin.editFlower}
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
                      className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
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
                      className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.price} *
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: parseFloat(e.target.value) || 0,
                      })
                    }
                    min="0"
                    step="0.01"
                    className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.quantity} *
                  </label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quantity: parseInt(e.target.value) || 0,
                      })
                    }
                    min="0"
                    className="w-full border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                  />
                </div>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.available}
                    onChange={(e) =>
                      setFormData({ ...formData, available: e.target.checked })
                    }
                    className="w-5 h-5 text-green-600 rounded"
                  />
                  <span className="ml-2 text-gray-700">
                    {t.admin.available}
                  </span>
                </label>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setEditingFlower(null);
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
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50"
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
                {t.admin.deleteFlowerWarning}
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

export default function AdminFlowersPageWithGuards() {
  return <AdminFlowersPage />;
}
