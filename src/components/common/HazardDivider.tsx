import React from 'react';

interface HazardDividerProps {
  variant?: 'heat' | 'coolant';
  height?: string;
  className?: string;
}

export const HazardDivider: React.FC<HazardDividerProps> = ({
  variant = 'heat',
  height = 'h-1.5',
  className = '',
}) => {
  return (
    <div
      className={`w-full ${height} rounded-full overflow-hidden opacity-85 border border-[#262E38] ${
        variant === 'coolant' ? 'hazard-stripe-coolant' : 'hazard-stripe'
      } ${className}`}
    />
  );
};
