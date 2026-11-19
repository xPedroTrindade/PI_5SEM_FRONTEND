import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../components/Avatar';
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
        <View className={`bg-background-paper p-4 rounded-xl shadow-sm border border-surface-border mb-4 ${status === 'cancelada' ? 'opacity-60' : ''}`}>

            {/* Topo: Horário e Status */}
            <View className="flex-row justify-between items-center mb-3">
                <View className="flex-row items-center">
                    <Ionicons name="time-outline" size={18} color="#1A237E" />
                    <Text className="text-lg font-bold text-primary ml-1">{time}</Text>
                </View>
                <StatusBadge status={status} />
            </View>

            {/* Info do Motorista */}
            <View className="flex-row items-center mb-4 bg-gray-50 p-3 rounded-lg border border-surface-border">
                <View className="mr-3">
                    <Avatar size="md" />
                </View>
                <View className="flex-1">
                    <Text className="text-base font-bold text-primary">{driverName}</Text>
                    <Text className="text-surface-muted text-xs">
                        {carInfo || (status === 'em_andamento' ? 'Corrida em andamento' : 'Corrida confirmada')}
                    </Text>
                </View>
                {status === 'confirmada' && (
                    <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
                )}
            </View>

            {/* Botões de Ação (Só aparecem se a corrida não foi concluída/cancelada) */}
            {isEditable && (
                <View className="flex-row justify-between pt-3 border-t border-surface-border">
                    <TouchableOpacity
                        className="flex-1 flex-row justify-center items-center py-2 mr-2 bg-red-50 rounded-lg border border-red-100"
                        onPress={onCancel}
                    >
                        <Ionicons name="close-circle-outline" size={18} color="#EF4444" />
                        <Text className="text-red-500 font-bold ml-1 text-sm">Cancelar</Text>
                    </TouchableOpacity>

                    {status !== 'em_andamento' && (
                        <TouchableOpacity
                            className="flex-1 flex-row justify-center items-center py-2 ml-2 bg-blue-50 rounded-lg border border-blue-100"
                            onPress={onReschedule}
                        >
                            <Ionicons name="calendar-outline" size={18} color="#3B82F6" />
                            <Text className="text-blue-600 font-bold ml-1 text-sm">Reagendar</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );
}
