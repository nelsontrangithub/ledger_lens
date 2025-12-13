import { count } from 'drizzle-orm';
import { db } from './client';
import { categories } from './schema';

const DEFAULT_CATEGORIES = [
    { name: 'Meals', iconSlug: 'utensils', hexColor: '#F59E0B' }, // Amber
    { name: 'Transport', iconSlug: 'car', hexColor: '#3B82F6' }, // Blue
    { name: 'Office', iconSlug: 'briefcase', hexColor: '#6B7280' }, // Gray
    { name: 'Utilities', iconSlug: 'zap', hexColor: '#EF4444' }, // Red
    { name: 'Health', iconSlug: 'heart-pulse', hexColor: '#10B981' }, // Green
];

export async function seedDatabase() {
    try {
        const [result] = await db.select({ count: count() }).from(categories);

        if (result.count === 0) {
            console.log('Seeding categories...');
            await db.insert(categories).values(DEFAULT_CATEGORIES);
            console.log('Categories seeded.');
        }
    } catch (error) {
        console.error('Error seeding database:', error);
    }
}
