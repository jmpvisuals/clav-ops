'use client';

import { useState, useEffect } from 'react';
import { Segment, Category } from '@/lib/types';

interface SegmentModalProps {
  segment: Partial<Segment> | null;
  categories: Category[];
  onSave: (data: Partial<Segment>) => void;
  onClose: () => void;
  onAddCategory: (name: string) => void;
}

const sources = ['Original', '*Swerve', 'JMP', 'Clav', 'Team'];

export default function SegmentModal({ segment, categories, onSave, onClose, onAddCategory }: SegmentModalProps) {
  const isEdit = !!segment?.id;
  const [form, setForm] = useState({
    text: '',
    status: 'Unset' as Segment['status'],
    category: 'Other',
    size: 'Small' as Segment['size'],
    collab: false,
    source: 'Original',
    origin: '',
    scheduled_date: '',
    priority_notes: '',
    team_notes: '',
    swerve: false,
  });
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    if (segment) {
      setForm({
        text: segment.text || '',
        status: segment.status || 'Unset',
        category: segment.category || 'Other',
        size: segment.size || 'Small',
        collab: segment.collab || false,
        source: segment.source || 'Original',
        origin: segment.origin || '',
        scheduled_date: segment.scheduled_date || '',
        priority_notes: segment.priority_notes || '',
        team_notes: segment.team_notes || '',
        swerve: segment.swerve || false,
      });
    }
  }, [segment]);

  const handleSave = () => {
    if (!form.text.trim()) return;
    const swerve = form.source === '*Swerve' || form.swerve;
    onSave({
      ...(isEdit ? { id: segment!.id } : {}),
      text: form.text,
      status: form.status,
      category: form.category,
      size: form.size,
      collab: form.collab,
      source: form.source,
      origin: form.origin,
      scheduled_date: form.scheduled_date || null,
      priority_notes: form.priority_notes,
      team_notes: form.team_notes,
      swerve,
    });
  };

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      setForm({ ...form, category: newCategoryName.trim() });
      setNewCategoryName('');
      setShowNewCategory(false);
    }
  };

  const statusOptions: { value: Segment['status']; label: string; style: string; activeStyle: string }[] = [
    { value: 'Unset', label: '—', style: 'bg-[#F3F4F6] border-[#9CA3AF] text-[#6B7280]', activeStyle: 'bg-[#F3F4F6] border-[#6B7280] text-[#6B7280]' },
    { value: 'YES', label: 'YES', style: 'bg-white border-gray-200 text-gray-400', activeStyle: 'bg-[#DCFCE7] border-[#16A34A] text-[#15803D]' },
    { value: 'MAYBE', label: 'MAYBE', style: 'bg-white border-gray-200 text-gray-400', activeStyle: 'bg-[#FEF9C3] border-[#D97706] text-[#B45309]' },
    { value: 'NO', label: 'NO', style: 'bg-white border-gray-200 text-gray-400', activeStyle: 'bg-[#FEE2E2] border-[#DC2626] text-[#B91C1C]' },
  ];

  return (
    <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-[600px] max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-[17px] font-bold text-[#111] mb-5">
          {isEdit ? 'Edit Segment' : 'Add New Idea'}
        </h2>

        {/* Description */}
        <div className="mb-4">
          <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Description</label>
          <textarea
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 resize-y min-h-[80px] leading-relaxed"
            placeholder="Describe the segment idea..."
            autoFocus
          />
        </div>

        {/* Status */}
        <div className="mb-4">
          <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Status</label>
          <div className="flex gap-2">
            {statusOptions.map((s) => (
              <button
                key={s.value}
                onClick={() => setForm({ ...form, status: s.value })}
                className={`flex-1 py-2.5 rounded-lg border-2 text-center text-xs font-bold transition-all ${
                  form.status === s.value ? `${s.activeStyle} scale-[1.02]` : `${s.style} opacity-45`
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category + Size */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Category</label>
            {!showNewCategory ? (
              <select
                value={form.category}
                onChange={(e) => {
                  if (e.target.value === '__new__') {
                    setShowNewCategory(true);
                  } else {
                    setForm({ ...form, category: e.target.value });
                  }
                }}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
                <option value="__new__">+ Add new category...</option>
              </select>
            ) : (
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Category name"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                />
                <button onClick={handleAddCategory} className="px-3 py-2 bg-[#111] text-white rounded-lg text-xs font-semibold">Add</button>
                <button onClick={() => setShowNewCategory(false)} className="px-2 py-2 text-gray-400 text-sm">✕</button>
              </div>
            )}
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Size</label>
            <select
              value={form.size}
              onChange={(e) => setForm({ ...form, size: e.target.value as Segment['size'] })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 bg-white"
            >
              <option value="Small">Small</option>
              <option value="Medium">Medium</option>
              <option value="Large">Large</option>
              <option value="Mega">Mega</option>
            </select>
          </div>
        </div>

        {/* Collab + Source */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Collab?</label>
            <div className="flex gap-2">
              <button
                onClick={() => setForm({ ...form, collab: false })}
                className={`flex-1 py-2.5 rounded-lg border-2 text-xs font-bold transition-all ${
                  !form.collab ? 'bg-[#F3F4F6] border-[#6B7280] text-[#374151]' : 'bg-white border-gray-200 text-gray-400 opacity-45'
                }`}
              >
                Solo
              </button>
              <button
                onClick={() => setForm({ ...form, collab: true })}
                className={`flex-1 py-2.5 rounded-lg border-2 text-xs font-bold transition-all ${
                  form.collab ? 'bg-[#FDF2F8] border-[#9D174D] text-[#9D174D]' : 'bg-white border-gray-200 text-gray-400 opacity-45'
                }`}
              >
                Collab
              </button>
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Source</label>
            <select
              value={form.source}
              onChange={(e) => {
                const val = e.target.value;
                setForm({ ...form, source: val, swerve: val === '*Swerve' ? true : form.swerve });
              }}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 bg-white"
            >
              {sources.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Origin */}
        <div className="mb-4">
          <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Origin / Credit</label>
          <input
            type="text"
            value={form.origin}
            onChange={(e) => setForm({ ...form, origin: e.target.value })}
            placeholder="Who came up with it, what inspired it..."
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Scheduled Date */}
        <div className="mb-4">
          <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Scheduled Date</label>
          <input
            type="date"
            value={form.scheduled_date}
            onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })}
            min={new Date().toISOString().split('T')[0]}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Priority + Team Notes */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div>
            <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Priority Notes</label>
            <textarea
              value={form.priority_notes}
              onChange={(e) => setForm({ ...form, priority_notes: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 resize-y min-h-[60px]"
              placeholder="Priority context..."
            />
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">Team Notes</label>
            <textarea
              value={form.team_notes}
              onChange={(e) => setForm({ ...form, team_notes: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 resize-y min-h-[60px]"
              placeholder="Notes for the team..."
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2.5 rounded-lg bg-[#16A34A] text-white text-sm font-semibold hover:bg-[#15803D]"
          >
            {isEdit ? 'Save Changes' : 'Add Idea'}
          </button>
        </div>
      </div>
    </div>
  );
}
