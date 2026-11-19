import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';
import { PrimaryButton } from '../components/PrimaryButton';
import api from '../config/api';
import { isActive } from '../utils/rideStatus';

interface Props {
    navigate: (screen: string, params?: any) => void;
    ride?: any;
    // Tela de origem, para o botão voltar (agenda, dashboard, notificações...).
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

export default function RideDetailsPage({ navigate, ride, backTo = 'DriverDashboard' }: Props) {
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
        <View className="flex-row items-center bg-primary pt-12 pb-6 px-4 shadow-sm rounded-b-[40px]">
            <TouchableOpacity onPress={() => navigate(backTo)} className="p-2">
                <Ionicons name="arrow-back" size={24} color="#ffffff" />
            </TouchableOpacity>
            <Text className="text-white text-xl font-bold ml-2">Detalhes da Corrida</Text>
        </View>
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

    return (
        <SafeAreaView className="flex-1 bg-background">
            {header}

            <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
                {/* Info do Passageiro */}
                <View className="flex-row items-center bg-background-paper p-4 rounded-2xl shadow-sm border border-surface-border mb-6">
                    <Avatar size="lg" />
                    <View className="ml-4 flex-1">
                        <Text className="text-xl font-bold text-primary">{ride.passageiroNome}</Text>
                        <Text className="text-surface-muted">{formatDate(ride.data)} às {ride.hora}</Text>
                    </View>
                    <StatusBadge status={ride.status} />
                </View>

                {/* Detalhes da Rota */}
                <View className="bg-background-paper p-5 rounded-2xl shadow-sm border border-surface-border mb-6">
                    <Text className="text-primary font-bold mb-4 uppercase text-xs tracking-widest">Trajeto</Text>

                    <View className="flex-row mb-6">
                        <View className="items-center mr-4">
                            <View className="w-3 h-3 rounded-full bg-status-info" />
                            <View className="w-0.5 h-10 bg-gray-200 my-1" />
                            <View className="w-3 h-3 rounded-full bg-status-danger" />
                        </View>
                        <View className="flex-1 justify-between">
                            <View>
                                <Text className="text-surface-muted text-xs">Origem</Text>
                                <Text className="text-primary font-bold">{ride.origem}</Text>
                            </View>
                            <View className="mt-4">
                                <Text className="text-surface-muted text-xs">Destino</Text>
                                <Text className="text-primary font-bold">{ride.destino}</Text>
                            </View>
                        </View>
                    </View>

                    <View className="flex-row justify-between border-t border-gray-100 pt-4">
                        <View>
                            <Text className="text-surface-muted text-xs">Distância</Text>
                            <Text className="text-lg font-bold text-primary">
                                {/* distanciaKm é a ida; o servidor dobra quando é ida e volta */}
                                {ride.idaVolta
                                    ? `${Math.round((ride.distanciaKm ?? 0) * 2 * 100) / 100} km (ida e volta)`
                                    : `${ride.distanciaKm} km`}
                            </Text>
                        </View>
                        <View className="items-end">
                            <Text className="text-surface-muted text-xs">Valor</Text>
                            <Text className="text-lg font-bold text-primary">
                                {awaitingQuote ? 'A orçar' : formatBRL(ride.valor)}
                            </Text>
                        </View>
                    </View>

                    {/* Custo e lucro: calculados pelo servidor, o app só exibe */}
                    {!awaitingQuote && ride.lucroLiquido != null && (
                        <View className="border-t border-gray-100 pt-4 mt-4">
                            <View className="flex-row justify-between mb-1">
                                <Text className="text-surface-muted text-sm">Custo (combustível + pedágio)</Text>
                                <Text className="text-status-danger font-bold">{formatBRL(ride.custoTotal)}</Text>
                            </View>
                            <View className="flex-row justify-between">
                                <Text className="text-surface-muted text-sm">Lucro líquido</Text>
                                <Text className="text-status-success font-bold">{formatBRL(ride.lucroLiquido)}</Text>
                            </View>
                        </View>
                    )}
                </View>

                {busy && <ActivityIndicator size="large" color="#1A237E" style={{ marginBottom: 16 }} />}

                {!busy && awaitingQuote && (
                    <PrimaryButton title="Enviar Orçamento" onPress={() => navigate('BookingRequests')} />
                )}
                {!busy && ride.status === 'aguardando_confirmacao' && (
                    <View className="flex-row items-center bg-yellow-50 rounded-xl p-3 mb-2">
                        <Ionicons name="hourglass-outline" size={18} color="#B45309" />
                        <Text className="text-yellow-700 text-sm font-bold ml-2 flex-1">
                            Orçamento enviado. Aguardando o passageiro confirmar.
                        </Text>
                    </View>
                )}
                {!busy && ride.status === 'confirmada' && (
                    <PrimaryButton
                        title="Iniciar Corrida"
                        onPress={() => changeStatus('em_andamento', 'Corrida iniciada!', 'Status atualizado para Em andamento.')}
                    />
                )}
                {!busy && ride.status === 'em_andamento' && (
                    <PrimaryButton
                        title="Concluir Corrida"
                        onPress={() => changeStatus('concluida', 'Concluída!', 'Corrida finalizada. O lucro entrou no seu histórico.')}
                    />
                )}

                {!busy && isActive(ride.status) && (
                    <TouchableOpacity className="mt-4 items-center p-2" onPress={handleCancel}>
                        <Text className="text-status-danger font-bold">Cancelar Corrida</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
