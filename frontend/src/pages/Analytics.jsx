import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { api } from '../utils/api';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  PieChart as PieIcon, 
  BarChart2, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Percent 
} from 'lucide-react';

const COLORS = [
  '#0c87eb', // brand-500 Blue
  '#ec4899', // Pink
  '#10b981', // Emerald Green
  '#f59e0b', // Amber Orange
  '#8b5cf6', // Purple
  '#ef4444', // Red
  '#64748b'  // Slate Grey
];

const Analytics = () => {
  const [chartData, setChartData] = useState({
    expense_by_category: [],
    monthly_comparison: []
  });
  const [summary, setSummary] = useState({
    total_income: 0,
    total_expense: 0,
    balance: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setError('');
        const [chartsRes, summaryRes] = await Promise.all([
          api.get('/dashboard/charts'),
          api.get('/dashboard/summary')
        ]);
        setChartData(chartsRes);
        setSummary(summaryRes);
      } catch (err) {
        console.error('Analiz yükleme hatası:', err);
        setError('Analiz verileri yüklenirken bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Calculations
  const savingsRate = summary.total_income > 0 
    ? Math.max(0, Math.round((summary.balance / summary.total_income) * 100))
    : 0;

  const expenseRate = summary.total_income > 0
    ? Math.min(100, Math.round((summary.total_expense / summary.total_income) * 100))
    : 0;

  if (loading) {
    return (
      <div className="flex-1 flex flex-col min-h-screen">
        <Header title="Analizler" />
        <div className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50">
      <Header title="Analiz & Grafikler" />

      <main className="flex-grow p-6 space-y-6 max-w-7xl mx-auto w-full">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
            {error}
          </div>
        )}

        {/* Quick Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase">Toplam Gelir</span>
              <span className="text-lg font-bold text-slate-800">{formatCurrency(summary.total_income)}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <TrendingDown className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase">Toplam Gider</span>
              <span className="text-lg font-bold text-slate-800">{formatCurrency(summary.total_expense)}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <Percent className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase">Tasarruf Oranı</span>
              <span className="text-lg font-bold text-slate-800">%{savingsRate}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center shrink-0">
              <DollarSign className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase">Harcama Oranı</span>
              <span className="text-lg font-bold text-slate-800">%{expenseRate}</span>
            </div>
          </div>
        </section>

        {/* Charts Row */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie Chart: Gider Dağılımı */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-4">
              <PieIcon className="h-5 w-5 text-brand-600" />
              <h3 className="font-bold text-slate-800 text-lg">Gider Dağılımı (Kategori Bazlı)</h3>
            </div>

            <div className="h-[300px] flex items-center justify-center">
              {chartData.expense_by_category.length === 0 ? (
                <p className="text-sm text-slate-400">Yeterli veri bulunmamaktadır. Grafiği görüntülemek için gider ekleyin.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData.expense_by_category}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} (%${(percent * 100).toFixed(0)})`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.expense_by_category.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Custom Legend for category breakdown */}
            {chartData.expense_by_category.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                {chartData.expense_by_category.map((entry, idx) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-slate-600 truncate">{entry.name}: <strong>{formatCurrency(entry.value)}</strong></span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bar Chart: Aylık Karşılaştırma */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 className="h-5 w-5 text-brand-600" />
              <h3 className="font-bold text-slate-800 text-lg">Aylık Gelir - Gider Karşılaştırması</h3>
            </div>

            <div className="h-[300px] flex items-center justify-center">
              {chartData.monthly_comparison.length === 0 ? (
                <p className="text-sm text-slate-400">Aylık karşılaştırmayı görüntülemek için son 6 aya ait işlem ekleyin.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData.monthly_comparison}
                    margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="gelir" fill="#10b981" name="Gelir" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="gider" fill="#ef4444" name="Gider" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </section>

        {/* Financial Summary Card */}
        <section className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
          <h3 className="font-bold text-slate-800 text-lg mb-4">Finansal Durum Raporu</h3>
          <div className="text-sm text-slate-600 leading-relaxed space-y-3">
            <p>
              Mevcut bakiye durumunuza göre, toplam gelirlerinizin <strong>%{savingsRate}</strong> kadarını biriktirmeyi başardınız. 
              Uzmanlar bütçenizin en az <strong>%20</strong> oranında tasarrufa yönlendirilmesini önermektedir.
            </p>
            <p>
              Harcama dağılımınızı inceleyerek en yüksek gider kalemlerinizi tespit edebilir, birikim hedeflerinize daha hızlı ulaşmak için bu kategorilerde kısıtlamaya gidebilirsiniz.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Analytics;
