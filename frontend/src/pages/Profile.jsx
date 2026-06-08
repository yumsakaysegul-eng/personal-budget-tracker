import React, { useState } from 'react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { User, Key, Mail, Calendar, AlertCircle, CheckCircle } from 'lucide-react';

const Profile = () => {
  const { user, changePassword } = useAuth();

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Lütfen tüm şifre alanlarını doldurun.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Yeni şifre en az 6 karakter olmalıdır.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Yeni şifreler eşleşmiyor.');
      return;
    }

    setLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setSuccess('Şifreniz başarıyla güncellendi.');
      // Clear inputs
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Şifre güncellenemedi. Mevcut şifrenizi doğru girdiğinizden emin olun.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date(dateStr));
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50">
      <Header title="Kullanıcı Profili" />

      <main className="flex-grow p-6 space-y-6 max-w-4xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* User Details Box */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm md:col-span-1 space-y-6 flex flex-col items-center text-center">
            {/* Avatar Placeholder */}
            <div className="h-24 w-24 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center border border-brand-200 shadow-inner">
              <User className="h-12 w-12" />
            </div>

            <div className="space-y-1 w-full">
              <h3 className="font-bold text-slate-800 text-lg truncate">{user?.name}</h3>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kullanıcı Hesabı</p>
            </div>

            <div className="w-full border-t border-slate-100 pt-4 text-left space-y-4">
              {/* Email details */}
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <div className="truncate">
                  <span className="block text-xs text-slate-400 font-medium">E-posta</span>
                  <span className="text-slate-600 font-semibold truncate">{user?.email}</span>
                </div>
              </div>

              {/* Created Date */}
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <span className="block text-xs text-slate-400 font-medium">Hesap Açılış Tarihi</span>
                  <span className="text-slate-600 font-semibold">{formatDate(user?.created_at)}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Change Password Form */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm md:col-span-2 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Key className="h-5 w-5 text-brand-600" />
              <h3 className="font-bold text-slate-800 text-lg">Şifre Değiştir</h3>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded-r-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700 text-sm rounded-r-lg flex items-start gap-2">
                <CheckCircle className="h-5 w-5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {/* Current Password */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="currentPass" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Mevcut Şifre
                </label>
                <input
                  id="currentPass"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                  placeholder="••••••"
                />
              </div>

              {/* New Password */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="newPass" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Yeni Şifre
                </label>
                <input
                  id="newPass"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                  placeholder="En az 6 karakter"
                />
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="confirmPass" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Yeni Şifre Tekrarı
                </label>
                <input
                  id="confirmPass"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                  placeholder="Şifreyi doğrulayın"
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow transition-colors disabled:bg-brand-400 disabled:cursor-not-allowed"
                >
                  {loading ? 'Şifre güncelleniyor...' : 'Şifreyi Güncelle'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Profile;
