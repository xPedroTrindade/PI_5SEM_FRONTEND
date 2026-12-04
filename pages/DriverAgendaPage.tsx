import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AgendaRideCard } from '../components/AgendaRideCard';
import { DriverBottomNav } from '../components/DriverBottomNav';
import { DriverHeader } from '../components/DriverHeader';
import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { MonthDayStrip, MONTH_NAMES } from '../components/MonthDayStrip';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string, params?: Record<string, any>) => void;
}

export default function DriverAgendaPage({ navigate }: Props) {
    const { driver } = useAuth();
    const { isDesktop, isTablet } = useResponsive();
    const useGrid = isDesktop || isTablet;
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState(new Date().getDate());
    const [daysWithRides, setDaysWithRides] = useState<number[]>([]);
    const [rideCounts, setRideCounts] = useState<Record<number, number>>({});
    const [rides, setRides] = useState<any[]>([]);
    const [loadingRides, setLoadingRides] = useState(false);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const loadSchedule = useCallback(async () => {
        if (!driver?.driverId) return;
        try {
            const { data } = await api.get(`/api/drivers/${driver.driverId}/schedule`, {
                params: { year, month: month + 1 },
            });
            const dias: { dia: number; totalCorridas: number }[] = data.dias ?? [];
            setDaysWithRides(dias.map((d) => d.dia));
            setRideCounts(Object.fromEntries(dias.map((d) => [d.dia, d.totalCorridas])));
        } catch {}
    }, [driver?.driverId, year, month]);

    const loadRidesForDay = useCallback(async (day: number) => {
        if (!driver?.driverId) return;
        setLoadingRides(true);
        try {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const { data } = await api.get(`/api/rides/driver/${driver.driverId}`, {
                params: { date: dateStr },
            });
            setRides(Array.isArray(data) ? data : []);
        } catch {
            setRides([]);
        } finally {
            setLoadingRides(false);
        }
    }, [driver?.driverId, year, month]);

    useEffect(() => { loadSchedule(); }, [loadSchedule]);
    useEffect(() => { loadRidesForDay(selectedDay); }, [loadRidesForDay, selectedDay]);

    const handleNextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1));
        setSelectedDay(1);
    };

    const handlePrevMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1));
        setSelectedDay(1);
    };

    const handleToday = () => {
        const hoje = new Date();
        setCurrentDate(hoje);
        setSelectedDay(hoje.getDate());
    };

    const wd = new Date(year, month, selectedDay).toLocaleDateString('pt-BR', { weekday: 'long' });
    const weekDay = wd.charAt(0).toUpperCase() + wd.slice(1);
    const totalNoDia = rides.length;

    const calendario = (
        <MonthDayStrip
            year={year}
            month={month}
            selectedDay={selectedDay}
            daysWithRides={daysWithRides}
            rideCounts={rideCounts}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onSelectDay={setSelectedDay}
            onToday={handleToday}
            light={useGrid}
            variant={useGrid ? 'grid' : 'strip'}
        />
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Agenda" showBackButton={!isDesktop} onBackPress={() => navigate('DriverDashboard')}>
                {!useGrid && calendario}
            </DriverHeader>

            <ScrollView contentContainerStyle={contentPadding(isDesktop, { paddingBottom: 110 })} showsVerticalScrollIndicator={false}>
              <View style={isDesktop ? { flexDirection: 'row', alignItems: 'flex-start', gap: 24 } : undefined}>
                {/* Computador/tablet: calendário do mês inteiro (a faixa não rola com o mouse) */}
                {useGrid && (
                    <View className="bg-background-paper border border-surface-border rounded-2xl p-5 mb-5" style={isDesktop ? { width: 420 } : undefined}>
                        {calendario}
                    </View>
                )}

                <View style={isDesktop ? { flex: 1, minWidth: 0 } : undefined}>
                <View className="flex-row items-center justify-between mb-4">
                    <View className="flex-1 pr-3">
                        <Text className="text-ink font-bold text-lg">{selectedDay} de {MONTH_NAMES[month].toLowerCase()}</Text>
                        <Text className="text-surface-muted text-sm">
                            {weekDay}{!loadingRides && totalNoDia > 0 ? ` · ${totalNoDia} corrida${totalNoDia > 1 ? 's' : ''}` : ''}
                        </Text>
                    </View>
                    {isDesktop && (
                        <View style={{ width: 220 }}>
                            <PrimaryButton title="Nova corrida" icon="add" onPress={() => navigate('DriverAddRide')} style={{ marginTop: 0 }} />
                        </View>
                    )}
                </View>

                {loadingRides ? (
                    <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 20 }} />
                ) : rides.length > 0 ? (
                    rides.map((ride) => (
                        <AgendaRideCard
                            key={ride._id}
                            time={ride.hora}
                            passengerName={ride.passageiroNome}
                            rideType="Padrão"
                            location={ride.origem}
                            status={ride.status}
                            onPress={() => navigate('RideDetails', { ride, backTo: 'DriverAgenda' })}
                        />
                    ))
                ) : (
                    <EmptyState
                        iconName="calendar-clear-outline"
                        title="Dia livre"
                        description="Você não tem corridas neste dia. Toque em Nova corrida para registrar uma."
                    />
                )}
                </View>
              </View>
            </ScrollView>

            {/* Botão flutuante (celular): fica acima da barra inferior, sem cobrir o conteúdo */}
            {!isDesktop && (
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Nova corrida"
                    className="absolute bg-accent rounded-2xl flex-row items-center justify-center px-5"
                    style={{ right: 20, bottom: 96, height: 56, elevation: 4, shadowColor: '#0E1452', shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } }}
                    onPress={() => navigate('DriverAddRide')}
                    activeOpacity={0.85}
                >
                    <Ionicons name="add" size={24} color="#1A237E" />
                    <Text className="text-primary font-bold text-base ml-1">Nova corrida</Text>
                </TouchableOpacity>
            )}

            <DriverBottomNav currentScreen="DriverAgenda" navigate={navigate} />
        </SafeAreaView>
    );
}
