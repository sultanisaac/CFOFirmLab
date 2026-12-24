'use client';

import React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

interface FunnelStepperProps {
  currentStep: 1 | 2 | 3 | 4;
}

export const FunnelStepper: React.FC<FunnelStepperProps> = ({ currentStep }) => {
  const { isId } = useLanguage();

  const steps = isId
    ? [
        { step: 1 as const, label: 'Paket Tetap', short: 'Paket', to: '/#pricing' },
        { step: 2 as const, label: 'Konsultasi', short: 'Jadwal', to: '/book' },
        { step: 3 as const, label: 'Pembayaran Retainer', short: 'Retainer', to: '/retainer' },
        { step: 4 as const, label: 'Portal Klien', short: 'Portal', to: '/portal' },
      ]
    : [
        { step: 1 as const, label: 'Fixed Tier', short: 'Tier', to: '/#pricing' },
        { step: 2 as const, label: 'Discovery Call', short: 'Call', to: '/book' },
        { step: 3 as const, label: 'Retainer Payment', short: 'Retainer', to: '/retainer' },
        { step: 4 as const, label: 'Client Portal', short: 'Portal', to: '/portal' },
      ];

  return (
    <div className="bg-white border-b border-[#E9EBED] no-print">
      <div className="max-w-[1140px] mx-auto px-3 sm:px-6 py-3 sm:py-4">
        <ol className="grid grid-cols-4 sm:flex sm:items-center sm:justify-between gap-1.5 sm:gap-2">
          {steps.map((item, idx) => {
            const isCompleted = item.step < currentStep;
            const isActive = item.step === currentStep;
            return (
              <React.Fragment key={item.step}>
                <li className="flex items-center justify-center sm:justify-start min-w-0">
                  <Link
                    href={item.to}
                    className={`inline-flex flex-col sm:flex-row items-center gap-1 sm:gap-2.5 rounded-[12px] sm:rounded-full px-2 sm:px-3.5 py-1.5 transition-colors w-full sm:w-auto justify-center ${
                      isActive
                        ? 'bg-[#FFF0F2] border border-[#FFE3E6] text-[#DB261E]'
                        : isCompleted
                        ? 'text-[#2E434D] hover:bg-[#F5F5F5]'
                        : 'text-[#7B858A] hover:text-[#2E434D]'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-[12px] font-bold inline-flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-[#DB261E] text-white'
                          : isCompleted
                          ? 'bg-[#15803D] text-white'
                          : 'bg-[#E9EBED] text-[#4B5660]'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.8]" /> : item.step}
                    </span>
                    <span className="font-heading text-[12px] sm:text-[15px] font-bold truncate">
                      <span className="sm:hidden">{item.short}</span>
                      <span className="hidden sm:inline">{item.label}</span>
                    </span>
                  </Link>
                </li>
                {idx < steps.length - 1 && (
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
