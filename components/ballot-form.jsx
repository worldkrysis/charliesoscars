'use client';

import { useState, useEffect, useCallback } from 'react';
import { submitVote, registerVoter } from '../app/ballot-actions';

export function BallotForm() {
    const [voterId, setVoterId] = useState(null);
    const [voterName, setVoterName] = useState('');
    const [nameInput, setNameInput] = useState('');
    const [categories, setCategories] = useState([]);
    const [votes, setVotes] = useState({});
    const [saving, setSaving] = useState({});
    const [registered, setRegistered] = useState(false);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem('ballot-voter');
        if (stored) {
            try {
                const { id, name } = JSON.parse(stored);
                setVoterId(id);
                setVoterName(name);
                setRegistered(true);
            } catch {
                localStorage.removeItem('ballot-voter');
            }
        }
        setLoaded(true);
    }, []);

    const fetchCategories = useCallback(async () => {
        try {
            const res = await fetch('/api/categories');
            if (res.ok) setCategories(await res.json());
        } catch {}
    }, []);

    const fetchVoterData = useCallback(async () => {
        if (!voterId) return;
        try {
            const res = await fetch(`/api/voter/${voterId}`);
            if (res.ok) {
                const data = await res.json();
                setVotes(data.votes || {});
            }
        } catch {}
    }, [voterId]);

    useEffect(() => {
        fetchCategories();
        const interval = setInterval(fetchCategories, 3000);
        return () => clearInterval(interval);
    }, [fetchCategories]);

    useEffect(() => {
        if (voterId) {
            fetchVoterData();
            const interval = setInterval(fetchVoterData, 5000);
            return () => clearInterval(interval);
        }
    }, [voterId, fetchVoterData]);

    async function handleRegister(e) {
        e.preventDefault();
        if (!nameInput.trim()) return;
        const voter = await registerVoter(nameInput.trim());
        localStorage.setItem('ballot-voter', JSON.stringify({ id: voter.id, name: voter.name }));
        setVoterId(voter.id);
        setVoterName(voter.name);
        setRegistered(true);
    }

    async function handleVote(categoryId, nominee) {
        setSaving((prev) => ({ ...prev, [categoryId]: true }));
        setVotes((prev) => ({ ...prev, [categoryId]: nominee }));
        const result = await submitVote(voterId, voterName, categoryId, nominee);
        if (result.error) {
            fetchVoterData();
        }
        setSaving((prev) => ({ ...prev, [categoryId]: false }));
    }

    function handleChangeName() {
        localStorage.removeItem('ballot-voter');
        setVoterId(null);
        setVoterName('');
        setNameInput('');
        setRegistered(false);
        setVotes({});
    }

    if (!loaded) {
        return <div className="text-center py-12 text-white/50">Loading...</div>;
    }

    if (!registered) {
        return (
            <div className="max-w-md mx-auto">
                <div className="bg-white rounded-lg p-8 text-neutral-900">
                    <h2 className="mb-2">Join the Ballot</h2>
                    <p className="text-neutral-500 mb-6">Enter your name to start making your picks.</p>
                    <form onSubmit={handleRegister} className="flex flex-col gap-4">
                        <input
                            type="text"
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            placeholder="Your name"
                            className="input"
                            required
                            autoFocus
                            maxLength={50}
                        />
                        <button type="submit" className="btn">
                            Start Voting
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    const answeredCount = Object.keys(votes).length;
    const totalCount = categories.length;
    const correctCount = categories.filter((c) => c.winner && votes[c.id] === c.winner).length;
    const revealedCount = categories.filter((c) => c.winner).length;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <p className="text-lg">
                        Voting as <strong>{voterName}</strong>
                    </p>
                    <p className="text-sm text-white/60">
                        {answeredCount} of {totalCount} answered
                        {revealedCount > 0 && ` · ${correctCount} of ${revealedCount} correct`}
                    </p>
                </div>
                <button onClick={handleChangeName} className="text-sm underline text-white/60 hover:text-white">
                    Switch player
                </button>
            </div>

            {categories.length === 0 && (
                <div className="bg-white/10 rounded-lg p-8 text-center">
                    <p className="text-white/60">No categories yet. Waiting for the host to add categories...</p>
                </div>
            )}

            {categories.map((category) => (
                <CategoryCard
                    key={category.id}
                    category={category}
                    selectedNominee={votes[category.id]}
                    onVote={handleVote}
                    isSaving={saving[category.id]}
                />
            ))}
        </div>
    );
}

function CategoryCard({ category, selectedNominee, onVote, isSaving }) {
    const isLocked = category.locked;
    const hasWinner = !!category.winner;
    const isCorrect = hasWinner && selectedNominee === category.winner;
    const hasVoted = !!selectedNominee;

    let statusEl = null;
    if (hasWinner && hasVoted) {
        statusEl = isCorrect ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-green-100 text-green-800 rounded-full">
                Correct
            </span>
        ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-red-100 text-red-800 rounded-full">
                Incorrect
            </span>
        );
    } else if (isLocked) {
        statusEl = (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-amber-100 text-amber-800 rounded-full">
                Locked
            </span>
        );
    } else if (isSaving) {
        statusEl = (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-blue-100 text-blue-800 rounded-full">
                Saving...
            </span>
        );
    } else if (hasVoted) {
        statusEl = (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-primary/20 text-secondary rounded-full">
                Voted
            </span>
        );
    }

    return (
        <div className={`bg-white rounded-lg overflow-hidden text-neutral-900 transition-opacity ${isLocked ? 'opacity-90' : ''}`}>
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between gap-4">
                <h3 className="font-bold text-lg">{category.name}</h3>
                {statusEl}
            </div>
            <div className="p-4">
                <div className="grid gap-2">
                    {category.nominees.map((nominee) => {
                        const isSelected = selectedNominee === nominee;
                        const isWinnerNominee = hasWinner && category.winner === nominee;

                        let borderClass = 'border-neutral-200';
                        let bgClass = '';

                        if (isWinnerNominee) {
                            borderClass = 'border-green-500';
                            bgClass = 'bg-green-50';
                        } else if (isSelected && hasWinner) {
                            borderClass = 'border-red-300';
                            bgClass = 'bg-red-50';
                        } else if (isSelected) {
                            borderClass = 'border-primary';
                            bgClass = 'bg-primary/5';
                        }

                        let dotClass = 'border-neutral-300';
                        if (isWinnerNominee) {
                            dotClass = 'border-green-500 bg-green-500';
                        } else if (isSelected && hasWinner) {
                            dotClass = 'border-red-400 bg-red-400';
                        } else if (isSelected) {
                            dotClass = 'border-primary bg-primary';
                        }

                        return (
                            <button
                                key={nominee}
                                onClick={() => !isLocked && onVote(category.id, nominee)}
                                disabled={isLocked}
                                className={`w-full text-left px-4 py-3 rounded-md border-2 transition-all ${borderClass} ${bgClass} ${isLocked ? 'cursor-default' : 'cursor-pointer hover:bg-neutral-50'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${dotClass}`}
                                    >
                                        {(isSelected || isWinnerNominee) && (
                                            <svg
                                                className="w-3 h-3 text-white"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth={3}
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </div>
                                    <span className={isSelected || isWinnerNominee ? 'font-semibold' : ''}>{nominee}</span>
                                    {isWinnerNominee && (
                                        <span className="ml-auto text-xs font-bold text-green-700 uppercase tracking-wide">
                                            Winner
                                        </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
