import React from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '../hooks/useResponsive';

interface DriverHeaderProps {
    title: string;
    subtitle?: string;
    showBackButton?: boolean;
    onBackPress?: () => void;
    rightIcon?: keyof typeof Ionicons.glyphMap;
    onRightPress?: () => void;
    rightLabel?: string; // texto acessível do botão da direita
    notifCount?: number;
    onNotifPress?: () => void;
    // Conteúdo extra dentro do cabeçalho (ex.: seletor de mês da agenda).
    children?: React.ReactNode;
}

// Cabeçalho de todas as telas.
//   celular: faixa azul com cantos arredondados embaixo
//   computador: barra clara de título (o menu lateral já carrega a marca)
export function DriverHeader({
    title, subtitle, showBackButton, onBackPress, rightIcon, onRightPress, rightLabel,
    notifCount, onNotifPress, children,
}: DriverHeaderProps) {
    const { isDesktop } = useResponsive();

    if (isDesktop) {
        return (
            <View className="px-8 pt-8 pb-4">
                <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center flex-1">
                        {showBackButton && (
                            <TouchableOpacity
                                onPress={onBackPress}
                                accessibilityRole="button"
                                accessibilityLabel="Voltar"
                                className="mr-4 bg-background-paper border border-surface-border rounded-full items-center justify-center"
                                style={{ width: 44, height: 44 }}
                            >
                                <Ionicons name="arrow-back" size={22} color="#1A237E" />
                            </TouchableOpacity>
                        )}
                        <View className="flex-1">
                            {subtitle && <Text className="text-surface-muted text-sm mb-1">{subtitle}</Text>}
                            <Text className="text-ink font-bold" style={{ fontSize: 28, lineHeight: 34 }}>{title}</Text>
                        </View>
                    </View>
                    <HeaderActions
                        light
                        rightIcon={rightIcon}
                        onRightPress={onRightPress}
                        rightLabel={rightLabel}
                        notifCount={notifCount}
                        onNotifPress={onNotifPress}
                    />
                </View>
                {children && <View className="mt-5">{children}</View>}
            </View>
        );
    }

    return (
        <View
            className="bg-primary px-5 pb-6 rounded-b-3xl z-10"
            style={{ paddingTop: Platform.OS === 'web' ? 20 : 48 }}
        >
            <View className="flex-row justify-between items-center">
                <View className="flex-row items-center flex-1">
                    {showBackButton && (
                        <TouchableOpacity
                            onPress={onBackPress}
                            accessibilityRole="button"
                            accessibilityLabel="Voltar"
                            className="mr-2 rounded-full items-center justify-center"
                            style={{ width: 44, height: 44, marginLeft: -8 }}
                        >
                            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    )}
                    <View className="flex-1">
                        {subtitle && <Text className="text-sm" style={{ color: '#C9CCEB' }}>{subtitle}</Text>}
                        <Text className="text-white text-2xl font-bold" numberOfLines={1}>{title}</Text>
                    </View>
                </View>
                <HeaderActions
                    rightIcon={rightIcon}
                    onRightPress={onRightPress}
                    rightLabel={rightLabel}
                    notifCount={notifCount}
                    onNotifPress={onNotifPress}
                />
            </View>
            {children && <View className="mt-4">{children}</View>}
        </View>
    );
}

function HeaderActions({
    light, rightIcon, onRightPress, rightLabel, notifCount, onNotifPress,
}: Pick<DriverHeaderProps, 'rightIcon' | 'onRightPress' | 'rightLabel' | 'notifCount' | 'onNotifPress'> & { light?: boolean }) {
    const btnClass = light
        ? 'bg-background-paper border border-surface-border rounded-full items-center justify-center'
        : 'rounded-full items-center justify-center';
    const btnStyle = light
        ? { width: 44, height: 44 }
        : { width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.12)' };
    const iconColor = light ? '#1A237E' : '#FDD835';

    return (
        <View className="flex-row items-center" style={{ gap: 8 }}>
            {onNotifPress !== undefined && (
                <TouchableOpacity
                    className={btnClass}
                    style={btnStyle}
                    onPress={onNotifPress}
                    accessibilityRole="button"
                    accessibilityLabel={notifCount ? `Notificações, ${notifCount} não lidas` : 'Notificações'}
                >
                    <Ionicons name="notifications-outline" size={22} color={iconColor} />
                    {notifCount != null && notifCount > 0 && (
                        <View
                            className="absolute bg-status-danger rounded-full items-center justify-center"
                            style={{ top: -2, right: -2, minWidth: 20, height: 20, paddingHorizontal: 4, borderWidth: 2, borderColor: light ? '#FFFFFF' : '#1A237E' }}
                        >
                            <Text className="text-white font-bold" style={{ fontSize: 10 }}>{notifCount > 9 ? '9+' : notifCount}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            )}
            {rightIcon && (
                <TouchableOpacity
                    className={btnClass}
                    style={btnStyle}
                    onPress={onRightPress}
                    accessibilityRole="button"
                    accessibilityLabel={rightLabel}
                >
                    <Ionicons name={rightIcon} size={22} color={iconColor} />
                </TouchableOpacity>
            )}
        </View>
    );
}
