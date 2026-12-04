import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CustomCheckboxProps {
    label: string;
    isChecked: boolean;
    onToggle: () => void;
    iconName: keyof typeof Ionicons.glyphMap;
}

export function CustomCheckbox({ label, isChecked, onToggle, iconName }: CustomCheckboxProps) {
    return (
        <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isChecked }}
            className={`flex-row items-center px-4 rounded-xl border mb-3 ${isChecked ? 'bg-primary-tint border-primary' : 'bg-background-paper border-surface-border'}`}
            style={{ minHeight: 56 }}
            onPress={onToggle}
            activeOpacity={0.7}
        >
            <Ionicons name={iconName} size={20} color={isChecked ? '#1A237E' : '#646A8A'} style={{ marginRight: 12 }} />
            <Text className={`font-semibold text-base flex-1 ${isChecked ? 'text-primary' : 'text-ink-soft'}`}>{label}</Text>
            <View
                className={`rounded-md items-center justify-center ${isChecked ? 'bg-primary' : 'bg-background-paper border border-surface-border'}`}
                style={{ width: 24, height: 24 }}
            >
                {isChecked && <Ionicons name="checkmark" size={16} color="#FDD835" />}
            </View>
        </TouchableOpacity>
    );
}
