
import React from 'react';
import { CheckCircleIcon, XCircleIcon, InfoCircleIcon } from './Iconos';

interface NotificacionProps {
  type: 'success' | 'error' | 'info';
  message: string;
  onClose?: () => void;
}

const notificationConfig = {
  success: {
    bg: 'bg-green-100 border-green-400',
    text: 'text-green-700',
    icon: <CheckCircleIcon className="h-6 w-6 text-green-500" />,
  },
  error: {
    bg: 'bg-red-100 border-red-400',
    text: 'text-red-700',
    icon: <XCircleIcon className="h-6 w-6 text-red-500" />,
  },
  info: {
    bg: 'bg-blue-100 border-blue-400',
    text: 'text-blue-700',
    icon: <InfoCircleIcon className="h-6 w-6 text-blue-500" />,
  },
};

const Notificacion: React.FC<NotificacionProps> = ({ type, message, onClose }) => {
  const config = notificationConfig[type];

  if (!message) return null;

  return (
    <div
      className={`fixed top-20 right-5 z-50 flex items-center p-4 mb-4 text-sm rounded-lg border shadow-lg ${config.bg} ${config.text}`}
      role="alert"
    >
      <div className="flex-shrink-0 mr-3">{config.icon}</div>
      <span className="font-medium">{message}</span>
      {onClose && (
        <button
          type="button"
          className="ml-auto -mx-1.5 -my-1.5 bg-transparent rounded-lg focus:ring-2 focus:ring-slate-400 p-1.5 inline-flex h-8 w-8"
          onClick={onClose}
          aria-label="Cerrar"
        >
          <span className="sr-only">Cerrar</span>
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            ></path>
          </svg>
        </button>
      )}
    </div>
  );
};

export default Notificacion;
