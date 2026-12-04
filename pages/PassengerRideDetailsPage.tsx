import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';
import { PrimaryButton } from '../components/PrimaryButton';
import api from '../config/api';
import { isActive, isFinal } from '../utils/rideStatus';
import { DriverHeader } from '../components/DriverHeader';
import { RouteLine } from '../components/RouteLine';
import { useResponsive, contentPadding } from '../hooks/useResponsive';

interface Props {
    navigate: (screen: string, params?: any) => void;
    ride?: any;
    // Tela de origem, para o botão voltar.
    backTo?: string;
}

function formatBRL(v?: number) {
    return `R$ ${(v ?? 0).toFixed(2).replace('.', ',')}`;
}

function formatDate(data?: string) {
    if (!data) return '';
    const [y, m, d] = data.split('-');
    return `${d}/${m}/${y}`;
}

export default function PassengerRideDetailsPage({ navigate, ride, backTo = 'PassengerHistory' }: Props) {
    const { isDesktop } = useResponsive();
    const [busy, setBusy] = useState(false);
    const driverName = ride?.driverId?.userId?.nome ?? 'Motorista';

    async function run(action: () => Promise<unknown>, title: string, msg: string) {
        if (busy) return;
        setBusy(true);
        try {
            await action();
            Alert.alert(title, msg, [{ text: 'OK', onPress: () => navigate('PassengerAgenda') }]);
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível atualizar a corrida.');
        } finally {
            setBusy(false);
        }
    }

    const handleConfirm = () => run(
        () => api.put(`/api/rides/${ride._id}/confirm`),
        'Corrida confirmada!', 'O motorista foi avisado.',
    );

    const handleCancel = () => Alert.alert('Cancelar', 'Tem certeza que deseja cancelar esta corrida?', [
        { text: 'Voltar', style: 'cancel' },
        {
            text: 'Cancelar corrida', style: 'destructive',
            onPress: () => run(
                () => api.put(`/api/rides/${ride._id}/status`, { status: 'cancelada' }),
                'Corrida cancelada', 'O motorista foi avisado.',
            ),
        },
    ]);

    const header = (
        <DriverHeader title="Detalhes da viagem" showBackButton onBackPress={() => navigate(backTo)} />
    );

    if (!ride) {
        return (
            <SafeAreaView className="flex-1 bg-background">
                {header}
                <View className="flex-1 items-center justify-center">
                    <Text className="text-surface-muted">Nenhuma viagem selecionada.</Text>
                </View>
            </SafeAreaView>
        );
    }

    const awaitingQuote = ride.status === 'aguardando_orcamento';
    const valorText = awaitingQuote ? 'A orçar' : formatBRL(ride.valor);

    return (
        <SafeAreaView className="flex-1 bg-background">
            {header}

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false}>
                <View style={isDesktop ? { maxWidth: 720 } : undefined}>
                    <View className="flex-row items-center bg-background-paper p-4 rounded-2xl border border-surface-border mb-4">
                        <Avatar size="lg" />
                        <View className="ml-4 flex-1">
                            <Text className="text-surface-muted text-xs">Motorista</Text>
                            <Text className="text-ink font-bold text-lg" numberOfLines={1}>{driverName}</Text>
                            <Text className="text-surface-muted text-sm">{formatDate(ride.data)} às {ride.hora}</Text>
                        </View>
                        <StatusBadge status={ride.status} />
                    </View>

                    <View className="bg-background-paper p-5 rounded-2xl border border-surface-border mb-4">
                        <Text className="text-ink font-bold text-base mb-4">Trajeto</Text>
                        <RouteLine origin={ride.origem} destination={ride.destino} />
                    </View>

                    <View className="bg-background-paper p-5 rounded-2xl border border-surface-border mb-4">
                        <Text className="text-ink font-bold text-base mb-4">
                            {ride.status === 'aguardando_confirmacao' ? 'Orçamento' : 'Valores'}
                        </Text>
                        <View className="flex-row justify-between mb-3">
                            <Text className="text-ink-soft">Distância</Text>
                            <Text className="text-ink font-semibold">{ride.distanciaKm} km</Text>
                        </View>
                        <View className="flex-row justify-between items-center pt-3 border-t border-surface-border">
                            <Text className="text-ink font-semibold">Total</Text>
                            <Text className="text-ink font-bold text-xl">{valorText}</Text>
                        </View>
                    </View>

                    {busy && <ActivityIndicator size="large" color="#1A237E" style={{ marginBottom: 16 }} />}

                    {!busy && awaitingQuote && (
                        <View className="flex-row items-center bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-2">
                            <Ionicons name="hourglass-outline" size={20} color="#B45309" />
                            <Text className="text-yellow-800 font-semibold ml-3 flex-1">Aguardando o motorista enviar o valor.</Text>
                        </View>
                    )}

                    {!busy && ride.status === 'aguardando_confirmacao' && (
                        <PrimaryButton title={`Aceitar por ${formatBRL(ride.valor)}`} icon="checkmark-circle-outline" onPress={handleConfirm} />
                    )}

                    {!busy && isActive(ride.status) && (
                        <PrimaryButton title="Cancelar corrida" variant="danger" onPress={handleCancel} style={{ marginTop: 12 }} />
                    )}

                    {isFinal(ride.status) && (
                        <PrimaryButton title="Agendar outra corrida" icon="add" onPress={() => navigate('NewBooking')} />
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
