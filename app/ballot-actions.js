'use server';

import { getCategories, getVoter, saveVoter } from './lib/data';

export async function registerVoter(name) {
    const id = crypto.randomUUID();
    const voter = { id, name: name.trim(), votes: {} };
    await saveVoter(voter);
    return voter;
}

export async function submitVote(voterId, voterName, categoryId, nominee) {
    const categories = await getCategories();
    const category = categories.find((c) => c.id === categoryId);

    if (!category) {
        return { error: 'Category not found' };
    }

    if (category.locked) {
        return { error: 'This category is locked — no more changes allowed' };
    }

    let voter = await getVoter(voterId);
    if (!voter) {
        voter = { id: voterId, name: voterName, votes: {} };
    }

    voter.name = voterName;
    voter.votes[categoryId] = nominee;
    await saveVoter(voter);

    return { success: true };
}
