import React from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '../hooks/useResponsive';

export interface BottomNavItem {
    screen: string;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconActive: keyof typeof Ionicons.glyphMap;
    highlight?: boolean; // botão de destaque (ex.: Agendar)
}

interface Props {
    items: BottomNavItem[];
    currentScreen: string;
    navigate: (screen: string) => void;
}

// Barra inferior do celular/tablet. No computador o menu lateral substitui.
export function BottomNav({ items, currentScreen, navigate }: Props) {
    const { isDesktop } = useResponsive();
    if (isDesktop) return null;

    return (
        <View
            accessibilityRole="tablist"
            className="flex-row bg-background-paper border-t border-surface-border px-2"
            style={{ paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 24 : 10 }}
        >
            {items.map((item) => {
                const active = currentScreen === item.screen;

                if (item.highlight) {
                    return (
                        <TouchableOpacity
                            key={item.screen}
                            accessibilityRole="tab"
                            accessibilityState={{ selected: active }}
                            accessibilityLabel={item.label}
                            onPress={() => navigate(item.screen)}
                            className="flex-1 items-center"
                            activeOpacity={0.8}
                        >
                            <View className="bg-accent rounded-2xl items-center justify-center" style={{ width: 48, height: 36 }}>
                                <Ionicons name={item.icon} size={26} color="#1A237E" />
                            </View>
                            <Text className="font-bold mt-1 text-primary" style={{ fontSize: 11 }}>{item.label}</Text>
                        </TouchableOpacity>
                    );
                }

                return (
                    <TouchableOpacity
                        key={item.screen}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={item.label}
                        onPress={() => navigate(item.screen)}
                        className="flex-1 items-center"
                        activeOpacity={0.7}
                    >
                        {/* Pílula atrás do ícone ativo */}
                        <View
                            className={`rounded-full items-center justify-center ${active ? 'bg-primary-tint' : ''}`}
                            style={{ width: 56, height: 32 }}
                        >
                            <Ionicons name={active ? item.iconActive : item.icon} size={22} color={active ? '#1A237E' : '#646A8A'} />
                        </View>
                        <Text
                            className={active ? 'text-primary' : 'text-surface-muted'}
                            style={{ fontSize: 11, marginTop: 4, fontWeight: active ? '700' : '500' }}
                        >
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}
