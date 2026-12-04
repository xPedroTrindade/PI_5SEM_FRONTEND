import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { PassengerAgendaCard } from '../components/PassengerAgendaCard';
import { PassengerBottomNav } from '../components/PassengerBottomNav';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';
import { ACTIVE_STATUSES, SCHEDULED_STATUSES } from '../utils/rideStatus';
import { DriverHeader } from '../components/DriverHeader';
import { MonthDayStrip } from '../components/MonthDayStrip';
import { RouteLine } from '../components/RouteLine';
import { useResponsive, contentPadding } from '../hooks/useResponsive';

interface Props {
    navigate: (screen: string, params?: Record<string, any>) => void;
}

// Corridas "ativas" que carregamos; e as já combinadas, que aparecem na agenda do dia
const ACTIVE: string[] = ACTIVE_STATUSES;
const AGENDA: string[] = SCHEDULED_STATUSES;

export default function PassengerAgendaPage({ navigate }: Props) {
    const { isDesktop } = useResponsive();
    const { user } = useAuth();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState(new Date().getDate());
    const [allRides, setAllRides] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const weekDaysShort = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    const monthRides = allRides.filter(r => r.data?.startsWith(monthPrefix));
    const daysWithRides = [...new Set(monthRides.filter(r => AGENDA.includes(r.status)).map(r => parseInt(r.data?.split('-')[2])))];

    const daysArray = Array.from({ length: daysInMonth }, (_, i) => {
        const d = new Date(year, month, i + 1);
        return { day: i + 1, weekDay: weekDaysShort[d.getDay()], hasRide: daysWithRides.includes(i + 1) };
    });

    const selectedDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    const ridesForDay = monthRides.filter(r => r.data === selectedDateStr && AGENDA.includes(r.status));

    // Orçamentos (aguardando motorista orçar OU aguardando confirmação) — independente do dia
    const pendingQuotes = allRides.filter(r => ['aguardando_orcamento', 'aguardando_confirmacao'].includes(r.status));

    const loadRides = useCallback(async () => {
        if (!user?._id) return;
        setLoading(true);
        try {
            const { data } = await api.get(`/api/rides/passenger/${user._id}`);
            setAllRides(Array.isArray(data) ? data.filter((r: any) => ACTIVE.includes(r.status)) : []);
        } catch {}
        finally { setLoading(false); }
    }, [user?._id]);

    useEffect(() => { loadRides(); }, [loadRides]);

    // A API responde 409 se a corrida já mudou (ex.: motorista cancelou antes).
    // Mostra a mensagem e recarrega para refletir o estado real.
    const handleConfirm = async (rideId: string) => {
        try {
            await api.put(`/api/rides/${rideId}/confirm`);
            Alert.alert('Corrida confirmada!', 'O motorista foi avisado.');
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível confirmar a corrida.');
        } finally {
            loadRides();
        }
    };

    const handleCancel = async (rideId: string) => {
        try {
            await api.put(`/api/rides/${rideId}/status`, { status: 'cancelada' });
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível cancelar a corrida.');
        } finally {
            loadRides();
        }
    };

    const handleNextMonth = () => { setCurrentDate(new Date(year, month + 1, 1)); setSelectedDay(1); };
    const handlePrevMonth = () => { setCurrentDate(new Date(year, month - 1, 1)); setSelectedDay(1); };

    function driverLabel(ride: any) {
        return ride.driverId?.userId?.nome ?? 'Aguardando motorista';
    }

    function formatBRL(v: number) {
        return `R$ ${(v ?? 0).toFixed(2).replace('.', ',')}`;
    }

    function formatDate(data?: string) {
        if (!data) return '';
        const [y, m, d] = data.split('-');
        return `${d}/${m}/${y}`;
    }

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Minhas viagens" showBackButton={!isDesktop} onBackPress={() => navigate('PassengerDashboard')}>
                <MonthDayStrip
                    year={year}
                    month={month}
                    selectedDay={selectedDay}
                    daysWithRides={daysWithRides}
                    onPrevMonth={handlePrevMonth}
                    onNextMonth={handleNextMonth}
                    onSelectDay={setSelectedDay}
                    light={isDesktop}
                />
            </DriverHeader>

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false}>

                {/* Orçamentos (independente do dia) */}
                {pendingQuotes.length > 0 && (
                    <View className="mb-6">
                        <Text className="text-ink font-bold text-lg mb-3">Orçamentos</Text>
                        {pendingQuotes.map((ride) => (
                            <View key={ride._id} className="bg-background-paper p-5 rounded-2xl border border-surface-border mb-3">
                                <View className="flex-row items-center justify-between mb-4">
                                    <Text className="text-ink font-bold text-base flex-1" numberOfLines={1}>{driverLabel(ride)}</Text>
                                    <Text className="text-surface-muted text-sm ml-2">{formatDate(ride.data)} às {ride.hora}</Text>
                                </View>
                                <RouteLine origin={ride.origem} destination={ride.destino} compact />

                                {ride.status === 'aguardando_confirmacao' ? (
                                    <>
                                        <View className="flex-row justify-between items-center bg-surface-subtle rounded-xl p-4 mt-4">
                                            <Text className="text-ink-soft font-semibold">Valor proposto</Text>
                                            <Text className="text-ink font-bold text-2xl">{formatBRL(ride.valor)}</Text>
                                        </View>
                                        <View className="flex-row mt-4" style={{ gap: 10 }}>
                                            <TouchableOpacity
                                                accessibilityRole="button"
                                                className="flex-1 items-center justify-center rounded-xl border border-red-200"
                                                style={{ minHeight: 48 }}
                                                onPress={() => handleCancel(ride._id)}
                                                activeOpacity={0.7}
                                            >
                                                <Text className="text-status-danger font-bold">Recusar</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                accessibilityRole="button"
                                                className="flex-row items-center justify-center rounded-xl bg-accent"
                                                style={{ minHeight: 48, flex: 2 }}
                                                onPress={() => handleConfirm(ride._id)}
                                                activeOpacity={0.85}
                                            >
                                                <Ionicons name="checkmark-circle" size={18} color="#1A237E" />
                                                <Text className="text-primary font-bold ml-2">Aceitar orçamento</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </>
                                ) : (
                                    <View className="flex-row items-center bg-yellow-50 border border-yellow-200 rounded-xl p-3 mt-4">
                                        <ActivityIndicator size="small" color="#B45309" />
                                        <Text className="text-yellow-800 text-sm font-semibold ml-2 flex-1">Aguardando o motorista enviar o valor.</Text>
                                        <TouchableOpacity accessibilityRole="button" onPress={() => handleCancel(ride._id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                            <Text className="text-status-danger text-sm font-bold">Cancelar</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                        ))}
                    </View>
                )}

                <Text className="text-ink font-bold text-lg mb-3">{selectedDay} de {monthNames[month].toLowerCase()}</Text>

                {loading ? (
                    <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 20 }} />
                ) : ridesForDay.length > 0 ? (
                    ridesForDay.map((ride) => (
                        <PassengerAgendaCard
                            key={ride._id}
                            time={ride.hora}
                            driverName={driverLabel(ride)}
                            status={ride.status}
                            onCancel={() => handleCancel(ride._id)}
                            onReschedule={() => navigate('NewBooking')}
                        />
                    ))
                ) : pendingQuotes.length === 0 ? (
                    <EmptyState
                        iconName="car-sport-outline"
                        title="Nenhuma viagem neste dia"
                        description="Agende uma corrida com seu motorista."
                        actionTitle="Agendar corrida"
                        onAction={() => navigate('NewBooking')}
                    />
                ) : (
                    <Text className="text-surface-muted text-center py-6">Nenhuma viagem confirmada neste dia.</Text>
                )}
            </ScrollView>

            <PassengerBottomNav currentScreen="PassengerAgenda" navigate={navigate} />
        </SafeAreaView>
    );
}
