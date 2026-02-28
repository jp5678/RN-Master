
import React from 'react';

interface LoadingOverlayProps {
  message: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-xs w-full">
        <div className="relative w-16 h-16 mb-6">
          <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <i className="fas fa-stethoscope text-indigo-600 text-xl"></i>
          </div>
        </div>
        <p className="text-center font-bold text-slate-800 text-lg leading-tight">
          {message}
        </p>
        <p className="text-center text-slate-500 text-sm mt-3 animate-pulse">
          AI가 문제를 구성하고 있습니다...
        </p>
      </div>
    </div>
  );
};

export default LoadingOverlay;
