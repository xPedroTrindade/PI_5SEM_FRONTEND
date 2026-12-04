import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CustomInputProps extends TextInputProps {
    iconName: keyof typeof Ionicons.glyphMap;
    // Rótulo visível acima do campo (o placeholder some quando a pessoa digita).
    label?: string;
    // Texto de ajuda abaixo do campo.
    hint?: string;
    // Elemento à direita dentro do campo (ex.: botão de mostrar senha).
    rightAccessory?: React.ReactNode;
}

const WEB_NO_OUTLINE: any = Platform.OS === 'web' ? { outlineStyle: 'none' } : null;

export function CustomInput({ iconName, label, hint, rightAccessory, onFocus, onBlur, style, ...rest }: CustomInputProps) {
    const [focused, setFocused] = useState(false);

    return (
        <View className="w-full mb-4">
            {label && <Text className="text-ink-soft text-sm font-semibold mb-1.5">{label}</Text>}
            <View
                className={`flex-row items-center bg-background-paper w-full px-4 rounded-xl border ${focused ? 'border-primary' : 'border-surface-border'}`}
                style={[
                    { minHeight: 52 },
                    focused && Platform.OS === 'web' ? ({ boxShadow: '0 0 0 3px rgba(26,35,126,0.14)' } as any) : null,
                ]}
            >
                <Ionicons name={iconName} size={20} color={focused ? '#1A237E' : '#646A8A'} />
                <TextInput
                    className="flex-1 text-base text-ink ml-3"
                    placeholderTextColor="#8A8FAD"
                    accessibilityLabel={label ?? rest.placeholder}
                    onFocus={(e) => { setFocused(true); onFocus?.(e); }}
                    onBlur={(e) => { setFocused(false); onBlur?.(e); }}
                    style={[{ paddingVertical: 14, minWidth: 0 }, WEB_NO_OUTLINE, style]}
                    {...rest}
                />
                {rightAccessory}
            </View>
            {hint && <Text className="text-surface-muted text-xs mt-1.5">{hint}</Text>}
        </View>
    );
}
