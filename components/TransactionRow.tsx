import { FontAwesome } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface Transaction {
    id: string;
    merchantRaw: string | null;
    amountCents: number;
    date: string;
    currencyIso: string;
}

interface Props {
    item: Transaction;
    onPress: () => void;
}

export default function TransactionRow({ item, onPress }: Props) {
    const amount = (item.amountCents / 100).toFixed(2);

    return (
        <TouchableOpacity onPress={onPress} className="flex-row items-center p-4 border-b border-gray-200 bg-white">
            <View className="w-10 h-10 rounded-full bg-blue-100 justify-center items-center mr-4">
                <FontAwesome name="shopping-bag" size={20} color="#3B82F6" />
            </View>
            <View className="flex-1">
                <Text className="text-base font-semibold text-gray-900">{item.merchantRaw || "Unknown Merchant"}</Text>
                <Text className="text-sm text-gray-500">{new Date(item.date).toLocaleDateString()}</Text>
            </View>
            <View>
                <Text className="text-base font-bold text-gray-900">
                    {item.currencyIso === 'USD' ? '$' : item.currencyIso}{amount}
                </Text>
            </View>
        </TouchableOpacity>
    );
}
