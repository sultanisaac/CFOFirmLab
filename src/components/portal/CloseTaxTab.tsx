import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock, Landmark } from 'lucide-react';
import { formatShortDate } from '../../lib/api';
import type { CloseStep, TaxMilestone } from '../../types';

interface CloseTaxTabProps {
  closeSla: string;
  closeSteps: CloseStep[];
  taxCalendar: TaxMilestone[];
}

export const CloseTaxTab: React.FC<CloseTaxTabProps> = ({
  closeSla,
  closeSteps,
  taxCalendar,
}) => {
  const [selectedStepId, setSelectedStepId] = useState<string>(closeSteps[0]?.id || '');

  const completedCount = closeSteps.filter((s) => s.status === 'Completed').length;
  const pct = closeSteps.length ? Math.round((completedCount / closeSteps.length) * 100) : 0;

  const badgeStyle = (status: string) => {
    if (status === 'Completed' || status === 'Verified' || status === 'Filed') {
      return 'bg-[#DCFCE7] text-[#15803D]';
    }
    if (status === 'In Progress' || status === 'Under Review' || status === 'Prepared' || status === 'In Prep') {
      return 'bg-[#FEF3C7] text-[#B45309]';
    }
    if (status === 'Scheduled' || status === 'On Track') {
      return 'bg-[#EDF2F7] text-[#2E434D]';
    }
    return 'bg-[#FFF0F2] text-[#DB261E]';
  };

  return (
    <div className="space-y-6">
      {/* Monthly Close Progress (Day 1 -> Day 5) */}
      <div className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
              GUARANTEED {closeSla.toUpperCase()} CLOSE TRACKER
            </div>
            <h2 className="font-heading text-[24px] font-bold text-[#2E434D]">
              Monthly Accrual Close Progress
            </h2>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-hero text-[22px] font-extrabold text-[#15803D]">{pct}%</span>
            <span className="text-[13px] font-semibold text-[#7B858A]">
              ({completedCount} of {closeSteps.length} steps complete)
            </span>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="h-3 rounded-full bg-[#F5F5F5] overflow-hidden mb-6 border border-[#EEEEEE]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#101E32] via-[#DB261E] to-[#15803D] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* 5 Step Rows */}
        <div className="space-y-3">
          {closeSteps.map((step) => {
            const expanded = selectedStepId === step.id;
            const isDone = step.status === 'Completed';
            return (
              <div
                key={step.id}
                onClick={() => setSelectedStepId(expanded ? '' : step.id)}
                className={`rounded-[15px] border p-4 cursor-pointer transition-all ${
                  expanded
                    ? 'border-[#DB261E]/50 bg-[#FFF9F9]'
                    : 'border-[#E9EBED] bg-[#F7F7F7]/70 hover:bg-white'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 ${
                        isDone ? 'bg-[#15803D] text-white' : 'bg-white border border-[#E9EBED] text-[#DB261E]'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-extrabold uppercase text-[#DB261E]">
                          {step.day}
                        </span>
                        <span className="font-heading text-[17px] font-bold text-[#101E32]">
                          {step.title}
                        </span>
                      </div>
                      <div className="text-[12.5px] text-[#7B858A]">
                        Owner: <strong>{step.owner}</strong> · {step.completedAt}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-[12px] font-extrabold ${badgeStyle(
                      step.status
                    )}`}
                  >
                    {step.status}
                  </span>
                </div>

                <p className="mt-2.5 pl-12 text-[14px] text-[#4B5660] leading-relaxed">
                  {step.note}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tax & Compliance Calendar */}
      <div className="bg-white rounded-[18px] border border-[#E9EBED] p-6 shadow-[0_8px_22px_rgba(46,67,77,0.04)]">
        <div className="flex items-center gap-2.5 mb-5">
          <span className="w-10 h-10 rounded-[12px] blush-icon-tile text-[#DB261E] inline-flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-heading text-[22px] font-bold text-[#2E434D]">
              Tax &amp; Compliance Calendar
            </h2>
            <p className="text-[13.5px] text-[#7B858A]">
              Proactive federal, state, and contractor filing milestones tracked by your Tax CPA
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {taxCalendar.map((item) => (
            <div
              key={item.id}
              className="rounded-[16px] border border-[#E9EBED] bg-[#F8FAFD] p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#2E434D]">
                    <CalendarCheck className="w-4 h-4 text-[#DB261E]" />
                    Due {formatShortDate(item.dueDate)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${badgeStyle(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-2 font-heading text-[18px] font-bold text-[#101E32]">
                  {item.title}
                </h3>
                <div className="text-[12.5px] font-semibold text-[#7B858A] mt-0.5">
                  {item.jurisdiction} · Est. Amount:{' '}
                  <strong className="text-[#2E434D]">{item.estimatedAmount}</strong>
                </div>
                <p className="mt-2.5 text-[13.5px] text-[#4B5660] leading-relaxed">{item.notes}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

