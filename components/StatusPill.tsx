'use client';

import { Segment } from '@/lib/types';

const statusStyles: Record<string, { bg: string; text: string; border: string }> = {
  YES:   { bg: 'bg-[#DCFCE7]', text: 'text-[#15803D]', border: 'border-[#16A34A]' },
  MAYBE: { bg: 'bg-[#FEF9C3]', text: 'text-[#92400E]', border: 'border-[#D97706]' },
  NO:    { bg: 'bg-[#FEE2E2]', text: 'text-[#B91C1C]', border: 'border-[#DC2626]' },
  Unset: { bg: 'bg-[#F3F4F6]', text: 'text-[#6B7280]', border: 'border-[#E0E0E0]' },
};

const statusCycle: Segment['status'][] = ['Unset', 'YES', 'MAYBE', 'NO'];

interface StatusPillProps {
  status: Segment['status'];
  onClick: () => void;
}

export default function StatusPill({ status, onClick }: StatusPillProps) {
  const s = statusStyles[status];
  return (
    <button
      onClick={onClick}
      className={`${s.bg} ${s.text} ${s.border} border-[1.5px] rounded-lg px-2.5 py-1 text-[11px] font-bold min-w-[66px] text-center transition-all hover:opacity-80 shrink-0`}
    >
      {status === 'Unset' ? '—' : status}
    </button>
  );
}

export { statusCycle };
