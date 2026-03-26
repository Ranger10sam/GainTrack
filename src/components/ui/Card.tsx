import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  gradient?: string;
  onClick?: () => void;
}

export default function Card({ children, className = '', gradient, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`relative bg-[#12121A] border border-[#2A2A38] rounded-2xl p-4 overflow-hidden ${
        onClick ? 'cursor-pointer active:scale-[0.98] transition-transform' : ''
      } ${className}`}
    >
      {gradient && (
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ background: gradient }}
        />
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
