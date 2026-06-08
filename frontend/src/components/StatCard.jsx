import React from 'react';

const StatCard = ({ title, amount, icon: Icon, type = 'balance' }) => {
  // Styles based on type
  const styles = {
    income: {
      bg: 'bg-emerald-50 border-emerald-100',
      iconBg: 'bg-emerald-100 text-emerald-600',
      text: 'text-emerald-700'
    },
    expense: {
      bg: 'bg-rose-50 border-rose-100',
      iconBg: 'bg-rose-100 text-rose-600',
      text: 'text-rose-700'
    },
    balance: {
      bg: 'bg-brand-50 border-brand-100',
      iconBg: 'bg-brand-100 text-brand-600',
      text: 'text-brand-700'
    }
  };

  const currentStyle = styles[type] || styles.balance;

  // Format currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 2
    }).format(val);
  };

  return (
    <div className={`p-6 rounded-2xl border ${currentStyle.bg} flex items-center justify-between shadow-sm transition-transform hover:-translate-y-0.5 duration-200`}>
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</span>
        <span className="text-2xl sm:text-3xl font-bold text-slate-800">
          {formatCurrency(amount)}
        </span>
      </div>
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 shadow-inner ${currentStyle.iconBg}`}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  );
};

export default StatCard;
