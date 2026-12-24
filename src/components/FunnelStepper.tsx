import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

interface FunnelStepperProps {
  currentStep: 1 | 2 | 3 | 4;
}

const STEPS = [
  { step: 1 as const, label: 'Fixed Tier', to: '/#pricing' },
  { step: 2 as const, label: 'Discovery Call', to: '/book' },
  { step: 3 as const, label: 'Retainer Payment', to: '/retainer' },
  { step: 4 as const, label: 'Client Portal', to: '/portal' },
];

export const FunnelStepper: React.FC<FunnelStepperProps> = ({ currentStep }) => {
  return (
    <div className="bg-white border-b border-[#E9EBED] no-print">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-4">
        <ol className="flex items-center justify-between gap-2 overflow-x-auto">
          {STEPS.map((item, idx) => {
            const isCompleted = item.step < currentStep;
            const isActive = item.step === currentStep;
            return (
              <React.Fragment key={item.step}>
                <li className="flex items-center shrink-0">
                  <Link
                    to={item.to}
                    className={`inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 transition-colors ${
                      isActive
                        ? 'bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E]'
                        : isCompleted
                        ? 'text-[#2E434D] hover:bg-[#F5F5F5]'
                        : 'text-[#7B858A] hover:text-[#2E434D]'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-[12px] font-bold inline-flex items-center justify-center ${
                        isActive
                          ? 'bg-[#DB261E] text-white'
                          : isCompleted
                          ? 'bg-[#15803D] text-white'
                          : 'bg-[#E9EBED] text-[#4B5660]'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.8]" /> : item.step}
                    </span>
                    <span className="font-heading text-[14px] sm:text-[15px] font-bold whitespace-nowrap">
                      {item.label}
                    </span>
                  </Link>
                </li>
                {idx < STEPS.length - 1 && (
                  <li
                    aria-hidden="true"
                    className={`hidden sm:block flex-1 h-[2px] rounded-full min-w-[24px] ${
                      item.step < currentStep ? 'bg-[#15803D]/50' : 'bg-[#E9EBED]'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </ol>
      </div>
    </div>
  );
};

