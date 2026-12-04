import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface SegmentedControlProps {
    options: string[];
    selectedValue: string;
    onValueChange: (value: string) => void;
}

export function SegmentedControl({ options, selectedValue, onValueChange }: SegmentedControlProps) {
    return (
        <View accessibilityRole="radiogroup" className="flex-row bg-background-paper border border-surface-border rounded-xl p-1 w-full">
            {options.map((option) => {
                const isSelected = selectedValue === option;
                return (
                    <TouchableOpacity
                        key={option}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: isSelected }}
                        onPress={() => onValueChange(option)}
                        activeOpacity={0.8}
                        className={`flex-1 rounded-lg items-center justify-center ${isSelected ? 'bg-primary' : ''}`}
                        style={{ minHeight: 44 }}
                    >
                        <Text className={`font-bold ${isSelected ? 'text-white' : 'text-surface-muted'}`}>{option}</Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}
