import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from './Avatar';
import { StatusBadge } from './StatusBadge';
import { RouteLine } from './RouteLine';

interface RideCardProps {
    passengerName: string;
    // Texto de quando a corrida acontece, ex.: "Hoje, 14:30" ou "21/11, 08:00".
    when: string;
    distance: string;
    destination: string;
    origin?: string;
    // Status da corrida como vem da API (opcional).
    status?: string;
    onPressDetails: () => void;
}

// Cartão "bilhete" da próxima corrida no painel.
export function RideCard({ passengerName, when, distance, destination, origin, status, onPressDetails }: RideCardProps) {
    return (
        <View className="bg-background-paper rounded-2xl border border-surface-border mb-6 overflow-hidden">
            {/* Faixa azul com o horário: o que o motorista precisa saber primeiro */}
            <View className="bg-primary px-5 py-4 flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <Ionicons name="time-outline" size={20} color="#FDD835" />
                    <Text className="text-white font-bold text-lg ml-2">{when}</Text>
                </View>
                <View className="rounded-full px-3 py-1" style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}>
                    <Text className="text-white font-semibold text-sm">{distance}</Text>
                </View>
            </View>

            <View className="p-5">
                <View className="flex-row items-center justify-between mb-5">
                    <View className="flex-row items-center flex-1">
                        <Avatar size="md" />
                        <View className="ml-3 flex-1">
                            <Text className="text-surface-muted text-xs">Passageiro</Text>
                            <Text className="text-ink font-bold text-base" numberOfLines={1}>{passengerName}</Text>
                        </View>
                    </View>
                    {status && <StatusBadge status={status} />}
                </View>

                <RouteLine origin={origin} destination={destination} />

                <TouchableOpacity
                    accessibilityRole="button"
                    className="w-full bg-accent rounded-xl items-center justify-center mt-5 flex-row"
                    style={{ minHeight: 48 }}
                    onPress={onPressDetails}
                    activeOpacity={0.85}
                >
                    <Text className="text-primary font-bold text-base">Ver detalhes</Text>
                    <Ionicons name="chevron-forward" size={18} color="#1A237E" style={{ marginLeft: 4 }} />
                </TouchableOpacity>
            </View>
        </View>
    );
}
