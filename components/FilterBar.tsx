'use client';

import { StatusFilter, SizeFilter, SortOption } from '@/lib/types';

interface FilterBarProps {
  statusFilter: StatusFilter;
  sizeFilter: SizeFilter;
  sortOption: SortOption;
  onStatusFilter: (f: StatusFilter) => void;
  onSizeFilter: (f: SizeFilter) => void;
  onSort: (s: SortOption) => void;
}

const statusFilters: { label: string; value: StatusFilter; className?: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'YES', value: 'YES', className: 'yes' },
  { label: 'MAYBE', value: 'MAYBE', className: 'maybe' },
  { label: 'NO', value: 'NO', className: 'no' },
  { label: 'Unset', value: 'Unset' },
  { label: '*Swerve', value: 'swerve' },
  { label: 'Collab', value: 'collab' },
  { label: 'Solo', value: 'solo' },
];

const sizeFilters: { label: string; value: SizeFilter; color?: string }[] = [
  { label: 'All Sizes', value: 'all' },
  { label: 'Small', value: 'Small', color: '#059669' },
  { label: 'Medium', value: 'Medium', color: '#D97706' },
  { label: 'Large', value: 'Large', color: '#DC2626' },
  { label: 'Mega', value: 'Mega', color: '#7C3AED' },
];

const sortOptions: { label: string; value: SortOption }[] = [
  { label: 'Default', value: 'default' },
  { label: 'Status (Yes first)', value: 'status' },
  { label: 'Size ↑', value: 'size_asc' },
  { label: 'Size ↓', value: 'size_desc' },
  { label: 'Date ↑', value: 'date_asc' },
  { label: 'Collabs first', value: 'collabs' },
];

function activeClass(active: boolean, variant?: string) {
  if (!active) return 'bg-white text-[#555] border-gray-300 hover:border-gray-400';
  if (variant === 'yes') return 'bg-[#DCFCE7] border-[#16A34A] text-[#15803D] font-bold';
  if (variant === 'maybe') return 'bg-[#FEF9C3] border-[#D97706] text-[#B45309] font-bold';
  if (variant === 'no') return 'bg-[#FEE2E2] border-[#DC2626] text-[#B91C1C] font-bold';
  return 'bg-[#111] text-white border-[#111]';
}

export default function FilterBar({
  statusFilter, sizeFilter, sortOption,
  onStatusFilter, onSizeFilter, onSort,
}: FilterBarProps) {
  return (
    <div className="bg-white border-b border-[#e8e8e6] px-4 md:px-6 py-3 space-y-2">
      {/* Status filters */}
      <div className="flex gap-1.5 flex-wrap items-center">
        <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold mr-1">Status</span>
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => onStatusFilter(f.value)}
            className={`px-3 py-0.5 rounded-full border text-[11px] font-medium transition-all ${activeClass(statusFilter === f.value, f.className)}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Size filters + Sort */}
      <div className="flex gap-1.5 flex-wrap items-center">
        <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold mr-1">Size</span>
        {sizeFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => onSizeFilter(f.value)}
            className={`px-3 py-0.5 rounded-full border text-[11px] font-medium transition-all ${
              sizeFilter === f.value && f.color
                ? `text-white border-[${f.color}]`
                : sizeFilter === f.value
                ? 'bg-[#111] text-white border-[#111]'
                : 'bg-white text-[#555] border-gray-300 hover:border-gray-400'
            }`}
            style={sizeFilter === f.value && f.color ? { backgroundColor: f.color, borderColor: f.color } : {}}
          >
            {f.label}
          </button>
        ))}

        <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold ml-4 mr-1">Sort</span>
        {sortOptions.map((s) => (
          <button
            key={s.value}
            onClick={() => onSort(s.value)}
            className={`px-3 py-0.5 rounded-md border text-[11px] font-medium transition-all ${
              sortOption === s.value
                ? 'bg-[#111] text-white border-[#111]'
                : 'bg-white text-[#555] border-gray-300 hover:border-gray-400'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
