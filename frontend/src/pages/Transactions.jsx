import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { api } from '../utils/api';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  SlidersHorizontal, 
  X, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  FileText,
  DollarSign
} from 'lucide-react';

const CATEGORIES = {
  gelir: ['Maaş', 'Burs', 'Serbest Çalışma', 'Diğer'],
  gider: ['Yemek', 'Ulaşım', 'Eğitim', 'Alışveriş', 'Fatura', 'Eğlence', 'Diğer']
};

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering states
  const [dateFilter, setDateFilter] = useState('all'); // week, month, 3months, all
  const [typeFilter, setTypeFilter] = useState('all'); // all, gelir, gider

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null); // null when adding
  
  // Form states
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('gider');
  const [category, setCategory] = useState('Yemek');
  const [description, setDescription] = useState('');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {};
      if (dateFilter !== 'all') params.filter = dateFilter;
      if (typeFilter !== 'all') params.type = typeFilter;

      const data = await api.get('/transactions', params);
      setTransactions(data);
    } catch (err) {
      console.error('İşlemleri getirme hatası:', err);
      setError('İşlemler listesi yüklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [dateFilter, typeFilter]);

  // Adjust category when transaction type changes in the form
  useEffect(() => {
    setCategory(CATEGORIES[type][0]);
  }, [type]);

  const openAddModal = () => {
    setEditingTransaction(null);
    setAmount('');
    setType('gider');
    setCategory('Yemek');
    setDescription('');
    setTransactionDate(new Date().toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const openEditModal = (t) => {
    setEditingTransaction(t);
    setAmount(t.amount.toString());
    setType(t.type);
    setCategory(t.category);
    setDescription(t.description || '');
    // Format date properly (YYYY-MM-DD)
    const formattedDate = new Date(t.transaction_date).toISOString().split('T')[0];
    setTransactionDate(formattedDate);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bu işlemi silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      fetchTransactions();
    } catch (err) {
      alert(err.message || 'Silme işlemi başarısız.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Lütfen geçerli bir tutar girin.');
      return;
    }

    const payload = {
      amount: parsedAmount,
      type,
      category,
      description,
      transaction_date: transactionDate
    };

    try {
      if (editingTransaction) {
        // Update
        await api.put(`/transactions/${editingTransaction.id}`, payload);
      } else {
        // Create
        await api.post('/transactions', payload);
      }
      setIsModalOpen(false);
      fetchTransactions();
    } catch (err) {
      alert(err.message || 'İşlem kaydedilemedi.');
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

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50">
      <Header title="İşlemlerim" />

      <main className="flex-grow p-6 space-y-6 max-w-7xl mx-auto w-full">
        {/* Filters and Add Button */}
        <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <SlidersHorizontal className="h-5 w-5 text-slate-400" />
            
            {/* Date Range Filter */}
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
            >
              <option value="all">Tüm Zamanlar</option>
              <option value="week">Bu Hafta</option>
              <option value="month">Bu Ay</option>
              <option value="3months">Son 3 Ay</option>
            </select>

            {/* Type Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium"
            >
              <option value="all">Tüm İşlemler</option>
              <option value="gelir">Gelirler</option>
              <option value="gider">Giderler</option>
            </select>
          </div>

          {/* Add New Button */}
          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold text-sm transition-all shadow-md hover:shadow-lg focus:outline-none"
          >
            <Plus className="h-5 w-5" />
            <span>Yeni İşlem Ekle</span>
          </button>
        </section>

        {/* Transactions Table Card */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                  <th className="px-6 py-4">Tarih</th>
                  <th className="px-6 py-4">Tür</th>
                  <th className="px-6 py-4">Kategori</th>
                  <th className="px-6 py-4">Açıklama</th>
                  <th className="px-6 py-4 text-right">Tutar</th>
                  <th className="px-6 py-4 text-center">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600 mx-auto"></div>
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-sm text-slate-400">
                      Filtrelere uygun işlem bulunamadı.
                    </td>
                  </tr>
                ) : (
                  transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-600 font-medium">{formatDate(t.transaction_date)}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          t.type === 'gelir' 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : 'bg-rose-50 text-rose-700'
                        }`}>
                          {t.type === 'gelir' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {t.type === 'gelir' ? 'Gelir' : 'Gider'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-700">{t.category}</td>
                      <td className="px-6 py-4 text-sm text-slate-500 font-medium truncate max-w-[200px]">{t.description || '-'}</td>
                      <td className={`px-6 py-4 text-sm font-bold text-right ${
                        t.type === 'gelir' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {t.type === 'gelir' ? '+' : '-'}{formatCurrency(t.amount)}
                      </td>
                      <td className="px-6 py-4 text-sm text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(t)}
                            className="p-1 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Düzenle"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(t.id)}
                            className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Sil"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Add/Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-lg">
                  {editingTransaction ? 'İşlemi Düzenle' : 'Yeni İşlem Ekle'}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Amount */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="modalAmount" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Tutar (TL)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <DollarSign className="h-5 w-5" />
                    </div>
                    <input
                      id="modalAmount"
                      type="number"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm"
                      placeholder="0.00"
                      min="0.01"
                      step="0.01"
                    />
                  </div>
                </div>

                {/* Type Selection */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    İşlem Türü
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setType('gelir')}
                      className={`py-2 px-4 rounded-xl border font-semibold text-sm transition-all flex items-center justify-center gap-1.5 ${
                        type === 'gelir'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                      }`}
                    >
                      <TrendingUp className="h-4 w-4" />
                      Gelir
                    </button>
                    <button
                      type="button"
                      onClick={() => setType('gider')}
                      className={`py-2 px-4 rounded-xl border font-semibold text-sm transition-all flex items-center justify-center gap-1.5 ${
                        type === 'gider'
                          ? 'bg-rose-50 border-rose-200 text-rose-700 ring-2 ring-rose-500/20'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                      }`}
                    >
                      <TrendingDown className="h-4 w-4" />
                      Gider
                    </button>
                  </div>
                </div>

                {/* Category Selection */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="modalCategory" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Kategori
                  </label>
                  <select
                    id="modalCategory"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                  >
                    {CATEGORIES[type].map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date Input */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="modalDate" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    İşlem Tarihi
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <input
                      id="modalDate"
                      type="date"
                      required
                      value={transactionDate}
                      onChange={(e) => setTransactionDate(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="modalDescription" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Açıklama (İsteğe Bağlı)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 pt-3 flex items-start pointer-events-none text-slate-400">
                      <FileText className="h-5 w-5" />
                    </div>
                    <textarea
                      id="modalDescription"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows="3"
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm"
                      placeholder="İşlem detayı..."
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-sm font-semibold transition-colors"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow transition-colors"
                  >
                    {editingTransaction ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Transactions;
