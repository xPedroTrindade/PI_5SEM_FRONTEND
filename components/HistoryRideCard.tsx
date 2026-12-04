import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBadge } from './StatusBadge';

interface HistoryRideCardProps {
    passengerName: string;
    dateTime: string;
    distance: string;
    totalPrice: string;
    netProfit: string;
    // Status da corrida como vem da API.
    status: string;
}

export function HistoryRideCard({ passengerName, dateTime, distance, totalPrice, netProfit, status }: HistoryRideCardProps) {
    const isCompleted = status === 'concluida';

    return (
        <View className="bg-background-paper p-4 rounded-2xl border border-surface-border mb-3">
            <View className="flex-row justify-between items-start mb-4">
                <View className="flex-1 mr-2">
                    <Text className="text-ink font-bold text-base" numberOfLines={1}>{passengerName}</Text>
                    <Text className="text-surface-muted text-sm mt-0.5">{dateTime}</Text>
                </View>
                <StatusBadge status={status} />
            </View>

            <View className="flex-row bg-surface-subtle rounded-xl p-3">
                <View className="flex-1">
                    <Text className="text-surface-muted text-xs mb-1">Distância</Text>
                    <View className="flex-row items-center">
                        <Ionicons name="navigate-outline" size={14} color="#3B4063" />
                        <Text className="text-ink font-semibold ml-1">{distance}</Text>
                    </View>
                </View>
                <View className="flex-1">
                    <Text className="text-surface-muted text-xs mb-1">Valor cobrado</Text>
                    <Text className="text-ink font-semibold">R$ {totalPrice}</Text>
                </View>
                <View className="flex-1 items-end">
                    <Text className="text-surface-muted text-xs mb-1">Lucro líquido</Text>
                    <Text className={`font-bold text-lg ${isCompleted ? 'text-status-success' : 'text-surface-muted'}`}>R$ {netProfit}</Text>
                </View>
            </View>
        </View>
    );
}
