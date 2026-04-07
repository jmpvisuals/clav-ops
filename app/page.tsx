'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Segment, Category, StatusFilter, SizeFilter, SortOption } from '@/lib/types';
import SegmentCard from '@/components/SegmentCard';
import SegmentModal from '@/components/SegmentModal';
import FilterBar from '@/components/FilterBar';
import PasswordGate from '@/components/PasswordGate';

const statusCycle: Segment['status'][] = ['Unset', 'YES', 'MAYBE', 'NO'];
const sizeOrder: Record<string, number> = { Small: 0, Medium: 1, Large: 2, Mega: 3 };
const statusOrder: Record<string, number> = { YES: 0, MAYBE: 1, Unset: 2, NO: 3 };

export default function Home() {
  const [segments, setSegments] = useState<Segment[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>('all');
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [modalSegment, setModalSegment] = useState<Partial<Segment> | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showPasswordGate, setShowPasswordGate] = useState(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  useEffect(() => {
    const auth = localStorage.getItem('clav-ops-auth');
    if (auth === 'true') setIsAuthenticated(true);
  }, []);

  useEffect(() => {
    fetchSegments();
    fetchCategories();

    const channel = supabase
      .channel('segments-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'segments' }, () => {
        fetchSegments();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchSegments = async () => {
    const { data } = await supabase
      .from('segments')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (data) setSegments(data as Segment[]);
    setLoading(false);
  };

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*').order('name');
    if (data) setCategories(data as Category[]);
  };

  const requireAuth = useCallback((action: () => void) => {
    if (isAuthenticated) {
      action();
    } else {
      setPendingAction(() => action);
      setShowPasswordGate(true);
    }
  }, [isAuthenticated]);

  const handleAuthenticated = () => {
    setIsAuthenticated(true);
    setShowPasswordGate(false);
    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleStatusCycle = async (id: string, currentStatus: Segment['status']) => {
    requireAuth(async () => {
      const idx = statusCycle.indexOf(currentStatus);
      const next = statusCycle[(idx + 1) % statusCycle.length];
      await supabase.from('segments').update({ status: next }).eq('id', id);
      setSegments((prev) => prev.map((s) => s.id === id ? { ...s, status: next } : s));
    });
  };

  const handleToggleDone = async (id: string, done: boolean) => {
    requireAuth(async () => {
      await supabase.from('segments').update({ done }).eq('id', id);
      setSegments((prev) => prev.map((s) => s.id === id ? { ...s, done } : s));
    });
  };

  const handleDelete = async (id: string) => {
    requireAuth(async () => {
      await supabase.from('segments').delete().eq('id', id);
      setSegments((prev) => prev.filter((s) => s.id !== id));
    });
  };

  const handleSave = async (data: Partial<Segment>) => {
    if (data.id) {
      const { id, ...updates } = data;
      await supabase.from('segments').update(updates).eq('id', id);
      setSegments((prev) => prev.map((s) => s.id === id ? { ...s, ...updates } as Segment : s));
    } else {
      const { data: created } = await supabase.from('segments').insert([data]).select().single();
      if (created) setSegments((prev) => [...prev, created as Segment]);
    }
    setShowModal(false);
    setModalSegment(null);
  };

  const handleAddCategory = async (name: string) => {
    const { data } = await supabase.from('categories').insert([{ name }]).select().single();
    if (data) setCategories((prev) => [...prev, data as Category]);
  };

  const filtered = useMemo(() => {
    let result = segments.filter((s) => !s.done);
    switch (statusFilter) {
      case 'YES': result = result.filter((s) => s.status === 'YES'); break;
      case 'MAYBE': result = result.filter((s) => s.status === 'MAYBE'); break;
      case 'NO': result = result.filter((s) => s.status === 'NO'); break;
      case 'Unset': result = result.filter((s) => s.status === 'Unset' || !s.status); break;
      case 'swerve': result = result.filter((s) => s.swerve); break;
      case 'collab': result = result.filter((s) => s.collab); break;
      case 'solo': result = result.filter((s) => !s.collab); break;
    }
    if (sizeFilter !== 'all') {
      result = result.filter((s) => s.size === sizeFilter);
    }
    return result;
  }, [segments, statusFilter, sizeFilter]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    switch (sortOption) {
      case 'status':
        arr.sort((a, b) => (statusOrder[a.status] ?? 2) - (statusOrder[b.status] ?? 2));
        break;
      case 'size_asc':
        arr.sort((a, b) => (sizeOrder[a.size] ?? 0) - (sizeOrder[b.size] ?? 0));
        break;
      case 'size_desc':
        arr.sort((a, b) => (sizeOrder[b.size] ?? 0) - (sizeOrder[a.size] ?? 0));
        break;
      case 'date_asc':
        arr.sort((a, b) => {
          if (!a.scheduled_date) return 1;
          if (!b.scheduled_date) return -1;
          return a.scheduled_date.localeCompare(b.scheduled_date);
        });
        break;
      case 'collabs':
        arr.sort((a, b) => (b.collab ? 1 : 0) - (a.collab ? 1 : 0));
        break;
    }
    return arr;
  }, [filtered, sortOption]);

  const totalCount = segments.filter((s) => !s.done).length;
  const yesCount = segments.filter((s) => s.status === 'YES' && !s.done).length;
  const maybeCount = segments.filter((s) => s.status === 'MAYBE' && !s.done).length;

  const handleLogout = () => {
    localStorage.removeItem('clav-ops-auth');
    setIsAuthenticated(false);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-[#1A1A2E] px-4 md:px-6 py-4 flex items-center justify-between flex-wrap gap-2.5">
        <div>
          <h1 className="text-xl font-bold text-white tracking-wider">CLAV OPS</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {totalCount} total &nbsp;·&nbsp; <span className="text-green-400">{yesCount} YES</span> &nbsp;·&nbsp; <span className="text-yellow-400">{maybeCount} MAYBE</span>
          </p>
        </div>
        <div className="flex gap-2 items-center">
          <button
            onClick={() => isAuthenticated ? handleLogout() : setShowPasswordGate(true)}
            className="px-3 py-2 rounded-lg text-xs text-gray-300 border border-white/20 hover:bg-white/10"
            title={isAuthenticated ? 'Logged in — click to lock' : 'Click to unlock editing'}
          >
            {isAuthenticated ? '🔓' : '🔒'}
          </button>
          <button
            onClick={() => requireAuth(() => { setModalSegment({}); setShowModal(true); })}
            className="px-4 py-2 bg-[#16A34A] text-white rounded-lg text-[13px] font-semibold hover:bg-[#15803D]"
          >
            + Add Idea
          </button>
        </div>
      </header>

      {/* Notice */}
      <div className="bg-[#FFF8ED] border-l-4 border-[#F59E0B] px-4 md:px-6 py-2.5 text-xs text-[#92400E] font-medium">
        ★ All segments are host-forward — Clav drives with questions, reactions, and real interactions throughout every segment.
      </div>

      <FilterBar
        statusFilter={statusFilter}
        sizeFilter={sizeFilter}
        sortOption={sortOption}
        onStatusFilter={setStatusFilter}
        onSizeFilter={setSizeFilter}
        onSort={setSortOption}
      />

      <main className="px-4 md:px-6 py-4 max-w-[1100px] mx-auto">
        <p className="text-xs text-gray-400 mb-3">
          Showing {sorted.length} of {totalCount} ideas
        </p>

        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading...</div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-lg mb-1">No segments found</p>
            <p className="text-sm">Try adjusting your filters or add a new idea.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {sorted.map((seg) => (
              <SegmentCard
                key={seg.id}
                segment={seg}
                onStatusCycle={handleStatusCycle}
                onEdit={(s) => requireAuth(() => { setModalSegment(s); setShowModal(true); })}
                onDelete={(id) => handleDelete(id)}
                onToggleDone={handleToggleDone}
              />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <SegmentModal
          segment={modalSegment}
          categories={categories}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setModalSegment(null); }}
          onAddCategory={handleAddCategory}
        />
      )}
      {showPasswordGate && (
        <PasswordGate
          onAuthenticated={handleAuthenticated}
          onCancel={() => { setShowPasswordGate(false); setPendingAction(null); }}
        />
      )}
    </div>
  );
}
