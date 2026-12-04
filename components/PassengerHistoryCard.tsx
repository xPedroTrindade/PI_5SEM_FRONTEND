import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Avatar } from './Avatar';
import { StatusBadge } from './StatusBadge';
import { RouteLine } from './RouteLine';

interface PassengerHistoryCardProps {
    driverName: string;
    date: string;
    time: string;
    pickup: string;
    dropoff: string;
    price: string;
    // Status da corrida como vem da API.
    status: string;
    onPress: () => void;
}

export function PassengerHistoryCard({ driverName, date, time, pickup, dropoff, price, status, onPress }: PassengerHistoryCardProps) {
    return (
        <TouchableOpacity
            accessibilityRole="button"
            className="bg-background-paper p-4 rounded-2xl border border-surface-border mb-3"
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View className="flex-row justify-between items-center mb-4">
                <Text className="text-surface-muted text-sm font-semibold">{date} às {time}</Text>
                <StatusBadge status={status} />
            </View>

            <View className="flex-row justify-between items-center mb-4">
                <View className="flex-row items-center flex-1">
                    <Avatar size="md" />
                    <View className="ml-3 flex-1">
                        <Text className="text-surface-muted text-xs">Motorista</Text>
                        <Text className="text-ink font-bold text-base" numberOfLines={1}>{driverName}</Text>
                    </View>
                </View>
                <Text className="text-ink font-bold text-xl">R$ {price}</Text>
            </View>

            <RouteLine origin={pickup} destination={dropoff} compact />
        </TouchableOpacity>
    );
}
