'use client';

import { useEffect, useState } from 'react';
import { getMe, getMyCard, updateMyProfile, type User, type ClientCard, type UpdateMyProfileData } from '@/shared/api';
import { AuthGuard } from '@/shared/guards';
import { useLanguage } from '@/shared/i18n';

function ProfilePage() {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [card, setCard] = useState<ClientCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [userData, cardData] = await Promise.all([
          getMe(),
          getMyCard().catch(() => null),
        ]);
        setUser(userData);
        setCard(cardData);

        // Initialize form fields with user data
        setFullName(userData.fullName);
        setEmail(userData.email);
        setPhone(userData.phone || '');
      } catch (err) {
        setError(err instanceof Error ? err.message : t.profile.loadError);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleEditClick = () => {
    // Reset form to current user data
    if (user) {
      setFullName(user.fullName);
      setEmail(user.email);
      setPhone(user.phone || '');
      setPassword('');
      setConfirmPassword('');
    }
    setSaveError(null);
    setSaveSuccess(false);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSaveError(null);
    setSaveSuccess(false);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(false);

    // Validation
    if (!fullName.trim()) {
      setSaveError(t.profile.fullNameRequired);
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setSaveError(t.profile.emailRequired);
      return;
    }

    if (password && password.length < 6) {
      setSaveError(t.profile.passwordTooShort);
      return;
    }

    if (password && password !== confirmPassword) {
      setSaveError(t.profile.passwordsDontMatch);
      return;
    }

    try {
      setIsSaving(true);
      const updateData: UpdateMyProfileData = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
      };

      // Only include password if it was provided
      if (password) {
        updateData.password = password;
      }

      const updatedUser = await updateMyProfile(updateData);
      setUser(updatedUser);
      setSaveSuccess(true);
      setPassword('');
      setConfirmPassword('');

      // Exit edit mode after successful save
      setTimeout(() => {
        setIsEditing(false);
        setSaveSuccess(false);
      }, 2000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : t.profile.updateError);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">{t.profile.title}</h1>

        {loading && (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-pink-600"></div>
            <p className="mt-4 text-gray-600 text-lg">{t.profile.loading}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl max-w-2xl mx-auto">
            <p className="font-semibold">{t.common.error}</p>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-6">
            {/* Success/Error Messages */}
            {saveSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-xl max-w-2xl mx-auto">
                <p className="font-semibold">{t.profile.profileUpdated}</p>
              </div>
            )}

            {saveError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl max-w-2xl mx-auto">
                <p className="font-semibold">{t.common.error}</p>
                <p>{saveError}</p>
              </div>
            )}

            {/* User Information Card */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-pink-600 to-purple-600 text-white p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="bg-white p-3 rounded-full mr-4">
                      <svg className="w-12 h-12 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">{t.profile.userInfo}</h2>
                      <p className="text-pink-100">ID: {user?.id}</p>
                    </div>
                  </div>
                  {!isEditing && (
                    <button
                      onClick={handleEditClick}
                      className="bg-white text-pink-600 px-4 py-2 rounded-lg font-semibold hover:bg-pink-50 transition-colors flex items-center"
                    >
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                      {t.profile.editProfile}
                    </button>
                  )}
                </div>
              </div>

              <div className="p-6 space-y-4">
                {!isEditing ? (
                  // View Mode
                  <>
                    <div className="flex items-center p-4 bg-pink-50 rounded-lg">
                      <svg className="w-6 h-6 text-pink-600 mr-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">{t.auth.fullName}</p>
                        <p className="font-semibold text-gray-800">{user?.fullName}</p>
                      </div>
                    </div>

                    <div className="flex items-center p-4 bg-pink-50 rounded-lg">
                      <svg className="w-6 h-6 text-pink-600 mr-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">{t.auth.email}</p>
                        <p className="font-semibold text-gray-800">{user?.email}</p>
                      </div>
                    </div>

                    {user?.phone && (
                      <div className="flex items-center p-4 bg-pink-50 rounded-lg">
                        <svg className="w-6 h-6 text-pink-600 mr-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                        </svg>
                        <div className="flex-1">
                          <p className="text-sm text-gray-600">{t.auth.phone}</p>
                          <p className="font-semibold text-gray-800">{user.phone}</p>
                        </div>
                      </div>
                    )}

                    {(user as any)?.role && (
                      <div className="flex items-center p-4 bg-pink-50 rounded-lg">
                        <svg className="w-6 h-6 text-pink-600 mr-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                          <path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z" />
                        </svg>
                        <div className="flex-1">
                          <p className="text-sm text-gray-600">{t.profile.role}</p>
                          <p className="font-semibold text-gray-800">{(user as any).role}</p>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  // Edit Mode
                  <form onSubmit={handleSave} className="space-y-4">
                    <div>
                      <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                        {t.auth.fullName}
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-900 bg-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        {t.auth.email}
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-900 bg-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                        {t.auth.phone} ({t.profile.optional})
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-900 bg-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      />
                    </div>

                    <div className="border-t pt-4 mt-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">{t.profile.changePassword} ({t.profile.optional})</p>

                      <div className="space-y-4">
                        <div>
                          <label htmlFor="password" className="block text-sm text-gray-600 mb-2">
                            {t.profile.newPassword}
                          </label>
                          <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-900 bg-white focus:ring-2 focus:ring-pink-500 focus:border-transparent placeholder:text-gray-400"
                            placeholder={t.profile.leaveEmptyToKeep}
                          />
                        </div>

                        {password && (
                          <div>
                            <label htmlFor="confirmPassword" className="block text-sm text-gray-600 mb-2">
                              {t.profile.confirmPassword}
                            </label>
                            <input
                              type="password"
                              id="confirmPassword"
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              className="w-full px-4 py-3 rounded-lg border border-gray-300 text-gray-900 bg-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="flex-1 bg-pink-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-pink-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSaving ? t.profile.saving : t.profile.saveChanges}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={isSaving}
                        className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {t.common.cancel}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Client Card */}
            {card && (
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl shadow-xl overflow-hidden border-2 border-yellow-400">
                <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white p-6">
                  <div className="flex items-center">
                    <div className="bg-white p-3 rounded-full mr-4">
                      <svg className="w-12 h-12 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                        <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">{t.profile.clientCard}</h2>
                      <p className="text-yellow-100">{card.type}</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white p-5 rounded-xl shadow-md">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-600 font-medium">{t.checkout.availableBalance}</span>
                        <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </div>
                      <p className="text-3xl font-bold text-yellow-600">{card.bonusBalance}</p>
                      <p className="text-sm text-gray-500 mt-1">{t.orderSuccess.points}</p>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-md">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-600 font-medium">{t.checkout.discount}</span>
                        <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <p className="text-3xl font-bold text-green-600">{card.discountPercent}%</p>
                      <p className="text-sm text-gray-500 mt-1">{t.profile.onAllOrders}</p>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl shadow-md">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <svg className="w-8 h-8 text-blue-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                          <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                        </svg>
                        <div>
                          <p className="font-semibold text-gray-800">{t.checkout.freeDelivery}</p>
                          <p className="text-sm text-gray-600">{t.profile.onAllOrders}</p>
                        </div>
                      </div>
                      {card.freeDelivery ? (
                        <span className="bg-green-100 text-green-800 px-4 py-2 rounded-full font-bold flex items-center">
                          <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          {t.checkout.yes}
                        </span>
                      ) : (
                        <span className="bg-gray-100 text-gray-800 px-4 py-2 rounded-full font-bold">
                          {t.checkout.no}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProfilePageWithGuard() {
  return (
    <AuthGuard>
      <ProfilePage />
    </AuthGuard>
  );
}

