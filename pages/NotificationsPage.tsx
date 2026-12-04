import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DriverHeader } from '../components/DriverHeader';
import { EmptyState } from '../components/EmptyState';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';
import { useAuth } from '../contexts/AuthContext';

interface Props {
    navigate: (screen: string, params?: any) => void;
}

export default function NotificationsPage({ navigate }: Props) {
    const { user, driver } = useAuth();
    const { isDesktop } = useResponsive();
    const isDriver = user?.tipo === 'motorista';
    const home = isDriver ? 'DriverDashboard' : 'PassengerDashboard';
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [opening, setOpening] = useState<string | null>(null);

    const loadNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/api/notifications');
            setNotifications(Array.isArray(data) ? data : []);
        } catch {}
        finally { setLoading(false); }
    }, []);

    useEffect(() => { loadNotifications(); }, [loadNotifications]);

    const handleMarkAllRead = async () => {
        try {
            await api.put('/api/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, lida: true })));
        } catch {}
    };

    const handleMarkRead = async (id: string) => {
        try {
            await api.put(`/api/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, lida: true } : n));
        } catch {}
    };

    // Busca a corrida da notificação. A API não tem GET /api/rides/:id, então
    // procura na lista do motorista ou do passageiro (as mesmas que as telas usam).
    async function findRide(rideId: string) {
        const url = isDriver
            ? `/api/rides/driver/${driver?.driverId}`
            : `/api/rides/passenger/${user?._id}`;
        const { data } = await api.get(url);
        return (Array.isArray(data) ? data : []).find((r: any) => r._id === rideId) ?? null;
    }

    const handlePress = async (notif: any) => {
        if (!notif.lida) handleMarkRead(notif._id);
        if (!notif.rideId || opening) return;

        setOpening(notif._id);
        try {
            const ride = await findRide(notif.rideId);
            if (!ride) return;
            if (isDriver) {
                // Pedido ainda sem preço: vai direto para a lista onde se envia o orçamento.
                if (ride.status === 'aguardando_orcamento') navigate('BookingRequests');
                else navigate('RideDetails', { ride, backTo: 'Notifications' });
            } else {
                navigate('PassengerRideDetails', { ride, backTo: 'Notifications' });
            }
        } catch {}
        finally { setOpening(null); }
    };

    function iconForType(tipo: string) {
        if (tipo === 'nova_corrida') return 'car-outline';
        if (tipo === 'orcamento_recebido') return 'pricetag-outline';
        if (tipo === 'corrida_confirmada') return 'checkmark-done-circle-outline';
        if (tipo === 'corrida_aceita') return 'navigate-circle-outline';
        if (tipo === 'corrida_concluida') return 'trophy-outline';
        if (tipo === 'corrida_cancelada') return 'close-circle-outline';
        if (tipo === 'corrida_alterada') return 'create-outline';
        return 'notifications-outline';
    }

    function timeAgo(dateStr: string) {
        const date = new Date(dateStr);
        const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
        if (diffMin < 1) return 'agora';
        if (diffMin < 60) return `há ${diffMin} min`;
        const diffH = Math.floor(diffMin / 60);
        if (diffH < 24) return `há ${diffH} h`;
        const diffD = Math.floor(diffH / 24);
        return `há ${diffD} ${diffD === 1 ? 'dia' : 'dias'}`;
    }

    const unreadCount = notifications.filter(n => !n.lida).length;

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader
                title="Notificações"
                subtitle={unreadCount > 0 ? `${unreadCount} não ${unreadCount === 1 ? 'lida' : 'lidas'}` : undefined}
                showBackButton
                onBackPress={() => navigate(home)}
                rightIcon={unreadCount > 0 ? 'checkmark-done-outline' : undefined}
                rightLabel="Marcar todas como lidas"
                onRightPress={handleMarkAllRead}
            />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false}>
                {loading ? (
                    <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 40 }} />
                ) : notifications.length === 0 ? (
                    <EmptyState
                        iconName="notifications-off-outline"
                        title="Nenhuma notificação"
                        description="Pedidos, orçamentos e mudanças nas corridas aparecem aqui."
                    />
                ) : (
                    notifications.map((notif) => (
                        <TouchableOpacity
                            key={notif._id}
                            accessibilityRole="button"
                            accessibilityLabel={`${notif.lida ? '' : 'Não lida. '}${notif.titulo}. ${notif.corpo}`}
                            onPress={() => handlePress(notif)}
                            className={`flex-row p-4 rounded-2xl mb-3 border ${notif.lida ? 'bg-background-paper border-surface-border' : 'bg-primary-tint border-primary-tint'}`}
                        >
                            <View
                                className={`rounded-xl items-center justify-center mr-3 ${notif.lida ? 'bg-surface-subtle' : 'bg-primary'}`}
                                style={{ width: 40, height: 40 }}
                            >
                                <Ionicons name={iconForType(notif.tipo)} size={20} color={notif.lida ? '#646A8A' : '#FDD835'} />
                            </View>
                            <View className="flex-1">
                                <Text className={`font-bold text-base ${notif.lida ? 'text-ink-soft' : 'text-ink'}`}>{notif.titulo}</Text>
                                <Text className="text-ink-soft text-sm mt-0.5 leading-5">{notif.corpo}</Text>
                                <Text className="text-surface-muted text-xs mt-1.5">{timeAgo(notif.criadoEm)}</Text>
                            </View>
                            {opening === notif._id
                                ? <ActivityIndicator size="small" color="#1A237E" style={{ marginLeft: 8 }} />
                                : !notif.lida && <View className="rounded-full bg-primary mt-2 ml-2" style={{ width: 8, height: 8 }} />}
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
