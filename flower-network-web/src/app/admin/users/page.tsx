"use client";

import { useEffect, useState } from "react";
import {
  getAllUsers,
  updateUser,
  deleteUser,
  updateClientCard,
  addBonusToCard,
  useBonusFromCard,
  type User,
  type UpdateUserData,
  type UpdateClientCardData,
  type UserFilters,
} from "@/shared/api";
import { useLanguage } from "@/shared/i18n";

interface UserDetails extends User {
  role?: string;
  createdAt?: string;
  card?: {
    id: string;
    type: string;
    bonusBalance: number;
    discountPercent: number;
    freeDelivery: boolean;
  };
}

function AdminUsersPage() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<UserDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserDetails | null>(null);
  const [editingCard, setEditingCard] = useState<UserDetails | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  type CardType = "BRONZE" | "SILVER" | "GOLD";

  // Form state
  const [formData, setFormData] = useState({
    email: "",
    fullName: "",
    phone: "",
    role: "CLIENT",
  });

  // Card form state
  const [cardFormData, setCardFormData] = useState({
    type: "BRONZE" as CardType,
    discountPercent: 0,
    freeDelivery: false,
  });
  const [bonusToAdd, setBonusToAdd] = useState(0);
  const [bonusMode, setBonusMode] = useState<"add" | "subtract">("add");

  // Filters and search
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filters, setFilters] = useState<UserFilters>({
    role: undefined,
  });
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [searchQuery, filters]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const filterParams: UserFilters = {
        ...filters,
        search: searchQuery || undefined,
      };
      const data = await getAllUsers(filterParams);
      setUsers(data as UserDetails[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilters({
      role: undefined,
    });
  };

  const handleEdit = (user: UserDetails) => {
    setEditingUser(user);
    setFormData({
      email: user.email || "",
      fullName: user.fullName || "",
      phone: (user.phone as string) || "",
      role: (user.role as string) || "CLIENT",
    });
  };

  const handleEditCard = (user: UserDetails) => {
    setEditingCard(user);
    if (user.card) {
      setCardFormData({
        type: (user.card.type as CardType) || "BRONZE",
        discountPercent: user.card.discountPercent || 0,
        freeDelivery: user.card.freeDelivery || false,
      });
      setBonusToAdd(0);
      setBonusMode("add");
    }
  };

  const handleSave = async () => {
    if (!editingUser) return;

    try {
      setSaving(true);
      setError(null);
      const updateData: UpdateUserData = {};

      if (formData.email !== editingUser.email)
        updateData.email = formData.email;
      if (formData.fullName !== editingUser.fullName)
        updateData.fullName = formData.fullName;
      if (formData.phone !== (editingUser.phone || ""))
        updateData.phone = formData.phone || undefined;
      if (formData.role !== editingUser.role)
        updateData.role = formData.role as "CLIENT" | "ADMIN";

      await updateUser(editingUser.id, updateData);
      await fetchUsers();
      setEditingUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCard = async () => {
    if (!editingCard || !editingCard.card) return;

    try {
      setSaving(true);
      setError(null);

      // Update client card
      const cardUpdateData: UpdateClientCardData = {
        type: cardFormData.type,
        discountPercent: cardFormData.discountPercent,
        freeDelivery: cardFormData.freeDelivery,
      };
      await updateClientCard(editingCard.card.id, cardUpdateData);

      // Add or subtract bonus if specified
      if (bonusToAdd > 0) {
        if (bonusMode === "add") {
          await addBonusToCard(editingCard.card.id, { amount: bonusToAdd });
        } else {
          await useBonusFromCard(editingCard.card.id, { amount: bonusToAdd });
        }
      }

      await fetchUsers();
      setEditingCard(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update card");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setSaving(true);
      setError(null);
      await deleteUser(id);
      await fetchUsers();
      setDeleteConfirm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user");
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString();
  };

  const getRoleBadge = (role?: string) => {
    if (role === "ADMIN") {
      return (
        <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded-full">
          ADMIN
        </span>
      );
    }
    return (
      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
        CLIENT
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">{t.admin.users}</h1>
          <p className="text-gray-600 mt-1">{t.admin.manageUsers}</p>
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
                placeholder="Пошук за email, ім'ям або телефоном..."
                className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 focus:border-purple-500 rounded-lg outline-none transition"
              />
            </div>

            {/* Filters Button */}
            <button
              onClick={() => setShowFiltersModal(true)}
              className="px-4 py-2.5 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg transition font-medium flex items-center gap-2 whitespace-nowrap"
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
              {filters.role && (
                <span className="bg-purple-600 text-white text-xs rounded-full px-2 py-0.5">
                  1
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Filters Modal */}
        {showFiltersModal && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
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
                {/* Role Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Роль
                  </label>
                  <select
                    value={filters.role || ""}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        role: (e.target.value || undefined) as
                          | "CLIENT"
                          | "ADMIN"
                          | undefined,
                      })
                    }
                    className="w-full border-2 border-gray-200 focus:border-purple-500 rounded-lg px-4 py-2 outline-none transition"
                  >
                    <option value="">Всі ролі</option>
                    <option value="CLIENT">CLIENT</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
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
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl transition"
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
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.admin.loading}</p>
          </div>
        )}

        {/* Users Table */}
        {!loading && !error && (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.user}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.email}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.phone}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.role}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.clientCard}
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      {t.admin.createdAt}
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">
                      {t.admin.actions}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold">
                            {user.fullName?.charAt(0).toUpperCase() || "U"}
                          </div>
                          <div className="ml-3">
                            <p className="font-semibold text-gray-800">
                              {user.fullName}
                            </p>
                            <p className="text-xs text-gray-500">
                              ID: {user.id.slice(-8)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{user.email}</td>
                      <td className="px-6 py-4 text-gray-600">
                        {user.phone || "-"}
                      </td>
                      <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                      <td className="px-6 py-4">
                        {user.card ? (
                          <div className="text-sm">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                user.card.type === "GOLD"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : user.card.type === "SILVER"
                                  ? "bg-gray-200 text-gray-800"
                                  : "bg-orange-100 text-orange-800"
                              }`}
                            >
                              {user.card.type}
                            </span>
                            <p className="text-xs text-gray-500 mt-1">
                              {user.card.bonusBalance} {t.admin.bonuses}
                            </p>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleEdit(user)}
                          className="text-blue-600 hover:text-blue-800 font-medium mr-3"
                        >
                          {t.common.edit}
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(user.id)}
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

            {users.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                {t.admin.noUsers}
              </div>
            )}
          </div>
        )}

        {/* Edit Modal */}
        {editingUser && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 my-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {t.admin.editUser}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.fullName}
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    className="w-full border-2 border-gray-200 focus:border-purple-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.email}
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full border-2 border-gray-200 focus:border-purple-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.phone}
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full border-2 border-gray-200 focus:border-purple-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.role}
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    className="w-full border-2 border-gray-200 focus:border-purple-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900 placeholder-gray-400"
                  >
                    <option value="CLIENT">CLIENT</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>

                {/* Client Card Button */}
                {editingUser?.card && (
                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingUser(null);
                        handleEditCard(editingUser);
                      }}
                      className="w-full bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
                    >
                      <svg
                        className="w-5 h-5"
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
                      <span>Редагувати карту клієнта</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50 transform hover:scale-105"
                >
                  {saving ? t.admin.saving : t.common.save}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Card Modal */}
        {editingCard && editingCard.card && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 my-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <svg
                  className="w-5 h-5 mr-2 text-yellow-600"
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
                {t.admin.clientCard}
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.cardType}
                  </label>
                  <select
                    value={cardFormData.type}
                    onChange={(e) =>
                      setCardFormData({
                        ...cardFormData,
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

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.currentBalance}
                  </label>
                  <div className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 bg-gray-50 text-gray-600 font-semibold">
                    {editingCard?.card?.bonusBalance || 0} {t.admin.bonuses}
                  </div>
                </div>

                <div className="col-span-2 space-y-3">
                  <label className="block text-sm font-medium text-gray-700">
                    {bonusMode === "add"
                      ? t.admin.addBonuses
                      : "Відняти бонуси"}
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
                        <svg
                          className="w-5 h-5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z"
                            clipRule="evenodd"
                          />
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
                      <span
                        className={`font-bold ${
                          bonusMode === "add"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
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
                      className={`w-full h-2 rounded-lg appearance-none cursor-pointer`}
                      style={{
                        background:
                          bonusMode === "add"
                            ? `linear-gradient(to right, #10b981 0%, #10b981 ${
                                (bonusToAdd / 1000) * 100
                              }%, #bbf7d0 ${
                                (bonusToAdd / 1000) * 100
                              }%, #bbf7d0 100%)`
                            : `linear-gradient(to right, #ef4444 0%, #ef4444 ${
                                (bonusToAdd / 1000) * 100
                              }%, #fecaca ${
                                (bonusToAdd / 1000) * 100
                              }%, #fecaca 100%)`,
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
                      max={
                        bonusMode === "subtract"
                          ? editingCard?.card?.bonusBalance || 0
                          : undefined
                      }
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
                        : `Максимум для віднімання: ${
                            editingCard?.card?.bonusBalance || 0
                          }`}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t.admin.discountPercent} (%)
                  </label>
                  <input
                    type="number"
                    value={cardFormData.discountPercent}
                    onChange={(e) =>
                      setCardFormData({
                        ...cardFormData,
                        discountPercent: Number(e.target.value),
                      })
                    }
                    min="0"
                    max="100"
                    className="w-full border-2 border-gray-200 focus:border-yellow-500 rounded-lg px-4 py-2 outline-none transition bg-white text-gray-900"
                  />
                </div>

                <div className="flex items-center">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cardFormData.freeDelivery}
                      onChange={(e) =>
                        setCardFormData({
                          ...cardFormData,
                          freeDelivery: e.target.checked,
                        })
                      }
                      className="w-5 h-5 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
                    />
                    <span className="ml-2 text-sm font-medium text-gray-700">
                      {t.admin.freeDelivery}
                    </span>
                  </label>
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
                  onClick={handleSaveCard}
                  disabled={saving}
                  className={`flex-1 font-bold py-3 rounded-xl transition disabled:opacity-50 transform hover:scale-105 ${
                    bonusToAdd > 0
                      ? bonusMode === "add"
                        ? "bg-green-500 hover:bg-green-600 text-white shadow-lg"
                        : "bg-red-500 hover:bg-red-600 text-white shadow-lg"
                      : "bg-purple-600 hover:bg-purple-700 text-white"
                  }`}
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
              <p className="text-gray-600 mb-6">{t.admin.deleteUserWarning}</p>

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

export default function AdminUsersPageWithGuards() {
  return <AdminUsersPage />;
}
