import { BallotForm } from 'components/ballot-form';
import { LeaderboardTable } from 'components/leaderboard-table';

export const metadata = {
    title: 'The Charlies — Live Ballot'
};

export default function Page() {
    return (
        <div className="flex flex-col gap-12">
            <section className="text-center">
                <h1 className="mb-3">The Charlies</h1>
                <p className="text-lg text-white/70">Make your picks before each category locks. Most correct guesses wins!</p>
            </section>

            <section>
                <BallotForm />
            </section>

            <section>
                <LeaderboardTable />
            </section>
        </div>
    );
}
