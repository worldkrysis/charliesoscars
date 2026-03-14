'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    verifyAdminPassword,
    addCategory,
    deleteCategory,
    toggleLockCategory,
    setWinner,
    clearWinner,
    resetEvent
} from '../app/admin/admin-actions';

export function AdminPanel() {
    const [password, setPassword] = useState('');
    const [authenticated, setAuthenticated] = useState(false);
    const [categories, setCategories] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    const [error, setError] = useState('');
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newNominees, setNewNominees] = useState('');
    const [showReset, setShowReset] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const [catRes, lbRes] = await Promise.all([fetch('/api/categories'), fetch('/api/leaderboard')]);
            if (catRes.ok) setCategories(await catRes.json());
            if (lbRes.ok) setLeaderboard(await lbRes.json());
        } catch {}
    }, []);

    useEffect(() => {
        if (authenticated) {
            fetchData();
            const interval = setInterval(fetchData, 3000);
            return () => clearInterval(interval);
        }
    }, [authenticated, fetchData]);

    async function handleLogin(e) {
        e.preventDefault();
        const valid = await verifyAdminPassword(password);
        if (valid) {
            setAuthenticated(true);
            setError('');
        } else {
            setError('Invalid password');
        }
    }

    async function handleAddCategory(e) {
        e.preventDefault();
        const nominees = newNominees
            .split(',')
            .map((n) => n.trim())
            .filter(Boolean);
        if (nominees.length < 2) {
            setError('Add at least 2 nominees (comma-separated)');
            return;
        }
        const result = await addCategory(password, newCategoryName.trim(), nominees);
        if (result.error) {
            setError(result.error);
        } else {
            setNewCategoryName('');
            setNewNominees('');
            setError('');
            fetchData();
        }
    }

    async function handleToggleLock(categoryId) {
        const result = await toggleLockCategory(password, categoryId);
        if (result.error) setError(result.error);
        else fetchData();
    }

    async function handleSetWinner(categoryId, winner) {
        const result = await setWinner(password, categoryId, winner);
        if (result.error) setError(result.error);
        else fetchData();
    }

    async function handleClearWinner(categoryId) {
        const result = await clearWinner(password, categoryId);
        if (result.error) setError(result.error);
        else fetchData();
    }

    async function handleDelete(categoryId, categoryName) {
        if (!confirm(`Delete "${categoryName}"? This cannot be undone.`)) return;
        const result = await deleteCategory(password, categoryId);
        if (result.error) setError(result.error);
        else fetchData();
    }

    async function handleReset() {
        const result = await resetEvent(password);
        if (result.error) setError(result.error);
        else {
            setShowReset(false);
            fetchData();
        }
    }

    if (!authenticated) {
        return (
            <div className="max-w-md mx-auto">
                <div className="bg-white rounded-lg p-8 text-neutral-900">
                    <h2 className="mb-2">Admin Login</h2>
                    <p className="text-neutral-500 mb-6">Enter the admin password to manage the event.</p>
                    {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
                    <form onSubmit={handleLogin} className="flex flex-col gap-4">
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Admin password"
                            className="input"
                            required
                            autoFocus
                        />
                        <button type="submit" className="btn">
                            Log In
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    const hasResults = leaderboard.some((v) => v.total > 0);

    return (
        <div className="flex flex-col gap-8">
            {error && (
                <div className="bg-red-100 text-red-800 px-4 py-3 rounded-lg text-sm">
                    {error}
                    <button onClick={() => setError('')} className="ml-2 font-bold">
                        Dismiss
                    </button>
                </div>
            )}

            {/* Add Category */}
            <div className="bg-white rounded-lg p-6 text-neutral-900">
                <h3 className="font-bold text-lg mb-4">Add Category</h3>
                <form onSubmit={handleAddCategory} className="flex flex-col gap-3">
                    <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="Category name (e.g. Best Picture)"
                        className="input"
                        required
                    />
                    <input
                        type="text"
                        value={newNominees}
                        onChange={(e) => setNewNominees(e.target.value)}
                        placeholder="Nominees, comma-separated (e.g. Film A, Film B, Film C)"
                        className="input"
                        required
                    />
                    <button type="submit" className="btn self-start">
                        Add Category
                    </button>
                </form>
            </div>

            {/* Categories List */}
            {categories.length > 0 && (
                <div className="flex flex-col gap-4">
                    <h3 className="font-bold text-xl">Categories ({categories.length})</h3>
                    {categories.map((category) => (
                        <AdminCategoryCard
                            key={category.id}
                            category={category}
                            onToggleLock={handleToggleLock}
                            onSetWinner={handleSetWinner}
                            onClearWinner={handleClearWinner}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}

            {/* Leaderboard */}
            {leaderboard.length > 0 && (
                <div className="bg-white rounded-lg overflow-hidden text-neutral-900">
                    <div className="px-6 py-4 border-b border-neutral-100">
                        <h3 className="font-bold text-lg">
                            Leaderboard ({leaderboard.length} {leaderboard.length === 1 ? 'voter' : 'voters'})
                        </h3>
                    </div>
                    <div className="divide-y divide-neutral-100">
                        {leaderboard.map((voter, index) => (
                            <div key={voter.id} className="px-6 py-3 flex items-center gap-4">
                                <span className="text-lg font-bold text-neutral-400 w-8 text-center">{index + 1}</span>
                                <span className="font-medium grow">{voter.name}</span>
                                {hasResults && (
                                    <span className="font-bold bg-neutral-100 px-3 py-1 rounded-full text-sm">
                                        {voter.correct} / {voter.total}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Reset */}
            <div className="border border-white/20 rounded-lg p-6">
                {!showReset ? (
                    <button onClick={() => setShowReset(true)} className="text-sm text-white/50 hover:text-white underline">
                        Reset entire event...
                    </button>
                ) : (
                    <div className="flex flex-col gap-3">
                        <p className="text-sm text-red-300">
                            This will delete all categories and all votes. This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={handleReset} className="btn bg-red-600 hover:bg-red-700 text-white text-sm">
                                Confirm Reset
                            </button>
                            <button onClick={() => setShowReset(false)} className="btn bg-neutral-600 hover:bg-neutral-500 text-white text-sm">
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function AdminCategoryCard({ category, onToggleLock, onSetWinner, onClearWinner, onDelete }) {
    const [winnerSelect, setWinnerSelect] = useState('');

    return (
        <div className="bg-white rounded-lg overflow-hidden text-neutral-900">
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                    <h4 className="font-bold">{category.name}</h4>
                    {category.locked && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold bg-amber-100 text-amber-800 rounded-full">
                            Locked
                        </span>
                    )}
                    {category.winner && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold bg-green-100 text-green-800 rounded-full">
                            Winner: {category.winner}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onToggleLock(category.id)}
                        className={`text-xs font-bold px-3 py-1.5 rounded ${
                            category.locked
                                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                        }`}
                    >
                        {category.locked ? 'Unlock' : 'Lock'}
                    </button>
                    <button
                        onClick={() => onDelete(category.id, category.name)}
                        className="text-xs font-bold px-3 py-1.5 rounded bg-red-50 text-red-700 hover:bg-red-100"
                    >
                        Delete
                    </button>
                </div>
            </div>
            <div className="px-6 py-4">
                <p className="text-sm text-neutral-500 mb-3">
                    Nominees: {category.nominees.join(', ')}
                </p>
                {!category.winner ? (
                    <div className="flex items-center gap-2 flex-wrap">
                        <select
                            value={winnerSelect}
                            onChange={(e) => setWinnerSelect(e.target.value)}
                            className="input text-sm py-2"
                        >
                            <option value="">Select winner...</option>
                            {category.nominees.map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={() => {
                                if (winnerSelect) onSetWinner(category.id, winnerSelect);
                            }}
                            disabled={!winnerSelect}
                            className="btn text-sm py-2"
                        >
                            Set Winner
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => onClearWinner(category.id)}
                        className="text-xs text-neutral-500 underline hover:text-neutral-700"
                    >
                        Clear winner
                    </button>
                )}
            </div>
        </div>
    );
}
