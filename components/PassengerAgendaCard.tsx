import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from './Avatar';
import { StatusBadge } from './StatusBadge';
import { isActive } from '../utils/rideStatus';

interface PassengerAgendaCardProps {
    time: string;
    driverName: string;
    carInfo?: string;
    // Status da corrida como vem da API.
    status: string;
    onCancel: () => void;
    onReschedule: () => void;
}

export function PassengerAgendaCard({ time, driverName, carInfo, status, onCancel, onReschedule }: PassengerAgendaCardProps) {
    // O passageiro pode cancelar enquanto a corrida não terminou.
    const isEditable = isActive(status);

    return (
        <View className={`bg-background-paper p-4 rounded-2xl border border-surface-border mb-3 ${status === 'cancelada' ? 'opacity-60' : ''}`}>
            <View className="flex-row justify-between items-center mb-4">
                <View className="flex-row items-center">
                    <Ionicons name="time-outline" size={18} color="#1A237E" />
                    <Text className="text-ink font-bold text-lg ml-1.5">{time}</Text>
                </View>
                <StatusBadge status={status} />
            </View>

            <View className="flex-row items-center">
                <Avatar size="md" />
                <View className="flex-1 ml-3">
                    <Text className="text-ink font-bold text-base">{driverName}</Text>
                    <Text className="text-surface-muted text-sm">
                        {carInfo || (status === 'em_andamento' ? 'Corrida em andamento' : 'Seu motorista')}
                    </Text>
                </View>
            </View>

            {isEditable && (
                <View className="flex-row mt-4" style={{ gap: 10 }}>
                    <TouchableOpacity
                        accessibilityRole="button"
                        className="flex-1 flex-row justify-center items-center rounded-xl border border-red-200"
                        style={{ minHeight: 44 }}
                        onPress={onCancel}
                    >
                        <Ionicons name="close-circle-outline" size={18} color="#DC2626" />
                        <Text className="text-status-danger font-bold ml-1.5">Cancelar</Text>
                    </TouchableOpacity>
                    {status !== 'em_andamento' && (
                        <TouchableOpacity
                            accessibilityRole="button"
                            className="flex-1 flex-row justify-center items-center rounded-xl border border-surface-border"
                            style={{ minHeight: 44 }}
                            onPress={onReschedule}
                        >
                            <Ionicons name="calendar-outline" size={18} color="#1A237E" />
                            <Text className="text-primary font-bold ml-1.5">Reagendar</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );
}
