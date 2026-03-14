'use client';

import { useState, useEffect, useCallback } from 'react';

export function LeaderboardTable() {
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLeaderboard = useCallback(async () => {
        try {
            const res = await fetch('/api/leaderboard');
            if (res.ok) setLeaderboard(await res.json());
        } catch {}
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchLeaderboard();
        const interval = setInterval(fetchLeaderboard, 5000);
        return () => clearInterval(interval);
    }, [fetchLeaderboard]);

    if (loading) {
        return <div className="text-center py-8 text-white/50">Loading leaderboard...</div>;
    }

    if (leaderboard.length === 0) {
        return (
            <div className="bg-white/10 rounded-lg p-6 text-center">
                <p className="text-white/60">No votes yet. The leaderboard will appear once people start voting.</p>
            </div>
        );
    }

    const hasResults = leaderboard.some((v) => v.total > 0);

    return (
        <div className="bg-white rounded-lg overflow-hidden text-neutral-900">
            <div className="px-6 py-4 border-b border-neutral-100">
                <h3 className="font-bold text-lg">Leaderboard</h3>
            </div>
            <div className="divide-y divide-neutral-100">
                {leaderboard.map((voter, index) => (
                    <div key={voter.id} className="px-6 py-3 flex items-center gap-4">
                        <span className="text-lg font-bold text-neutral-400 w-8 text-center">{index + 1}</span>
                        <span className="font-medium grow">{voter.name}</span>
                        {hasResults && (
                            <span className="font-bold text-primary-content bg-primary/20 px-3 py-1 rounded-full text-sm">
                                {voter.correct} / {voter.total}
                            </span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
