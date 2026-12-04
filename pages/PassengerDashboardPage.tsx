import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PassengerBottomNav } from '../components/PassengerBottomNav';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';
import { isActive } from '../utils/rideStatus';
import { DriverHeader } from '../components/DriverHeader';
import { RouteLine } from '../components/RouteLine';
import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { useResponsive, contentPadding } from '../hooks/useResponsive';

interface Props {
    navigate: (screen: string, params?: Record<string, any>) => void;
}

// "Hoje" no fuso do aparelho (toISOString usaria UTC e, à noite no Brasil, já seria amanhã).
function todayLocal() {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatDate(data?: string) {
    if (!data) return '';
    const [y, m, d] = data.split('-');
    return `${d}/${m}/${y}`;
}

export default function PassengerDashboardPage({ navigate }: Props) {
    const { isDesktop } = useResponsive();
    const { user } = useAuth();
    const [nextRide, setNextRide] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);

    const loadNextRide = useCallback(async () => {
        if (!user?._id) return;
        try {
            const today = todayLocal();
            const { data } = await api.get(`/api/rides/passenger/${user._id}`);
            // A API já devolve ordenado por data e hora.
            const upcoming = (Array.isArray(data) ? data : [])
                .filter((r: any) => r.data >= today && isActive(r.status));
            setNextRide(upcoming[0] ?? null);
        } catch {}
        finally { setLoading(false); }
    }, [user?._id]);

    useEffect(() => {
        api.get('/api/notifications/unread-count')
            .then(({ data }) => setUnreadCount(data?.count ?? 0))
            .catch(() => {});
    }, []);

    useEffect(() => { loadNextRide(); }, [loadNextRide]);

    const driverName = nextRide?.driverId?.userId?.nome ?? 'Motorista';

    const bookCta = (
        <TouchableOpacity
            accessibilityRole="button"
            className="bg-accent p-5 rounded-2xl mb-6 flex-row items-center"
            onPress={() => navigate('NewBooking')}
            activeOpacity={0.85}
        >
            <View className="flex-1">
                <Text className="text-primary font-bold text-xl mb-1">Agendar corrida</Text>
                <Text className="text-primary text-sm">Escolha o dia, o horário e o trajeto.</Text>
            </View>
            <View className="bg-primary rounded-2xl items-center justify-center" style={{ width: 48, height: 48 }}>
                <Ionicons name="add" size={26} color="#FDD835" />
            </View>
        </TouchableOpacity>
    );

    const nextTrip = (
        <>
            <Text className="text-ink font-bold text-lg mb-3">Sua próxima viagem</Text>
            {loading ? (
                <ActivityIndicator size="large" color="#1A237E" style={{ marginVertical: 20 }} />
            ) : nextRide ? (
                <View className="bg-background-paper p-5 rounded-2xl border border-surface-border mb-6">
                    <View className="flex-row justify-between items-center mb-5">
                        <View className="flex-row items-center flex-1">
                            <Avatar size="md" />
                            <View className="ml-3 flex-1">
                                <Text className="text-ink font-bold text-base" numberOfLines={1}>{driverName}</Text>
                                <Text className="text-surface-muted text-sm">{formatDate(nextRide.data)} às {nextRide.hora}</Text>
                            </View>
                        </View>
                        <StatusBadge status={nextRide.status} />
                    </View>
                    <RouteLine origin={nextRide.origem} destination={nextRide.destino} />
                    <PrimaryButton
                        title={nextRide.status === 'aguardando_confirmacao' ? 'Ver orçamento' : 'Ver detalhes'}
                        variant="secondary"
                        onPress={() => navigate('PassengerRideDetails', { ride: nextRide, backTo: 'PassengerDashboard' })}
                        style={{ marginTop: 20 }}
                    />
                </View>
            ) : (
                <View className="mb-6">
                    <EmptyState
                        iconName="car-sport-outline"
                        title="Nenhuma viagem agendada"
                        description="Quando você agendar uma corrida, ela aparece aqui."
                    />
                </View>
            )}
        </>
    );

    const shortcuts = (
        <View className="flex-row" style={{ gap: 12 }}>
            <TouchableOpacity
                accessibilityRole="button"
                className="flex-1 bg-background-paper p-4 rounded-2xl border border-surface-border flex-row items-center"
                style={{ minHeight: 64 }}
                onPress={() => navigate('PassengerAgenda')}
            >
                <View className="bg-primary-tint rounded-xl items-center justify-center mr-3" style={{ width: 40, height: 40 }}>
                    <Ionicons name="calendar-outline" size={20} color="#1A237E" />
                </View>
                <Text className="text-ink font-semibold">Minhas viagens</Text>
            </TouchableOpacity>
            <TouchableOpacity
                accessibilityRole="button"
                className="flex-1 bg-background-paper p-4 rounded-2xl border border-surface-border flex-row items-center"
                style={{ minHeight: 64 }}
                onPress={() => navigate('PassengerHistory')}
            >
                <View className="bg-primary-tint rounded-xl items-center justify-center mr-3" style={{ width: 40, height: 40 }}>
                    <Ionicons name="time-outline" size={20} color="#1A237E" />
                </View>
                <Text className="text-ink font-semibold">Histórico</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader
                subtitle={`Olá, ${user?.nome?.split(' ')[0] ?? ''}`}
                title="Para onde vamos?"
                notifCount={unreadCount}
                onNotifPress={() => navigate('Notifications')}
                rightIcon="person-circle-outline"
                rightLabel="Meu perfil"
                onRightPress={() => navigate('PassengerProfile')}
            />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false}>
                {isDesktop ? (
                    <View className="flex-row items-start" style={{ gap: 24 }}>
                        <View style={{ flex: 1 }}>
                            {bookCta}
                            {shortcuts}
                        </View>
                        <View style={{ flex: 1 }}>{nextTrip}</View>
                    </View>
                ) : (
                    <>
                        {bookCta}
                        {nextTrip}
                        {shortcuts}
                    </>
                )}
            </ScrollView>

            <PassengerBottomNav currentScreen="PassengerDashboard" navigate={navigate} />
        </SafeAreaView>
    );
}
