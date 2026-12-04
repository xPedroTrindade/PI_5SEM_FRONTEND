import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';
import { PrimaryButton } from '../components/PrimaryButton';
import { DriverHeader } from '../components/DriverHeader';
import { RouteLine } from '../components/RouteLine';
import { useResponsive } from '../hooks/useResponsive';
import api from '../config/api';
import { isActive } from '../utils/rideStatus';

interface Props {
    navigate: (screen: string, params?: any) => void;
    ride?: any;
    // Tela de origem, para o botão voltar (agenda, dashboard, notificações...).
    backTo?: string;
}

// Corridas que ainda não começaram podem ser editadas (data, horário, endereços, valor).
const EDITAVEIS = ['aguardando_orcamento', 'aguardando_confirmacao', 'confirmada'];

function formatBRL(v?: number) {
    return `R$ ${(v ?? 0).toFixed(2).replace('.', ',')}`;
}

function formatDate(data?: string) {
    if (!data) return '';
    const [y, m, d] = data.split('-');
    return `${d}/${m}/${y}`;
}

export default function RideDetailsPage({ navigate, ride, backTo = 'DriverDashboard' }: Props) {
    const { isDesktop } = useResponsive();
    const [busy, setBusy] = useState(false);

    // Muda o status no servidor. A API valida a transição (409) e o papel (403)
    // e devolve a mensagem em `error`.
    async function changeStatus(status: 'em_andamento' | 'concluida' | 'cancelada', successTitle: string, successMsg: string) {
        if (!ride?._id || busy) return;
        setBusy(true);
        try {
            await api.put(`/api/rides/${ride._id}/status`, { status });
            Alert.alert(successTitle, successMsg, [{ text: 'OK', onPress: () => navigate(backTo) }]);
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível atualizar a corrida.');
        } finally {
            setBusy(false);
        }
    }

    function handleCancel() {
        Alert.alert('Cancelar', 'Tem certeza que deseja cancelar esta corrida?', [
            { text: 'Voltar', style: 'cancel' },
            {
                text: 'Cancelar corrida', style: 'destructive',
                onPress: () => changeStatus('cancelada', 'Corrida cancelada', 'O passageiro será avisado.'),
            },
        ]);
    }

    const header = (
        <DriverHeader title="Detalhes da corrida" showBackButton onBackPress={() => navigate(backTo)} />
    );

    if (!ride) {
        return (
            <SafeAreaView className="flex-1 bg-background">
                {header}
                <View className="flex-1 items-center justify-center">
                    <Text className="text-surface-muted">Nenhuma corrida selecionada.</Text>
                </View>
            </SafeAreaView>
        );
    }

    const awaitingQuote = ride.status === 'aguardando_orcamento';
    // distanciaKm é a ida; o servidor dobra quando é ida e volta
    const distanceLabel = ride.idaVolta
        ? `${Math.round((ride.distanciaKm ?? 0) * 2 * 100) / 100} km (ida e volta)`
        : `${ride.distanciaKm} km`;

    const passengerCard = (
        <View className="flex-row items-center bg-background-paper p-4 rounded-2xl border border-surface-border mb-4">
            <Avatar size="lg" />
            <View className="ml-4 flex-1">
                <Text className="text-ink font-bold text-lg" numberOfLines={1}>{ride.passageiroNome}</Text>
                <View className="flex-row items-center mt-0.5">
                    <Ionicons name="calendar-outline" size={14} color="#646A8A" />
                    <Text className="text-surface-muted ml-1">{formatDate(ride.data)} às {ride.hora}</Text>
                </View>
            </View>
            <StatusBadge status={ride.status} />
        </View>
    );

    const routeCard = (
        <View className="bg-background-paper p-5 rounded-2xl border border-surface-border mb-4">
            <Text className="text-ink font-bold text-base mb-4">Trajeto</Text>
            <RouteLine origin={ride.origem} destination={ride.destino} />
        </View>
    );

    const moneyCard = (
        <View className="bg-background-paper p-5 rounded-2xl border border-surface-border mb-4">
            <View className="flex-row" style={{ gap: 12 }}>
                <View className="flex-1 bg-surface-subtle rounded-xl p-3">
                    <Text className="text-surface-muted text-xs mb-1">Distância</Text>
                    <Text className="text-ink font-bold text-base">{distanceLabel}</Text>
                </View>
                <View className="flex-1 bg-surface-subtle rounded-xl p-3">
                    <Text className="text-surface-muted text-xs mb-1">Valor</Text>
                    <Text className="text-ink font-bold text-base">{awaitingQuote ? 'A orçar' : formatBRL(ride.valor)}</Text>
                </View>
            </View>

            {/* Custo e lucro: calculados pelo servidor, o app só exibe */}
            {!awaitingQuote && ride.lucroLiquido != null && (
                <View className="mt-4 pt-4 border-t border-surface-border">
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-ink-soft">Custos (combustível + pedágio)</Text>
                        <Text className="text-status-danger font-bold">{formatBRL(ride.custoTotal)}</Text>
                    </View>
                    <View className="flex-row justify-between items-center">
                        <Text className="text-ink font-semibold">Lucro líquido</Text>
                        <Text className="text-status-success font-bold text-xl">{formatBRL(ride.lucroLiquido)}</Text>
                    </View>
                </View>
            )}
        </View>
    );

    const actions = (
        <View>
            {busy && <ActivityIndicator size="large" color="#1A237E" style={{ marginBottom: 16 }} />}

            {!busy && awaitingQuote && (
                <PrimaryButton title="Enviar orçamento" icon="pricetag-outline" onPress={() => navigate('BookingRequests')} />
            )}
            {!busy && ride.status === 'aguardando_confirmacao' && (
                <View className="flex-row items-center bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                    <Ionicons name="hourglass-outline" size={20} color="#B45309" />
                    <Text className="text-yellow-800 font-semibold ml-3 flex-1">
                        Orçamento enviado. Aguardando o passageiro aceitar.
                    </Text>
                </View>
            )}
            {!busy && ride.status === 'confirmada' && (
                <PrimaryButton
                    title="Iniciar corrida"
                    icon="play"
                    onPress={() => changeStatus('em_andamento', 'Corrida iniciada!', 'Status atualizado para Em andamento.')}
                />
            )}
            {!busy && ride.status === 'em_andamento' && (
                <PrimaryButton
                    title="Concluir corrida"
                    icon="flag"
                    onPress={() => changeStatus('concluida', 'Concluída!', 'Corrida finalizada. O lucro entrou no seu histórico.')}
                />
            )}

            {/* Editar: só antes de começar (o servidor confere de novo) */}
            {!busy && EDITAVEIS.includes(ride.status) && (
                <PrimaryButton title="Editar corrida" icon="create-outline" variant="outline"
                    onPress={() => navigate('EditRide', { ride, backTo })} style={{ marginTop: 12 }} />
            )}

            {!busy && isActive(ride.status) && (
                <PrimaryButton title="Cancelar corrida" variant="danger" onPress={handleCancel} style={{ marginTop: 12 }} />
            )}
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            {header}

            <ScrollView contentContainerStyle={{ padding: isDesktop ? 32 : 20, paddingTop: isDesktop ? 8 : 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
                {isDesktop ? (
                    <View className="flex-row" style={{ gap: 24 }}>
                        <View style={{ flex: 1.3 }}>
                            {passengerCard}
                            {routeCard}
                        </View>
                        <View style={{ flex: 1 }}>
                            {moneyCard}
                            {actions}
                        </View>
                    </View>
                ) : (
                    <>
                        {passengerCard}
                        {routeCard}
                        {moneyCard}
                        {actions}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
