import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import AlertBanner from '../components/AlertBanner';
import { api } from '../utils/api';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Plus, 
  AlertTriangle, 
  Edit2, 
  Check, 
  X,
  History,
  Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [summary, setSummary] = useState({
    total_income: 0,
    total_expense: 0,
    balance: 0,
    current_month_expense: 0,
    monthly_budget: 0,
    recent_transactions: []
  });
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Inline budget editing state
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState('0');

  const fetchDashboardData = async () => {
    try {
      setError('');
      const [summaryData, alertsData] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/dashboard/alerts')
      ]);
      setSummary(summaryData);
      setBudgetInput(summaryData.monthly_budget.toString());
      setAlerts(alertsData);
    } catch (err) {
      console.error('Veri yükleme hatası:', err);
      setError('Dashboard verileri yüklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateBudget = async (e) => {
    e.preventDefault();
    try {
      const budgetNum = parseFloat(budgetInput);
      if (isNaN(budgetNum) || budgetNum < 0) {
        alert('Lütfen geçerli bir bütçe tutarı girin.');
        return;
      }
      
      await api.post('/budgets', { monthly_budget: budgetNum });
      setIsEditingBudget(false);
      // Reload dashboard data
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Bütçe güncellenirken bir hata oluştu.');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(val);
  };

  const formatDate = (dateStr) => {
    return new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(dateStr));
  };

  // Budget calculations
  const remainingBudget = Math.max(0, summary.monthly_budget - summary.current_month_expense);
  const budgetUsagePercent = summary.monthly_budget > 0 
    ? Math.min(100, Math.round((summary.current_month_expense / summary.monthly_budget) * 100))
    : 0;

  // Usage progress bar color
  const getProgressBarColor = (percent) => {
    if (percent >= 100) return 'bg-red-600';
    if (percent >= 80) return 'bg-amber-500';
    return 'bg-brand-600';
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col min-h-screen">
        <Header title="Dashboard" />
        <div className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50">
      <Header title="Finansal Özet" />
      
      <main className="flex-grow p-6 space-y-6 max-w-7xl mx-auto w-full">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
            {error}
          </div>
        )}

        {/* Alerts Section */}
        {alerts.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Harcama Analizleri & Uyarılar</h2>
            <AlertBanner alerts={alerts} />
          </section>
        )}

        {/* Stats Cards Row */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            title="Toplam Gelir" 
            amount={summary.total_income} 
            icon={TrendingUp} 
            type="income" 
          />
          <StatCard 
            title="Toplam Gider" 
            amount={summary.total_expense} 
            icon={TrendingDown} 
            type="expense" 
          />
          <StatCard 
            title="Güncel Bakiye" 
            amount={summary.balance} 
            icon={Wallet} 
            type={summary.balance >= 0 ? 'balance' : 'expense'} 
          />
        </section>

        {/* Budget and Recent Actions Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly Budget Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between lg:col-span-1">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-brand-600" />
                  <h3 className="font-bold text-slate-800 text-lg">Aylık Bütçe Hedefi</h3>
                </div>
                {!isEditingBudget && (
                  <button 
                    onClick={() => setIsEditingBudget(true)}
                    className="p-1.5 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {isEditingBudget ? (
                <form onSubmit={handleUpdateBudget} className="flex gap-2 items-center">
                  <div className="relative flex-grow">
                    <input
                      type="number"
                      value={budgetInput}
                      onChange={(e) => setBudgetInput(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                      placeholder="Bütçe limiti girin"
                      min="0"
                      step="0.01"
                      required
                    />
                    <span className="absolute right-3 top-2 text-sm text-slate-400">TL</span>
                  </div>
                  <button 
                    type="submit"
                    className="p-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow transition-colors"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setIsEditingBudget(false);
                      setBudgetInput(summary.monthly_budget.toString());
                    }}
                    className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-xl transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <div className="flex flex-col">
                  <span className="text-3xl font-extrabold text-slate-800">
                    {formatCurrency(summary.monthly_budget)}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Belirlenen Aylık Limit</span>
                </div>
              )}

              {/* Progress and usage stats */}
              <div className="space-y-3 pt-2">
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span>Harcanan: {formatCurrency(summary.current_month_expense)}</span>
                  <span>Kalan: {formatCurrency(remainingBudget)}</span>
                </div>
                
                {/* Progress Bar container */}
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(budgetUsagePercent)}`}
                    style={{ width: `${budgetUsagePercent}%` }}
                  />
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">Bütçe Kullanım Oranı</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    budgetUsagePercent >= 100 ? 'bg-red-50 text-red-700' : 
                    budgetUsagePercent >= 80 ? 'bg-amber-50 text-amber-700' : 'bg-brand-50 text-brand-700'
                  }`}>
                    %{budgetUsagePercent}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Info */}
            <div className="mt-6 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-400 leading-relaxed">
              Bütçenizin <strong>%80'i</strong> aşıldığında sistem otomatik olarak uyarı verecektir. Düzenli takip yaparak giderlerinizi kontrol altında tutun.
            </div>
          </div>

          {/* Recent Transactions Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between lg:col-span-2">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="h-5 w-5 text-brand-600" />
                  <h3 className="font-bold text-slate-800 text-lg">Son İşlemler</h3>
                </div>
                <Link 
                  to="/transactions" 
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline"
                >
                  Tümünü Gör
                </Link>
              </div>

              {/* Transactions list */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-xs uppercase font-bold tracking-wider">
                      <th className="pb-3 font-semibold">Tarih</th>
                      <th className="pb-3 font-semibold">Kategori</th>
                      <th className="pb-3 font-semibold">Açıklama</th>
                      <th className="pb-3 font-semibold text-right">Tutar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recent_transactions.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="py-6 text-center text-sm text-slate-400">
                          Henüz kaydedilmiş işlem bulunmuyor. Gelir veya gider ekleyerek başlayın.
                        </td>
                      </tr>
                    ) : (
                      summary.recent_transactions.map((t) => (
                        <tr key={t.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 text-xs sm:text-sm text-slate-500 font-medium">{formatDate(t.transaction_date)}</td>
                          <td className="py-3 text-xs sm:text-sm">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              t.type === 'gelir' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                            }`}>
                              {t.category}
                            </span>
                          </td>
                          <td className="py-3 text-xs sm:text-sm text-slate-600 font-medium truncate max-w-[150px]">
                            {t.description || '-'}
                          </td>
                          <td className={`py-3 text-xs sm:text-sm font-bold text-right ${
                            t.type === 'gelir' ? 'text-emerald-600' : 'text-rose-600'
                          }`}>
                            {t.type === 'gelir' ? '+' : '-'}{formatCurrency(t.amount)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick button to add transaction */}
            <div className="mt-4 flex justify-end">
              <Link
                to="/transactions"
                className="flex items-center gap-1 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 px-4 py-2.5 rounded-xl transition-all shadow-md"
              >
                <Plus className="h-4 w-4" />
                Yeni İşlem Ekle
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
