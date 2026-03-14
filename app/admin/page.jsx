import { AdminPanel } from 'components/admin-panel';

export const metadata = {
    title: 'Admin — The Charlies'
};

export default function AdminPage() {
    return (
        <div className="flex flex-col gap-8">
            <section>
                <h1 className="mb-2">Admin Dashboard</h1>
                <p className="text-white/70">Manage categories, lock voting, and reveal winners.</p>
            </section>

            <section>
                <AdminPanel />
            </section>
        </div>
    );
}
