import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { HistoryRideCard } from '../components/HistoryRideCard';
import { DriverHeader } from '../components/DriverHeader';
import { DriverBottomNav } from '../components/DriverBottomNav';
import { SummaryCard } from '../components/SummaryCard';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string) => void;
}

export default function DriverHistoryPage({ navigate }: Props) {
    const { driver } = useAuth();
    const { isDesktop } = useResponsive();
    const [rides, setRides] = useState<any[]>([]);
    const [lucroTotal, setLucroTotal] = useState(0);
    const [loading, setLoading] = useState(true);

    const loadHistory = useCallback(async () => {
        if (!driver?.driverId) return;
        setLoading(true);
        try {
            const [ridesRes, driverRes] = await Promise.all([
                api.get(`/api/rides/driver/${driver.driverId}`),
                api.get(`/api/drivers/${driver.driverId}`),
            ]);
            const past = (Array.isArray(ridesRes.data) ? ridesRes.data : []).filter(
                (r: any) => r.status === 'concluida' || r.status === 'cancelada'
            );
            setRides(past);
            setLucroTotal(driverRes.data?.lucroTotal ?? 0);
        } catch {}
        finally { setLoading(false); }
    }, [driver?.driverId]);

    useEffect(() => { loadHistory(); }, [loadHistory]);

    function formatDate(dateStr: string, hora: string) {
        const [, m, d] = dateStr.split('-');
        return `${d}/${m} às ${hora}`;
    }

    // Valores monetários vêm como número; campos nulos não vêm no JSON.
    function formatBRL(v?: number) {
        return (v ?? 0).toFixed(2).replace('.', ',');
    }

    const concluded = rides.filter(r => r.status === 'concluida');

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Histórico" showBackButton={!isDesktop} onBackPress={() => navigate('DriverDashboard')} />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false}>
                <View className="flex-row mb-6 -mx-1">
                    <SummaryCard
                        title="Lucro total"
                        value={loading ? '...' : `R$ ${lucroTotal.toFixed(2).replace('.', ',')}`}
                        iconName="trending-up-outline"
                        tone="brand"
                    />
                    <SummaryCard
                        title="Corridas concluídas"
                        value={loading ? '...' : String(concluded.length)}
                        iconName="checkmark-done-outline"
                    />
                </View>

                <Text className="text-ink font-bold text-lg mb-3">Mais recentes</Text>

                {loading ? (
                    <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 20 }} />
                ) : rides.length > 0 ? (
                    <View style={isDesktop ? { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 } : undefined}>
                        {rides.map((ride) => (
                            <View key={ride._id} style={isDesktop ? { width: '50%', paddingHorizontal: 6 } : undefined}>
                                <HistoryRideCard
                                    passengerName={ride.passageiroNome}
                                    dateTime={formatDate(ride.data, ride.hora)}
                                    distance={`${ride.distanciaKm} km`}
                                    totalPrice={formatBRL(ride.valor)}
                                    netProfit={formatBRL(ride.lucroLiquido ?? ride.valor)}
                                    status={ride.status}
                                />
                            </View>
                        ))}
                    </View>
                ) : (
                    <EmptyState
                        iconName="time-outline"
                        title="Nenhuma corrida encerrada"
                        description="Corridas concluídas ou canceladas aparecem aqui, com o lucro de cada uma."
                    />
                )}
            </ScrollView>

            <DriverBottomNav currentScreen="DriverHistory" navigate={navigate} />
        </SafeAreaView>
    );
}
