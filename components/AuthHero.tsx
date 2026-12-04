import React from 'react';
import { View, Text, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
    title: string;
    onBack?: () => void;
}

// Topo azul das telas de acesso no celular (no computador o painel da marca
// fica ao lado, no AppShell).
export function AuthHero({ title, onBack }: Props) {
    return (
        <View className="bg-primary-deep px-6 rounded-b-[32px]" style={{ paddingTop: Platform.OS === 'web' ? 28 : 60, paddingBottom: 64 }}>
            <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                    <View className="bg-accent rounded-xl items-center justify-center" style={{ width: 40, height: 40 }}>
                        <Ionicons name="car-sport" size={22} color="#1A237E" />
                    </View>
                    <Text className="text-white text-lg font-bold ml-3">DriverPro</Text>
                </View>
                {onBack && (
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel="Voltar"
                        onPress={onBack}
                        className="rounded-full items-center justify-center"
                        style={{ width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.12)' }}
                    >
                        <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
                    </TouchableOpacity>
                )}
            </View>
            <Text className="text-white font-bold mt-8" style={{ fontSize: 28, lineHeight: 34 }}>{title}</Text>
            <View className="flex-row mt-5" style={{ gap: 8 }}>
                {[0, 1, 2, 3].map((i) => (
                    <View key={i} className="bg-accent rounded-full" style={{ width: 22, height: 4, opacity: 1 - i * 0.2 }} />
                ))}
            </View>
        </View>
    );
}
