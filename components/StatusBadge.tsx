import React from 'react';
import { View, Text } from 'react-native';
import { statusInfo } from '../utils/rideStatus';

interface StatusBadgeProps {
    // Status da corrida como vem da API (ex.: "aguardando_orcamento").
    status: string;
}

// Selo de status: ponto colorido + texto (a cor nunca é a única pista).
export function StatusBadge({ status }: StatusBadgeProps) {
    const { label, badge, text, dot } = statusInfo(status);

    return (
        <View accessibilityLabel={`Status: ${label}`} className={`flex-row items-center px-2.5 py-1 rounded-full border ${badge}`}>
            <View className={`rounded-full mr-1.5 ${dot}`} style={{ width: 6, height: 6 }} />
            <Text className={`text-xs font-semibold ${text}`}>{label}</Text>
        </View>
    );
}
