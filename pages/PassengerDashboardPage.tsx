import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PassengerBottomNav } from '../components/PassengerBottomNav';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';
import { isActive } from '../utils/rideStatus';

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

    return (
        <SafeAreaView className="flex-1 bg-background">

            {/* Cabeçalho Simples */}
            <View className="bg-primary pt-12 pb-6 px-6 rounded-b-3xl shadow-sm z-10 flex-row justify-between items-center">
                <View>
                    <Text className="text-white text-base">Olá, {user?.nome?.split(' ')[0] ?? ''}</Text>
                    <Text className="text-white text-2xl font-bold mt-1">Para onde vamos?</Text>
                </View>
                <View className="flex-row items-center">
                    <TouchableOpacity
                        className="bg-primary-light p-2 rounded-full relative mr-3"
                        onPress={() => navigate('Notifications')}
                    >
                        <Ionicons name="notifications-outline" size={24} color="#FDD835" />
                        {unreadCount > 0 && (
                            <View className="absolute -top-1 -right-1 bg-red-500 w-5 h-5 rounded-full items-center justify-center">
                                <Text className="text-white text-xs font-bold">{unreadCount > 9 ? '9+' : unreadCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => navigate('PassengerProfile')} activeOpacity={0.8}>
                        <Avatar size="lg" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>

                {/* Acesso Rápido - Agendar Corrida */}
                <TouchableOpacity
                    className="bg-accent p-5 rounded-2xl shadow-sm mb-6 justify-center"
                    onPress={() => navigate('NewBooking')}
                    activeOpacity={0.8}
                >
                    <Text className="text-primary font-extrabold text-xl mb-1">Agendar Corrida</Text>
                    <Text className="text-primary font-medium text-sm">Agende com antecedência e viaje seguro.</Text>
                </TouchableOpacity>

                {/* Próxima Viagem */}
                <Text className="text-lg font-bold text-primary mb-3">Sua Próxima Viagem</Text>

                {loading ? (
                    <ActivityIndicator size="large" color="#1A237E" style={{ marginVertical: 20 }} />
                ) : nextRide ? (
                    <View className="bg-background-paper p-5 rounded-xl shadow-sm border border-surface-border mb-6">
                        <View className="flex-row justify-between items-center mb-4">
                            <View className="flex-row items-center">
                                <View className="w-10 h-10 bg-gray-200 rounded-full mr-3 items-center justify-center">
                                    <Ionicons name="person" size={20} color="#9CA3AF" />
                                </View>
                                <View>
                                    <Text className="text-base font-bold text-primary">{driverName}</Text>
                                    <Text className="text-surface-muted text-xs">{formatDate(nextRide.data)} às {nextRide.hora}</Text>
                                </View>
                            </View>
                            <StatusBadge status={nextRide.status} />
                        </View>

                        <View className="flex-row items-center mb-4">
                            <Ionicons name="location" size={18} color="#FDD835" />
                            <Text className="text-gray-600 ml-2 text-sm">{nextRide.destino}</Text>
                        </View>

                        <TouchableOpacity
                            className="w-full bg-primary py-3 rounded-lg items-center"
                            onPress={() => navigate('PassengerRideDetails', { ride: nextRide, backTo: 'PassengerDashboard' })}
                        >
                            <Text className="text-white font-bold">
                                {nextRide.status === 'aguardando_confirmacao' ? 'Ver Orçamento' : 'Ver Detalhes do Agendamento'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View className="bg-background-paper p-5 rounded-xl shadow-sm border border-surface-border mb-6">
                        <Text className="text-surface-muted text-center">Nenhuma viagem agendada. Que tal marcar uma?</Text>
                    </View>
                )}

                {/* Botões de Acesso Rápido Secundários */}
                <View className="flex-row justify-between mb-6">
                    <TouchableOpacity
                        className="flex-1 bg-background-paper p-4 rounded-xl shadow-sm border border-surface-border mr-2 items-center"
                        onPress={() => navigate('PassengerAgenda')}
                    >
                        <Ionicons name="calendar" size={28} color="#1A237E" className="mb-2" />
                        <Text className="text-primary font-bold text-sm text-center">Minhas{'\n'}Viagens</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        className="flex-1 bg-background-paper p-4 rounded-xl shadow-sm border border-surface-border ml-2 items-center"
                        onPress={() => navigate('PassengerHistory')}
                    >
                        <Ionicons name="time" size={28} color="#1A237E" className="mb-2" />
                        <Text className="text-primary font-bold text-sm text-center">Histórico{'\n'}Passado</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>

            {/* Bottom Navigation */}
            <PassengerBottomNav currentScreen="PassengerDashboard" navigate={navigate} />

        </SafeAreaView>
    );
}
