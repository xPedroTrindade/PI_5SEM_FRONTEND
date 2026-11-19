import React from 'react';
import { View, Text } from 'react-native';
import { statusInfo } from '../utils/rideStatus';

interface StatusBadgeProps {
    // Status da corrida como vem da API (ex.: "aguardando_orcamento").
    status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
    const { label, badge, text } = statusInfo(status);

    return (
        <View className={`px-2 py-1 rounded-md border ${badge}`}>
            <Text className={`text-[10px] font-bold uppercase tracking-wider ${text}`}>
                {label}
            </Text>
        </View>
    );
}
