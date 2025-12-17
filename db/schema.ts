import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const categories = sqliteTable('categories', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    iconSlug: text('icon_slug').notNull(),
    hexColor: text('hex_color').notNull(),
    isSystem: integer('is_system', { mode: 'boolean' }).default(false).notNull(),
});

export const transactions = sqliteTable('transactions', {
    id: text('id').primaryKey(), // UUID
    amountCents: integer('amount_cents').notNull(),
    currencyIso: text('currency_iso').default('USD').notNull(),
    merchantRaw: text('merchant_raw'),
    merchantClean: text('merchant_clean'),
    date: text('date').notNull(), // ISO String
    categoryId: integer('category_id').references(() => categories.id),
    receiptUri: text('receipt_uri'),
    isVerified: integer('is_verified', { mode: 'boolean' }).default(false).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(new Date()),
});
