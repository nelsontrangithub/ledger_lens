import { FontAwesome } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import React, { useMemo } from 'react';
import { Dimensions, ScrollView, Text, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';
import TransactionRow from '../components/TransactionRow';
import { useTransactions } from '../hooks/useData';

const { width } = Dimensions.get('window');
const BUDGET_LIMIT = 2000;

export default function DashboardScreen() {
    const { data: transactions } = useTransactions();
    const txData = transactions || [];

    const totalSpend = useMemo(() => {
        return txData.reduce((sum, t) => sum + t.amountCents, 0) / 100;
    }, [txData]);

    const remaining = Math.max(0, BUDGET_LIMIT - totalSpend);
    const dailyBudget = remaining / 30; // approx

    const pieData = useMemo(() => {
        // Design shows a simple progress ring: Spent vs Remaining
        // If spend > budget, we show full ring?
        const spendPercentage = Math.min((totalSpend / BUDGET_LIMIT) * 100, 100);
        const remainingPercentage = 100 - spendPercentage;

        return [
            { value: spendPercentage, color: '#F59E0B' }, // Orange
            { value: remainingPercentage, color: '#E5E7EB' }, // Unix Grey
        ];
    }, [totalSpend]);

    return (
        <SafeAreaView className="flex-1 bg-gray-100">
            <ScrollView className="flex-1 px-4 pt-4">
                <Text className="text-3xl font-extrabold text-black mb-6 mt-2">Dashboard</Text>

                <View className="bg-white rounded-3xl p-6 shadow-sm mb-6">
                    {/* Card Header */}
                    <View className="mb-8">
                        <Text className="text-lg font-bold text-gray-900">Monthly Budget</Text>
                        <Text className="text-sm text-gray-500 mt-1">Personal Account</Text>
                        <View className="bg-green-100 self-start px-3 py-1 rounded-full mt-3 flex-row items-center">
                            <FontAwesome name="arrow-up" size={10} color="#10B981" style={{ transform: [{ rotate: '45deg' }] }} />
                            <Text className="text-green-600 text-xs font-bold ml-1">On Track</Text>
                        </View>
                    </View>

                    {/* Chart Section */}
                    <View className="items-center justify-center mb-8">
                        <PieChart
                            data={pieData}
                            donut
                            radius={100}
                            innerRadius={75}
                            backgroundColor="white"
                            centerLabelComponent={() => {
                                return (
                                    <View className="items-center justify-center">
                                        <Text className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">SPENT</Text>
                                        <Text className="text-4xl font-extrabold text-gray-900">${totalSpend.toFixed(0)}</Text>
                                        <Text className="text-sm font-medium text-gray-400 mt-1">of ${BUDGET_LIMIT}</Text>
                                    </View>
                                );
                            }}
                        />
                    </View>

                    {/* Bottom Stats Grid */}
                    <View className="flex-row bg-gray-50 rounded-2xl p-4 justify-between">
                        <View className="items-center flex-1 border-r border-gray-200">
                            <Text className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">LEFT</Text>
                            <Text className="text-xl font-bold text-gray-900">${remaining.toFixed(0)}</Text>
                        </View>
                        <View className="items-center flex-1">
                            <Text className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">DAILY</Text>
                            <Text className="text-xl font-bold text-gray-900">${dailyBudget.toFixed(0)}</Text>
                        </View>
                    </View>
                </View>

                {/* Transactions */}
                <View className="flex-1 pb-10">
                    <Text className="text-xl font-bold text-gray-900 mb-4">Recent Activity</Text>
                    <View className="bg-white rounded-xl overflow-hidden shadow-sm min-h-[200px]">
                        <FlashList
                            data={txData}
                            renderItem={({ item }) => <TransactionRow item={item} onPress={() => { }} />}
                            estimatedItemSize={70}
                            scrollEnabled={false}
                        />
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
