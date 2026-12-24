import React from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { BrandMark } from '../BrandMark';
import { formatCurrency, formatShortDate } from '../../lib/api';
import type { CurrencyCode, InvoiceRecord } from '../../types';

interface InvoiceReceiptModalProps {
  invoice: InvoiceRecord;
  companyName: string;
  clientEmail: string;
  currency?: CurrencyCode;
  onClose: () => void;
}

export const InvoiceReceiptModal: React.FC<InvoiceReceiptModalProps> = ({
  invoice,
  companyName,
  clientEmail,
  currency,
  onClose,
}) => {
  const activeCurrency: CurrencyCode = invoice.currency || currency || 'IDR';
  return (
    <div className="fixed inset-0 z-50 bg-[#101E32]/45 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-[20px] max-w-2xl w-full border border-[#E9EBED] shadow-2xl overflow-hidden my-4 sm:my-6">
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#E9EBED] flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFD]">
          <BrandMark size="sm" />
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-pill btn-header-solid text-[13px] py-2 px-3.5"
            >
              <Printer className="w-4 h-4" />
              Print / Save Receipt
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="w-9 h-9 rounded-full border border-[#E9EBED] bg-white text-[#4B5660] hover:text-[#DB261E] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-7 space-y-5 sm:space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[12px] font-extrabold uppercase tracking-wider text-[#DB261E]">
                Retainer Invoice Receipt
              </div>
              <h2 className="mt-1 font-heading text-[21px] sm:text-[24px] font-bold text-[#101E32]">
                Invoice {invoice.id}
              </h2>
              <div className="text-[13.5px] text-[#4B5660] mt-0.5">
                Date Issued: {formatShortDate(invoice.date)}
                {invoice.externalId ? ` · Ref: ${invoice.externalId}` : ''}
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-extrabold ${
                String(invoice.status).toUpperCase() === 'PAID'
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : String(invoice.status).toUpperCase() === 'PENDING'
                  ? 'bg-[#FEF3C7] text-[#B45309]'
                  : 'bg-[#FFF0F2] text-[#DB261E]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {invoice.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-[14px] bg-[#F7F7F7] border border-[#EEEEEE] p-4 text-[14px]">
            <div>
              <div className="text-[11.5px] font-extrabold uppercase text-[#7B858A]">Billed To</div>
              <div className="font-bold text-[#101E32] mt-0.5">{companyName}</div>
              <div className="text-[#4B5660]">{clientEmail}</div>
            </div>
            <div>
              <div className="text-[11.5px] font-extrabold uppercase text-[#7B858A]">
                Payment Method
              </div>
              <div className="font-bold text-[#101E32] mt-0.5">{invoice.paymentMethod}</div>
              <div className="text-[#4B5660] capitalize">{invoice.billing} Fixed Retainer</div>
            </div>
          </div>

          <div className="border border-[#E9EBED] rounded-[14px] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F5F5] border-b border-[#E9EBED] text-[12px] font-extrabold uppercase text-[#2E434D]">
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lineItems.map((item) => (
                  <tr key={item.label} className="border-b border-[#F1F3F5] text-[14px]">
                    <td className="py-3.5 px-4 text-[#2E434D] font-medium">{item.label}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#101E32] whitespace-nowrap">
                      {formatCurrency(item.amount, false, activeCurrency)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#FFF9F9]">
                  <td className="py-3.5 px-4 font-heading text-[16px] font-bold text-[#101E32]">
                    Total Amount
                  </td>
                  <td className="py-3.5 px-4 text-right font-hero text-[18px] sm:text-[20px] font-extrabold text-[#DB261E] whitespace-nowrap">
                    {formatCurrency(invoice.amount, false, activeCurrency)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="text-[12.5px] text-[#7B858A] text-center">
            CFOFirmLab Advisory LLC · 350 Fifth Ave, Suite 4100, New York, NY · advisory@cfofirmlab.com
          </div>
        </div>
      </div>
    </div>
  );
};

