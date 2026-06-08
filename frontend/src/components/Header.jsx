import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User } from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = ({ title }) => {
  const { user } = useAuth();
  
  // Format current date in Turkish
  const formattedDate = new Intl.DateTimeFormat('tr-TR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date());

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800">{title}</h1>
        <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">{formattedDate}</p>
      </div>

      <div className="flex items-center gap-4 self-end sm:self-auto">
        <div className="text-right hidden sm:block">
          <span className="block text-sm font-semibold text-slate-700">{user?.name}</span>
          <span className="block text-xs text-slate-400">{user?.email}</span>
        </div>
        <Link 
          to="/profile" 
          className="h-10 w-10 bg-brand-50 border border-brand-100 hover:border-brand-200 text-brand-600 rounded-full flex items-center justify-center transition-all hover:bg-brand-100 focus:outline-none"
        >
          <User className="h-5 w-5" />
        </Link>
      </div>
    </header>
  );
};

export default Header;
