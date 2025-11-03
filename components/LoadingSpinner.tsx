
import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = "Đang tạo hướng dẫn..." }) => {
  return (
    <div className="flex items-center justify-center space-x-2 animate-pulse mt-8">
      <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
      <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
      <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
      <span className="text-blue-700 font-semibold">{message}</span>
    </div>
  );
};

export default LoadingSpinner;
