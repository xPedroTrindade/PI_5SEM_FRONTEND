import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TextInput, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PassengerHistoryCard } from '../components/PassengerHistoryCard';
import { PassengerBottomNav } from '../components/PassengerBottomNav';
import { EmptyState } from '../components/EmptyState';
import { SegmentedControl } from '../components/SegmentedControl';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';
import { DriverHeader } from '../components/DriverHeader';
import { useResponsive, contentPadding } from '../hooks/useResponsive';

interface Props {
    navigate: (screen: string, params?: Record<string, any>) => void;
}

export default function PassengerHistoryPage({ navigate }: Props) {
    const { isDesktop } = useResponsive();
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('Todas');
    const [rides, setRides] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadHistory = useCallback(async () => {
        if (!user?._id) return;
        setLoading(true);
        try {
            const { data } = await api.get(`/api/rides/passenger/${user._id}`);
            const past = (Array.isArray(data) ? data : []).filter(
                (r: any) => r.status === 'concluida' || r.status === 'cancelada'
            );
            setRides(past);
        } catch {}
        finally { setLoading(false); }
    }, [user?._id]);

    useEffect(() => { loadHistory(); }, [loadHistory]);

    function driverName(ride: any) {
        return ride.driverId?.userId?.nome ?? 'Motorista';
    }

    function formatDate(dateStr: string) {
        const [y, m, d] = dateStr.split('-');
        return `${d}/${m}`;
    }

    const filteredRides = rides.filter(ride => {
        const matchesSearch =
            driverName(ride).toLowerCase().includes(searchQuery.toLowerCase()) ||
            ride.destino?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = filterStatus === 'Todas' ? true :
            filterStatus === 'Concluídas' ? ride.status === 'concluida' : ride.status === 'cancelada';

        return matchesSearch && matchesStatus;
    });

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Histórico" showBackButton={!isDesktop} onBackPress={() => navigate('PassengerDashboard')}>
                <View
                    className={`flex-row items-center rounded-xl px-4 ${isDesktop ? 'bg-background-paper border border-surface-border' : ''}`}
                    style={[{ minHeight: 48 }, isDesktop ? null : { backgroundColor: 'rgba(255,255,255,0.14)' }]}
                >
                    <Ionicons name="search" size={20} color={isDesktop ? '#646A8A' : '#FFFFFF'} />
                    <TextInput
                        className={`flex-1 ml-2 text-base ${isDesktop ? 'text-ink' : 'text-white'}`}
                        placeholder="Buscar por motorista ou destino"
                        placeholderTextColor={isDesktop ? '#8A8FAD' : '#C9CCEB'}
                        accessibilityLabel="Buscar por motorista ou destino"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        style={[{ paddingVertical: 12, minWidth: 0 }, Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null]}
                    />
                </View>
            </DriverHeader>

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false}>
                <View className="mb-5" style={isDesktop ? { maxWidth: 480 } : undefined}>
                    <SegmentedControl
                        options={['Todas', 'Concluídas', 'Canceladas']}
                        selectedValue={filterStatus}
                        onValueChange={setFilterStatus}
                    />
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 20 }} />
                ) : filteredRides.length > 0 ? (
                    <View style={isDesktop ? { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 } : undefined}>
                        {filteredRides.map((ride) => (
                            <View key={ride._id} style={isDesktop ? { width: '50%', paddingHorizontal: 6 } : undefined}>
                                <PassengerHistoryCard
                                    driverName={driverName(ride)}
                                    date={formatDate(ride.data)}
                                    time={ride.hora}
                                    pickup={ride.origem}
                                    dropoff={ride.destino}
                                    price={ride.valor?.toFixed(2).replace('.', ',') ?? '0,00'}
                                    status={ride.status}
                                    onPress={() => navigate('PassengerRideDetails', { ride })}
                                />
                            </View>
                        ))}
                    </View>
                ) : (
                    <EmptyState
                        iconName="search-outline"
                        title="Nenhuma corrida encontrada"
                        description={searchQuery ? `Nenhum resultado para "${searchQuery}".` : `Você não tem viagens ${filterStatus === 'Todas' ? 'encerradas' : filterStatus.toLowerCase()}.`}
                    />
                )}
            </ScrollView>

            <PassengerBottomNav currentScreen="PassengerHistory" navigate={navigate} />
        </SafeAreaView>
    );
}
