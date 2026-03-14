'use server';

import { getCategories, saveCategories, deleteAllVoters, verifyAdmin } from '../lib/data';

export async function verifyAdminPassword(password) {
    return verifyAdmin(password);
}

export async function addCategory(password, name, nominees) {
    if (!verifyAdmin(password)) return { error: 'Unauthorized' };

    const categories = await getCategories();
    const id = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    if (categories.some((c) => c.id === id)) {
        return { error: 'A category with this name already exists' };
    }

    categories.push({ id, name: name.trim(), nominees, locked: false, winner: null });
    await saveCategories(categories);
    return { success: true, id };
}

export async function deleteCategory(password, categoryId) {
    if (!verifyAdmin(password)) return { error: 'Unauthorized' };

    let categories = await getCategories();
    categories = categories.filter((c) => c.id !== categoryId);
    await saveCategories(categories);
    return { success: true };
}

export async function toggleLockCategory(password, categoryId) {
    if (!verifyAdmin(password)) return { error: 'Unauthorized' };

    const categories = await getCategories();
    const category = categories.find((c) => c.id === categoryId);
    if (!category) return { error: 'Category not found' };

    category.locked = !category.locked;
    await saveCategories(categories);
    return { success: true, locked: category.locked };
}

export async function setWinner(password, categoryId, winner) {
    if (!verifyAdmin(password)) return { error: 'Unauthorized' };

    const categories = await getCategories();
    const category = categories.find((c) => c.id === categoryId);
    if (!category) return { error: 'Category not found' };

    category.winner = winner;
    category.locked = true;
    await saveCategories(categories);
    return { success: true };
}

export async function clearWinner(password, categoryId) {
    if (!verifyAdmin(password)) return { error: 'Unauthorized' };

    const categories = await getCategories();
    const category = categories.find((c) => c.id === categoryId);
    if (!category) return { error: 'Category not found' };

    category.winner = null;
    await saveCategories(categories);
    return { success: true };
}

export async function resetEvent(password) {
    if (!verifyAdmin(password)) return { error: 'Unauthorized' };

    await saveCategories([]);
    await deleteAllVoters();
    return { success: true };
}
