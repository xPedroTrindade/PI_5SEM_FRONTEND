import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton } from './PrimaryButton';

interface EmptyStateProps {
    iconName: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    actionTitle?: string;
    onAction?: () => void;
}

export function EmptyState({ iconName, title, description, actionTitle, onAction }: EmptyStateProps) {
    return (
        <View className="items-center justify-center px-6 py-10 bg-background-paper rounded-2xl border border-surface-border">
            {/* A cor do ícone vai em `color` (className não colore o Ionicons) */}
            <View className="bg-primary-tint rounded-2xl items-center justify-center mb-4" style={{ width: 64, height: 64 }}>
                <Ionicons name={iconName} size={30} color="#1A237E" />
            </View>

            <Text className="text-lg font-bold text-ink text-center mb-1">{title}</Text>
            <Text className="text-surface-muted text-center text-sm leading-5" style={{ maxWidth: 340 }}>{description}</Text>

            {actionTitle && onAction && (
                <View className="w-full mt-5" style={{ maxWidth: 240 }}>
                    <PrimaryButton title={actionTitle} onPress={onAction} />
                </View>
            )}
        </View>
    );
}
