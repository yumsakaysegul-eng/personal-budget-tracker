import React from 'react';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';

const AlertBanner = ({ alerts }) => {
  if (!alerts || alerts.length === 0) return null;

  const getAlertStyle = (type) => {
    switch (type) {
      case 'danger':
        return {
          bg: 'bg-red-50 border-red-200 text-red-800',
          icon: AlertCircle,
          iconColor: 'text-red-500'
        };
      case 'warning':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-800',
          icon: AlertTriangle,
          iconColor: 'text-amber-500'
        };
      case 'info':
      default:
        return {
          bg: 'bg-sky-50 border-sky-200 text-sky-800',
          icon: Info,
          iconColor: 'text-sky-500'
        };
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {alerts.map((alert, idx) => {
        const style = getAlertStyle(alert.type);
        const Icon = style.icon;
        
        return (
          <div 
            key={idx} 
            className={`p-4 rounded-xl border flex items-start gap-3 shadow-sm ${style.bg}`}
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${style.iconColor}`} />
            <span className="text-sm font-medium leading-relaxed">{alert.message}</span>
          </div>
        );
      })}
    </div>
  );
};

export default AlertBanner;
