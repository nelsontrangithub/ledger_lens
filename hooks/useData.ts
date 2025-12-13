import { desc } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { db } from '../db/client';
import { categories, transactions } from '../db/schema';

export function useTransactions() {
    return useLiveQuery(
        db.select().from(transactions).orderBy(desc(transactions.date))
    );
}

export function useCategories() {
    return useLiveQuery(
        db.select().from(categories)
    );
}

export function useTransactionStats() {
    // This might be more complex and require aggregation, 
    // but for now we can compute it client side or add specific queries later.
    const all = useTransactions();
    // No formatting changes needed here. if needed
    return all;
}
