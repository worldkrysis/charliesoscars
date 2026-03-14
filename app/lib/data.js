import { getStore } from '@netlify/blobs';

function categoriesStore() {
    return getStore({ name: 'ballot-categories', consistency: 'strong' });
}

function votesStore() {
    return getStore({ name: 'ballot-votes', consistency: 'strong' });
}

export async function getCategories() {
    try {
        const store = categoriesStore();
        const data = await store.get('all', { type: 'json' });
        return data || [];
    } catch {
        return [];
    }
}

export async function saveCategories(categories) {
    const store = categoriesStore();
    await store.setJSON('all', categories);
}

export async function getVoter(id) {
    try {
        const store = votesStore();
        const data = await store.get(id, { type: 'json' });
        return data;
    } catch {
        return null;
    }
}

export async function saveVoter(voter) {
    const store = votesStore();
    await store.setJSON(voter.id, voter);
}

export async function getAllVoters() {
    try {
        const store = votesStore();
        const { blobs } = await store.list();
        const voters = await Promise.all(blobs.map(({ key }) => store.get(key, { type: 'json' })));
        return voters.filter(Boolean);
    } catch {
        return [];
    }
}

export async function deleteAllVoters() {
    const store = votesStore();
    const { blobs } = await store.list();
    await Promise.all(blobs.map(({ key }) => store.delete(key)));
}

export function verifyAdmin(password) {
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin';
    return password === adminPassword;
}
