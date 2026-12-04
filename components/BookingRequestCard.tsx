import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from './Avatar';
import { RouteLine } from './RouteLine';

interface BookingRequestCardProps {
    passengerName: string;
    time: string; // Ex: "13/06 às 14:30"
    pickup: string; // origem
    destination: string;
    distance: string;
    category?: string; // mantido por compatibilidade
    onQuote: () => void;
    onDecline: () => void;
}

export function BookingRequestCard({ passengerName, time, pickup, destination, distance, onQuote, onDecline }: BookingRequestCardProps) {
    return (
        <View className="bg-background-paper rounded-2xl border border-surface-border mb-4 p-5">
            {/* Quem e quando */}
            <View className="flex-row items-center justify-between mb-5">
                <View className="flex-row items-center flex-1">
                    <Avatar size="md" />
                    <View className="ml-3 flex-1">
                        <Text className="text-ink font-bold text-base" numberOfLines={1}>{passengerName}</Text>
                        <View className="flex-row items-center mt-0.5">
                            <Ionicons name="calendar-outline" size={14} color="#646A8A" />
                            <Text className="text-surface-muted text-sm ml-1">{time}</Text>
                        </View>
                    </View>
                </View>
                <View className="bg-accent-light rounded-full px-3 py-1">
                    <Text className="text-primary text-xs font-bold">A orçar</Text>
                </View>
            </View>

            <RouteLine
                origin={pickup}
                destination={destination}
                trailing={
                    <View className="bg-surface-subtle border border-surface-border rounded-full px-2.5 py-1">
                        <Text className="text-ink-soft text-xs font-semibold">{distance}</Text>
                    </View>
                }
            />

            <View className="flex-row mt-5" style={{ gap: 10 }}>
                <TouchableOpacity
                    accessibilityRole="button"
                    className="flex-1 items-center justify-center rounded-xl border border-red-200 bg-background-paper"
                    style={{ minHeight: 48 }}
                    onPress={onDecline}
                    activeOpacity={0.7}
                >
                    <Text className="text-status-danger font-bold">Recusar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityRole="button"
                    className="items-center justify-center rounded-xl bg-accent flex-row"
                    style={{ minHeight: 48, flex: 2 }}
                    onPress={onQuote}
                    activeOpacity={0.85}
                >
                    <Ionicons name="pricetag-outline" size={18} color="#1A237E" />
                    <Text className="text-primary font-bold ml-2">Enviar orçamento</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
