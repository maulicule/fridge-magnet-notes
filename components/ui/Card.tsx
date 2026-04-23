// Card component with SMEG aesthetic
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`bg-accent rounded-2xl shadow-lg p-6 ${className}`}>
      {children}
    </div>
  );
}
