import React from 'react';
import { TouchableOpacity, Text, TouchableOpacityProps, ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

interface PrimaryButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: Variant;
    icon?: keyof typeof Ionicons.glyphMap;
    loading?: boolean;
}

const STYLES: Record<Variant, { box: string; text: string; icon: string; spinner: string }> = {
    primary: { box: 'bg-accent', text: 'text-primary', icon: '#1A237E', spinner: '#1A237E' },
    secondary: { box: 'bg-primary', text: 'text-white', icon: '#FDD835', spinner: '#FFFFFF' },
    outline: { box: 'bg-background-paper border border-surface-border', text: 'text-primary', icon: '#1A237E', spinner: '#1A237E' },
    danger: { box: 'bg-background-paper border border-red-200', text: 'text-status-danger', icon: '#DC2626', spinner: '#DC2626' },
    ghost: { box: '', text: 'text-primary', icon: '#1A237E', spinner: '#1A237E' },
};

// Botão padrão do app. Altura mínima de 52 px (alvo de toque confortável).
export function PrimaryButton({ title, variant = 'primary', icon, loading, disabled, style, ...rest }: PrimaryButtonProps) {
    const s = STYLES[variant];
    const isDisabled = disabled || loading;

    return (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
            className={`w-full rounded-xl items-center justify-center mt-2 px-5 ${s.box}`}
            style={[{ minHeight: 52, opacity: isDisabled && !loading ? 0.55 : 1 }, style]}
            activeOpacity={0.85}
            disabled={isDisabled}
            {...rest}
        >
            {loading ? (
                <ActivityIndicator color={s.spinner} />
            ) : (
                <View className="flex-row items-center justify-center">
                    {icon && <Ionicons name={icon} size={20} color={s.icon} style={{ marginRight: 8 }} />}
                    <Text className={`font-bold text-base ${s.text}`}>{title}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
}
