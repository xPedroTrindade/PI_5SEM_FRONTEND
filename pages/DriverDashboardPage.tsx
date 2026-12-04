import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, Switch, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SummaryCard } from '../components/SummaryCard';
import { RideCard } from '../components/RideCard';
import { DriverHeader } from '../components/DriverHeader';
import { DriverBottomNav } from '../components/DriverBottomNav';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string, params?: Record<string, any>) => void;
}

// "Hoje, 14:30" ou "21/11, 08:00" (o next-ride pode ser de um dia futuro).
function rideWhen(data: string, hora: string) {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    if (data === today) return `Hoje, ${hora}`;
    const [, m, d] = data.split('-');
    return `${d}/${m}, ${hora}`;
}

export default function DriverDashboardPage({ navigate }: Props) {
    const { user, driver, refreshDriver } = useAuth();
    const { isDesktop } = useResponsive();
    const [isAvailable, setIsAvailable] = useState(driver?.disponivel ?? false);
    const [summary, setSummary] = useState<{ corridas: number; ganhosEstimados: number } | null>(null);
    const [nextRide, setNextRide] = useState<any | null>(null);
    const [pendingCount, setPendingCount] = useState(0);
    const [toggling, setToggling] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const loadDashboard = useCallback(async () => {
        if (!driver?.driverId) return;
        try {
            const [s, n, p, notif] = await Promise.all([
                api.get(`/api/drivers/${driver.driverId}/summary`),
                api.get(`/api/drivers/${driver.driverId}/next-ride`),
                api.get(`/api/drivers/${driver.driverId}/pending-count`),
                api.get('/api/notifications/unread-count'),
            ]);
            setSummary(s.data);
            // next-ride responde null quando não há corrida confirmada/em andamento
            setNextRide(n.data ?? null);
            setPendingCount(p.data.pendentes ?? 0);
            setUnreadCount(notif.data.count ?? 0);
        } catch {}
    }, [driver?.driverId]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    useEffect(() => {
        setIsAvailable(driver?.disponivel ?? false);
    }, [driver?.disponivel]);

    async function handleToggle() {
        if (toggling || !driver?.driverId) return;
        setToggling(true);
        try {
            await api.put(`/api/drivers/${driver.driverId}/availability`);
            await refreshDriver();
        } catch {}
        finally { setToggling(false); }
    }

    const firstName = user?.nome?.split(' ')[0];
    const hasPending = pendingCount > 0;

    const pendingCard = (
        <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={hasPending ? `${pendingCount} pedidos aguardando orçamento` : 'Nenhum pedido aguardando orçamento'}
            className={`flex-row items-center p-4 rounded-2xl mb-4 ${hasPending ? 'bg-accent' : 'bg-background-paper border border-surface-border'}`}
            style={{ minHeight: 72 }}
            onPress={() => navigate('BookingRequests')}
            activeOpacity={0.85}
        >
            <View
                className={`rounded-xl items-center justify-center mr-4 ${hasPending ? 'bg-primary' : 'bg-primary-tint'}`}
                style={{ width: 44, height: 44 }}
            >
                <Ionicons name="pricetags-outline" size={22} color={hasPending ? '#FDD835' : '#1A237E'} />
            </View>
            <View className="flex-1">
                <Text className={`font-bold text-base ${hasPending ? 'text-primary' : 'text-ink'}`}>
                    {hasPending
                        ? `${pendingCount} ${pendingCount === 1 ? 'pedido aguardando' : 'pedidos aguardando'} orçamento`
                        : 'Nenhum pedido para orçar'}
                </Text>
                <Text className={`text-sm mt-0.5 ${hasPending ? 'text-primary' : 'text-surface-muted'}`}>
                    {hasPending ? 'Toque para enviar o valor ao passageiro' : 'Pedidos novos aparecem aqui'}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={hasPending ? '#1A237E' : '#8A8FAD'} />
        </TouchableOpacity>
    );

    const availabilityCard = (
        <View className="flex-row items-center justify-between bg-background-paper p-4 rounded-2xl border border-surface-border mb-4" style={{ minHeight: 72 }}>
            <View className="flex-row items-center flex-1">
                <View className={`rounded-full mr-3 ${isAvailable ? 'bg-green-500' : 'bg-gray-400'}`} style={{ width: 10, height: 10 }} />
                <View className="flex-1">
                    <Text className="text-ink font-bold text-base">{isAvailable ? 'Disponível para corridas' : 'Indisponível'}</Text>
                    <Text className="text-surface-muted text-sm">Seu status para novos pedidos</Text>
                </View>
            </View>
            {toggling
                ? <ActivityIndicator size="small" color="#1A237E" />
                : <Switch
                    accessibilityLabel="Disponível para corridas"
                    trackColor={{ false: '#D5D8E6', true: '#FDD835' }}
                    thumbColor={isAvailable ? '#1A237E' : '#FFFFFF'}
                    onValueChange={handleToggle}
                    value={isAvailable}
                />}
        </View>
    );

    const summaryBlock = (
        <>
            <Text className="text-ink font-bold text-lg mb-3">Hoje</Text>
            <View className="flex-row mb-6 -mx-1">
                <SummaryCard
                    title="Ganhos estimados"
                    value={summary ? `R$ ${summary.ganhosEstimados.toFixed(2).replace('.', ',')}` : '-'}
                    iconName="wallet-outline"
                    tone="brand"
                />
                <SummaryCard
                    title="Corridas"
                    value={summary ? String(summary.corridas) : '-'}
                    iconName="car-outline"
                />
            </View>
        </>
    );

    const nextRideBlock = (
        <>
            <Text className="text-ink font-bold text-lg mb-3">Próxima corrida</Text>
            {nextRide ? (
                <RideCard
                    passengerName={nextRide.passageiroNome}
                    when={rideWhen(nextRide.data, nextRide.hora)}
                    distance={`${nextRide.distanciaKm} km`}
                    origin={nextRide.origem}
                    destination={nextRide.destino}
                    status={nextRide.status}
                    onPressDetails={() => navigate('RideDetails', { ride: nextRide, backTo: 'DriverDashboard' })}
                />
            ) : (
                <EmptyState
                    iconName="calendar-clear-outline"
                    title="Nenhuma corrida confirmada"
                    description="Quando um passageiro aceitar seu orçamento, a corrida aparece aqui."
                    actionTitle="Ver agenda"
                    onAction={() => navigate('DriverAgenda')}
                />
            )}
        </>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader
                subtitle={firstName ? `Olá, ${firstName}` : 'Olá'}
                title="Seu dia"
                notifCount={unreadCount}
                onNotifPress={() => navigate('Notifications')}
                rightIcon="settings-outline"
                rightLabel="Perfil e configurações"
                onRightPress={() => navigate('DriverSettings')}
            />

            <ScrollView
                contentContainerStyle={{ padding: isDesktop ? 32 : 20, paddingTop: isDesktop ? 8 : 20 }}
                showsVerticalScrollIndicator={false}
            >
                {isDesktop ? (
                    <View className="flex-row" style={{ gap: 24 }}>
                        <View style={{ flex: 1.1 }}>
                            {pendingCard}
                            {availabilityCard}
                            <View className="mt-2">{summaryBlock}</View>
                        </View>
                        <View style={{ flex: 1 }}>{nextRideBlock}</View>
                    </View>
                ) : (
                    <>
                        {pendingCard}
                        {availabilityCard}
                        <View className="mt-2">{summaryBlock}</View>
                        {nextRideBlock}
                    </>
                )}
            </ScrollView>

            <DriverBottomNav currentScreen="DriverDashboard" navigate={navigate} />
        </SafeAreaView>
    );
}
