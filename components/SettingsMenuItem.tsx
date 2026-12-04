import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SettingsMenuItemProps {
    iconName: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress: () => void;
    isDestructive?: boolean; // Usado para deixar o botão de Sair vermelho
}

export function SettingsMenuItem({ iconName, title, subtitle, onPress, isDestructive = false }: SettingsMenuItemProps) {
    const color = isDestructive ? '#DC2626' : '#1A237E';

    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
            className="flex-row items-center bg-background-paper px-4 rounded-2xl border border-surface-border mb-3"
            style={{ minHeight: 68 }}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View
                className={`rounded-xl items-center justify-center mr-4 ${isDestructive ? 'bg-red-50' : 'bg-primary-tint'}`}
                style={{ width: 40, height: 40 }}
            >
                <Ionicons name={iconName} size={20} color={color} />
            </View>

            <View className="flex-1 py-3">
                <Text className={`text-base font-semibold ${isDestructive ? 'text-status-danger' : 'text-ink'}`}>{title}</Text>
                {subtitle ? <Text className="text-surface-muted text-sm mt-0.5" numberOfLines={1}>{subtitle}</Text> : null}
            </View>

            {!isDestructive && <Ionicons name="chevron-forward" size={20} color="#8A8FAD" />}
        </TouchableOpacity>
    );
}
