import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ArrowUpDown, 
  PieChart, 
  Target, 
  User, 
  LogOut, 
  Menu, 
  X,
  Wallet
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'İşlemler', path: '/transactions', icon: ArrowUpDown },
    { name: 'Analizler', path: '/analytics', icon: PieChart },
    { name: 'Tasarruf Hedefleri', path: '/savings', icon: Target },
    { name: 'Profil', path: '/profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const activeClassName = "flex items-center gap-3 px-4 py-3 bg-brand-600 text-white rounded-lg transition-all shadow-md";
  const inactiveClassName = "flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-100 hover:text-brand-700 rounded-lg transition-all";

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between bg-white px-4 py-3 border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2 text-brand-600 font-bold text-lg">
          <Wallet className="h-6 w-6" />
          <span>BütçeTakip</span>
        </div>
        <button 
          onClick={toggleSidebar}
          className="p-1 rounded-md text-slate-600 hover:bg-slate-100 focus:outline-none"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar Container */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col justify-between
        transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen lg:z-10
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Upper Part */}
        <div className="flex flex-col">
          {/* Logo Header */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3 text-brand-600 font-extrabold text-xl">
              <Wallet className="h-8 w-8 text-brand-500" />
              <span>BütçeTakip</span>
            </div>
            <button 
              onClick={toggleSidebar}
              className="lg:hidden p-1 rounded-md text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* User Brief */}
          <div className="p-4 mx-4 my-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-400 font-medium">Giriş Yapıldı</p>
            <h4 className="text-sm font-semibold text-slate-700 truncate mt-0.5">{user?.name}</h4>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1 px-4">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)} // Close sidebar on mobile navigation
                className={({ isActive }) => isActive ? activeClassName : inactiveClassName}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className="font-medium text-sm">{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Lower Part / Logout */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-all font-medium text-sm"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          onClick={toggleSidebar}
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        />
      )}
    </>
  );
};

export default Sidebar;
