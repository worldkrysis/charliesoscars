import { getCategories, getAllVoters } from '../../lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
    const [categories, voters] = await Promise.all([getCategories(), getAllVoters()]);

    const leaderboard = voters.map((voter) => {
        let correct = 0;
        let total = 0;

        for (const category of categories) {
            if (category.winner) {
                total++;
                if (voter.votes[category.id] === category.winner) {
                    correct++;
                }
            }
        }

        return { id: voter.id, name: voter.name, correct, total };
    });

    leaderboard.sort((a, b) => b.correct - a.correct || a.name.localeCompare(b.name));

    return Response.json(leaderboard);
}
