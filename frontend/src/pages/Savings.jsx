import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { api } from '../utils/api';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Coins, 
  X, 
  Check, 
  Target,
  ChevronRight
} from 'lucide-react';

const Savings = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals state
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  
  // Selected goal for operations
  const [selectedGoal, setSelectedGoal] = useState(null);

  // Goal Form State
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');

  // Progress Update State
  const [progressAmount, setProgressAmount] = useState('');

  const fetchGoals = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.get('/savings');
      setGoals(data);
    } catch (err) {
      console.error('Tasarruf hedefleri yükleme hatası:', err);
      setError('Tasarruf hedefleri yüklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const openAddModal = () => {
    setSelectedGoal(null);
    setGoalName('');
    setTargetAmount('');
    setCurrentAmount('0');
    setIsGoalModalOpen(true);
  };

  const openEditModal = (goal) => {
    setSelectedGoal(goal);
    setGoalName(goal.goal_name);
    setTargetAmount(goal.target_amount.toString());
    setCurrentAmount(goal.current_amount.toString());
    setIsGoalModalOpen(true);
  };

  const openProgressModal = (goal) => {
    setSelectedGoal(goal);
    setProgressAmount(goal.current_amount.toString());
    setIsProgressModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bu tasarruf hedefini silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/savings/${id}`);
      fetchGoals();
    } catch (err) {
      alert(err.message || 'Silme işlemi başarısız.');
    }
  };

  const handleGoalSubmit = async (e) => {
    e.preventDefault();
    
    const parsedTarget = parseFloat(targetAmount);
    const parsedCurrent = parseFloat(currentAmount);

    if (isNaN(parsedTarget) || parsedTarget <= 0) {
      alert('Lütfen geçerli bir hedef tutar girin.');
      return;
    }
    if (isNaN(parsedCurrent) || parsedCurrent < 0) {
      alert('Lütfen geçerli bir biriken tutar girin.');
      return;
    }

    const payload = {
      goal_name: goalName,
      target_amount: parsedTarget,
      current_amount: parsedCurrent
    };

    try {
      if (selectedGoal) {
        await api.put(`/savings/${selectedGoal.id}`, payload);
      } else {
        await api.post('/savings', payload);
      }
      setIsGoalModalOpen(false);
      fetchGoals();
    } catch (err) {
      alert(err.message || 'İşlem başarısız.');
    }
  };

  const handleProgressSubmit = async (e) => {
    e.preventDefault();
    const parsedProgress = parseFloat(progressAmount);

    if (isNaN(parsedProgress) || parsedProgress < 0) {
      alert('Lütfen geçerli bir tutar girin.');
      return;
    }

    try {
      await api.put(`/savings/${selectedGoal.id}`, {
        goal_name: selectedGoal.goal_name,
        target_amount: parseFloat(selectedGoal.target_amount),
        current_amount: parsedProgress
      });
      setIsProgressModalOpen(false);
      fetchGoals();
    } catch (err) {
      alert(err.message || 'Biriken tutar güncellenemedi.');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(val);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col min-h-screen">
        <Header title="Tasarruf Hedefleri" />
        <div className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50">
      <Header title="Tasarruf Hedeflerim" />

      <main className="flex-grow p-6 space-y-6 max-w-7xl mx-auto w-full">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
            {error}
          </div>
        )}

        {/* Action Header Card */}
        <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-slate-800 font-bold text-base">Geleceğe Yatırım Yapın</h2>
            <p className="text-xs text-slate-400 font-medium">Hayalinizdeki hedefler için tasarruflarınızı planlayın.</p>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold text-sm transition-all shadow-md"
          >
            <Plus className="h-5 w-5" />
            <span>Yeni Hedef Oluştur</span>
          </button>
        </section>

        {/* Goals Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center col-span-full shadow-sm">
              <Coins className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-700 text-lg">Hedef Bulunmamaktadır</h3>
              <p className="text-sm text-slate-400 max-w-sm mx-auto mt-1">
                Kayıtlı tasarruf hedefiniz bulunmamaktadır. "Yeni Hedef Oluştur" butonuna basarak ilk hedefinizi ekleyebilirsiniz.
              </p>
            </div>
          ) : (
            goals.map((g) => {
              const current = parseFloat(g.current_amount);
              const target = parseFloat(g.target_amount);
              const remaining = Math.max(0, target - current);
              const percent = Math.min(100, Math.round((current / target) * 100));

              return (
                <div key={g.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  {/* Goal Header */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Target className="h-5 w-5 text-brand-600" />
                        <h4 className="font-bold text-slate-800 truncate max-w-[150px]">{g.goal_name}</h4>
                      </div>
                      
                      {/* Edit / Delete Buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(g)}
                          className="p-1 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-slate-50 transition-colors"
                          title="Hedefi Düzenle"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(g.id)}
                          className="p-1 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          title="Hedefi Sil"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Percent Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-baseline">
                        <span className="text-2xl font-extrabold text-slate-800">{formatCurrency(current)}</span>
                        <span className="text-xs text-slate-400 font-semibold">Hedef: {formatCurrency(target)}</span>
                      </div>

                      {/* Bar */}
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div 
                          className="h-full bg-brand-600 rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-slate-400">Tamamlanma</span>
                        <span className="text-brand-600">%{percent}</span>
                      </div>
                    </div>
                  </div>

                  {/* Goal Actions Footer */}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">
                      Kalan: <strong>{formatCurrency(remaining)}</strong>
                    </span>
                    <button
                      onClick={() => openProgressModal(g)}
                      className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700 hover:bg-brand-50 px-3 py-2 rounded-xl transition-all"
                    >
                      <span>Birikim Ekle</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Goal Add/Edit Modal */}
        {isGoalModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-lg">
                  {selectedGoal ? 'Hedefi Düzenle' : 'Yeni Tasarruf Hedefi'}
                </h3>
                <button
                  onClick={() => setIsGoalModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleGoalSubmit} className="p-6 space-y-4">
                {/* Goal Name */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="goalName" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Hedef Adı
                  </label>
                  <input
                    id="goalName"
                    type="text"
                    required
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                    placeholder="Yeni Telefon, Tatil vb."
                  />
                </div>

                {/* Target Amount */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="targetAmount" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Hedef Tutar (TL)
                  </label>
                  <input
                    id="targetAmount"
                    type="number"
                    required
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                  />
                </div>

                {/* Current Amount */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="currentAmount" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Biriken Tutar (TL)
                  </label>
                  <input
                    id="currentAmount"
                    type="number"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsGoalModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-sm font-semibold transition-colors"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow transition-colors"
                  >
                    {selectedGoal ? 'Güncelle' : 'Oluştur'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Progress Quick Edit Modal */}
        {isProgressModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-lg">Biriken Tutarı Güncelle</h3>
                <button
                  onClick={() => setIsProgressModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleProgressSubmit} className="p-6 space-y-4">
                <p className="text-xs text-slate-400 font-medium leading-relaxed">
                  <strong>"{selectedGoal?.goal_name}"</strong> hedefiniz için toplam biriken para miktarını girin.
                </p>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="progressAmount" className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Yeni Biriken Tutar (TL)
                  </label>
                  <input
                    id="progressAmount"
                    type="number"
                    required
                    value={progressAmount}
                    onChange={(e) => setProgressAmount(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:bg-white transition-all text-sm font-medium"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsProgressModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-sm font-semibold transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow transition-colors"
                  >
                    Güncelle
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

export default Savings;
