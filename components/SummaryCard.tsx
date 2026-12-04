import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SummaryCardProps {
    title: string;
    value: string;
    iconName: keyof typeof Ionicons.glyphMap;
    // "brand": cartão azul para o número principal da tela.
    tone?: 'default' | 'brand';
}

export function SummaryCard({ title, value, iconName, tone = 'default' }: SummaryCardProps) {
    const brand = tone === 'brand';
    return (
        <View
            accessibilityLabel={`${title}: ${value}`}
            className={`flex-1 p-4 rounded-2xl mx-1 ${brand ? 'bg-primary' : 'bg-background-paper border border-surface-border'}`}
        >
            <View
                className={`rounded-xl items-center justify-center mb-4 ${brand ? '' : 'bg-primary-tint'}`}
                style={[{ width: 36, height: 36 }, brand ? { backgroundColor: 'rgba(253,216,53,0.16)' } : null]}
            >
                <Ionicons name={iconName} size={19} color={brand ? '#FDD835' : '#1A237E'} />
            </View>
            <Text className={`text-sm mb-1 ${brand ? '' : 'text-surface-muted'}`} style={brand ? { color: '#C9CCEB' } : undefined}>
                {title}
            </Text>
            <Text className={`font-bold ${brand ? 'text-white' : 'text-ink'}`} style={{ fontSize: 26, lineHeight: 32 }} numberOfLines={1} adjustsFontSizeToFit>
                {value}
            </Text>
        </View>
    );
}
