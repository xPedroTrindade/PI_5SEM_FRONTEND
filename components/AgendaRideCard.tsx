import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBadge } from './StatusBadge';

interface AgendaRideCardProps {
    time: string;
    passengerName: string;
    location: string;
    rideType: string;
    // Status da corrida como vem da API.
    status: string;
    onPress?: () => void;
}

export function AgendaRideCard({ time, passengerName, location, status, onPress }: AgendaRideCardProps) {
    const isCanceled = status === 'cancelada';

    return (
        <TouchableOpacity
            accessibilityRole={onPress ? 'button' : undefined}
            accessibilityLabel={`${time}, ${passengerName}, saída de ${location}`}
            className={`flex-row bg-background-paper rounded-2xl border border-surface-border mb-3 overflow-hidden ${isCanceled ? 'opacity-60' : ''}`}
            onPress={onPress}
            disabled={!onPress}
            activeOpacity={0.7}
        >
            {/* Coluna do horário */}
            <View className="bg-primary-tint items-center justify-center px-4" style={{ minWidth: 84 }}>
                <Text className="text-primary font-bold" style={{ fontSize: 20 }}>{time}</Text>
            </View>

            <View className="flex-1 p-4">
                <View className="flex-row items-start justify-between mb-2">
                    <Text className="text-ink font-bold text-base flex-1 mr-2" numberOfLines={1}>{passengerName}</Text>
                    <StatusBadge status={status} />
                </View>
                <View className="flex-row items-center">
                    <Ionicons name="navigate-circle-outline" size={16} color="#646A8A" />
                    <Text className="text-ink-soft ml-1.5 text-sm flex-1" numberOfLines={1}>{location}</Text>
                    {onPress && <Ionicons name="chevron-forward" size={18} color="#8A8FAD" />}
                </View>
            </View>
        </TouchableOpacity>
    );
}
