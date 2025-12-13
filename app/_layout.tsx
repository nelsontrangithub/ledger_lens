import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { initDatabase } from '../db/init';
import { seedDatabase } from '../db/seed';
import "../global.css";

const queryClient = new QueryClient();

export default function RootLayout() {
    // Note: automatic migrations usually require drizzle-kit generate and a migrations folder.
    // For this offline-first simplified app, we might rely on schema push or manual creation if migrations are complex.
    // However, expo-sqlite/next often handles it.
    // We will skip useMigrations for now as we don't have the migrations generated yet.

    useEffect(() => {
        const setup = async () => {
            await initDatabase();
            await seedDatabase();
        };
        setup();
    }, []);

    return (
        <QueryClientProvider client={queryClient}>
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
            </Stack>
        </QueryClientProvider>
    );
}
