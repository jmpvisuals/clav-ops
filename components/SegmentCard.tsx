'use client';

import { Segment } from '@/lib/types';
import StatusPill from './StatusPill';

const sizeBorderColors: Record<string, string> = {
  Small: '#059669',
  Medium: '#D97706',
  Large: '#DC2626',
  Mega: '#7C3AED',
};

const sizeTagStyles: Record<string, string> = {
  Small: 'bg-[#D1FAE5] text-[#065F46]',
  Medium: 'bg-[#FEF3C7] text-[#92400E]',
  Large: 'bg-[#FEE2E2] text-[#991B1B]',
  Mega: 'bg-[#EDE9FE] text-[#5B21B6]',
};

const categoryTagStyles: Record<string, string> = {
  'Game Show': 'bg-[#EFF6FF] text-[#1E40AF]',
  'Recurring Series': 'bg-[#F0FDF4] text-[#14532D]',
  'Collab': 'bg-[#FDF2F8] text-[#9D174D]',
  'Stunt': 'bg-[#FEF2EE] text-[#9A3412]',
  'Reality / Dating': 'bg-[#F5F3FF] text-[#5B21B6]',
  'Big Production': 'bg-[#FFF1F2] text-[#9F1239]',
  'Give Back': 'bg-[#ECFDF5] text-[#065F46]',
  'Challenge': 'bg-[#FFFBEB] text-[#92400E]',
  'Operations': 'bg-[#FFF7ED] text-[#C2410C]',
  'IRL': 'bg-[#F0FDF4] text-[#14532D]',
  'Other': 'bg-[#F9FAFB] text-[#374151]',
};

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${days[dt.getDay()]} | ${months[dt.getMonth()]} ${d}`;
}

interface SegmentCardProps {
  segment: Segment;
  onStatusCycle: (id: string, currentStatus: Segment['status']) => void;
  onEdit: (segment: Segment) => void;
  onDelete: (id: string) => void;
  onToggleDone: (id: string, done: boolean) => void;
}

export default function SegmentCard({ segment, onStatusCycle, onEdit, onDelete, onToggleDone }: SegmentCardProps) {
  const borderColor = segment.swerve ? '#7C3AED' : sizeBorderColors[segment.size] || '#e8e8e6';

  return (
    <div
      className={`bg-white border border-[#e8e8e6] rounded-xl px-3.5 py-3 transition-shadow hover:shadow-md ${segment.done ? 'opacity-40' : ''}`}
      style={{ borderLeftWidth: '4px', borderLeftColor: borderColor }}
    >
      {/* Top row */}
      <div className="flex items-start gap-2">
        <StatusPill
          status={segment.status}
          onClick={() => onStatusCycle(segment.id, segment.status)}
        />
        <p className="flex-1 text-sm text-[#111] leading-relaxed">{segment.text}</p>
        <div className="flex gap-1 shrink-0 items-center">
          <button
            onClick={() => onEdit(segment)}
            className="text-[11px] px-2.5 py-0.5 rounded-full border border-gray-300 text-gray-500 hover:bg-gray-50"
          >
            Edit
          </button>
          <button
            onClick={() => onToggleDone(segment.id, !segment.done)}
            className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
              segment.done
                ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                : 'border-gray-300 text-gray-500 hover:bg-gray-50'
            }`}
          >
            {segment.done ? '✓ Done' : 'Done'}
          </button>
          <button
            onClick={() => {
              if (confirm('Delete this segment?')) onDelete(segment.id);
            }}
            className="text-gray-300 hover:text-red-600 text-lg px-1 leading-none"
          >
            ×
          </button>
        </div>
      </div>

      {/* Tags row */}
      <div className="flex gap-1.5 flex-wrap mt-2 items-center">
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${sizeTagStyles[segment.size]}`}>
          {segment.size}
        </span>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${segment.collab ? 'bg-[#FDF2F8] text-[#9D174D]' : 'bg-[#F3F4F6] text-[#6B7280]'}`}>
          {segment.collab ? 'Collab' : 'Solo'}
        </span>
        {segment.swerve && (
          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-[#EDE9FE] text-[#5B21B6]">
            *Swerve
          </span>
        )}
        {segment.category && segment.category !== 'Other' && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${categoryTagStyles[segment.category] || 'bg-[#F9FAFB] text-[#374151]'}`}>
            {segment.category}
          </span>
        )}
        {segment.scheduled_date && (
          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-[#EFF6FF] text-[#1E40AF]">
            {formatDate(segment.scheduled_date)}
          </span>
        )}
        {segment.origin && (
          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-[#FFF7ED] text-[#C2410C] italic">
            {segment.origin}
          </span>
        )}
      </div>
    </div>
  );
}
