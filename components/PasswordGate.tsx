'use client';

import { useState } from 'react';

interface PasswordGateProps {
  onAuthenticated: () => void;
  onCancel: () => void;
}

export default function PasswordGate({ onAuthenticated, onCancel }: PasswordGateProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      localStorage.setItem('clav-ops-auth', 'true');
      onAuthenticated();
    } else {
      setError('Wrong password');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <h2 className="text-lg font-bold text-[#111] mb-1">🔒 Enter Password</h2>
        <p className="text-sm text-gray-500 mb-4">Required to add or edit segments.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 mb-2"
            autoFocus
          />
          {error && <p className="text-red-500 text-xs mb-2">{error}</p>}
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 rounded-lg bg-[#1A1A2E] text-white text-sm font-semibold hover:bg-[#2a2a4e] disabled:opacity-50"
            >
              {loading ? '...' : 'Unlock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
