import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBadge } from './StatusBadge';
import { isFinal } from '../utils/rideStatus';

interface AgendaRideCardProps {
    time: string;
    passengerName: string;
    location: string;
    rideType: string;
    // Status da corrida como vem da API.
    status: string;
    onPress?: () => void;
}

export function AgendaRideCard({ time, passengerName, location, rideType, status, onPress }: AgendaRideCardProps) {
    const isCanceled = status === 'cancelada';

    return (
        <TouchableOpacity
            className={`bg-white p-4 rounded-lg shadow-sm border border-surface-border mb-4 ${isCanceled ? 'opacity-60' : ''}`}
            onPress={onPress}
            disabled={!onPress}
            activeOpacity={0.7}
        >

            <View className="flex-row justify-between items-start mb-3">
                <View className="flex-row items-center flex-1">
                    <View className="bg-primary px-3 py-1.5 rounded-md mr-3">
                        <Text className="text-white font-bold text-lg">{time}</Text>
                    </View>
                    <View className="flex-1">
                        <Text className="text-lg font-bold text-primary" numberOfLines={1}>{passengerName}</Text>
                        <Text className="text-surface-muted text-xs">Tipo: {rideType}</Text>
                    </View>
                </View>

                <StatusBadge status={status} />
            </View>

            <View className="flex-row items-center mb-4">
                <Ionicons name="location" size={16} color="#FDD835" />
                <Text className="text-gray-600 ml-2 text-sm flex-1" numberOfLines={1}>{location}</Text>
            </View>

            {/* Ações ficam na tela de detalhes; aqui só o atalho enquanto a corrida não terminou */}
            {!isFinal(status) && onPress && (
                <View className="flex-row justify-end pt-3 border-t border-surface-border">
                    <View className="flex-row items-center px-3 py-2">
                        <Text className="text-primary font-medium mr-1">Ver detalhes</Text>
                        <Ionicons name="chevron-forward" size={18} color="#1A237E" />
                    </View>
                </View>
            )}
        </TouchableOpacity>
    );
}
