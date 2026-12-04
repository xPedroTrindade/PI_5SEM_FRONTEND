import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { BookingRequestCard } from '../components/BookingRequestCard';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { EmptyState } from '../components/EmptyState';
import { DriverHeader } from '../components/DriverHeader';
import { RouteLine } from '../components/RouteLine';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive } from '../hooks/useResponsive';
import api from '../config/api';

export default function BookingRequestsPage({ navigate }: { navigate: (screen: string) => void }) {
    const { driver } = useAuth();
    const { isDesktop } = useResponsive();
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [quoteFor, setQuoteFor] = useState<any | null>(null);
    const [quoteValue, setQuoteValue] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const loadPending = useCallback(async () => {
        if (!driver?.driverId) return;
        setLoading(true);
        try {
            const { data } = await api.get(`/api/rides/driver/${driver.driverId}`);
            const pending = (Array.isArray(data) ? data : []).filter((r: any) => r.status === 'aguardando_orcamento');
            setRequests(pending);
        } catch {}
        finally { setLoading(false); }
    }, [driver?.driverId]);

    useEffect(() => { loadPending(); }, [loadPending]);

    function openQuote(ride: any) {
        // Pré-preenche com a sugestão: seu preço/km configurado × distância (se houver)
        const suggested = driver?.precoKm && driver.precoKm > 0
            ? (driver.precoKm * (ride.distanciaKm ?? 0)).toFixed(2).replace('.', ',')
            : '';
        setQuoteValue(suggested);
        setQuoteFor(ride);
    }

    async function submitQuote() {
        if (!quoteFor) return;
        const valor = parseFloat(quoteValue.replace(',', '.'));
        if (isNaN(valor) || valor <= 0) {
            Alert.alert('Atenção', 'Informe um valor válido maior que zero.');
            return;
        }
        setSubmitting(true);
        try {
            await api.put(`/api/rides/${quoteFor._id}/quote`, { valor });
            setQuoteFor(null);
            setQuoteValue('');
            loadPending();
            Alert.alert('Orçamento enviado', 'O passageiro vai receber o valor para confirmar.');
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível enviar o orçamento.');
            // 409: o pedido mudou (ex.: passageiro cancelou). Recarrega para sumir da lista.
            if (err.response?.status === 409) { setQuoteFor(null); loadPending(); }
        } finally {
            setSubmitting(false);
        }
    }

    const handleDecline = async (rideId: string) => {
        try {
            await api.put(`/api/rides/${rideId}/status`, { status: 'cancelada' });
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível recusar o pedido.');
        } finally {
            loadPending();
        }
    };

    function formatDateTime(data: string, hora: string) {
        const [, m, d] = data.split('-');
        return `${d}/${m} às ${hora}`;
    }

    const suggestedHint = driver?.precoKm && driver.precoKm > 0
        ? `Sugestão pelo seu preço por km (R$ ${driver.precoKm.toFixed(2).replace('.', ',')}/km × distância).`
        : 'Defina seu preço por km no Perfil para receber uma sugestão automática.';

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader
                title="Pedidos para orçar"
                subtitle={requests.length > 0 ? `${requests.length} aguardando seu valor` : undefined}
                showBackButton
                onBackPress={() => navigate('DriverDashboard')}
            />

            <ScrollView contentContainerStyle={{ padding: isDesktop ? 32 : 20, paddingTop: isDesktop ? 8 : 20 }} showsVerticalScrollIndicator={false}>
                <Text className="text-surface-muted mb-5 text-base">
                    Envie o valor de cada pedido. A corrida fecha quando o passageiro aceitar.
                </Text>

                {loading ? (
                    <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 20 }} />
                ) : requests.length > 0 ? (
                    <View style={isDesktop ? { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8 } : undefined}>
                        {requests.map((req) => (
                            <View key={req._id} style={isDesktop ? { width: '50%', paddingHorizontal: 8 } : undefined}>
                                <BookingRequestCard
                                    passengerName={req.passageiroNome}
                                    time={formatDateTime(req.data, req.hora)}
                                    pickup={req.origem}
                                    destination={req.destino}
                                    distance={`${req.distanciaKm} km`}
                                    onQuote={() => openQuote(req)}
                                    onDecline={() => handleDecline(req._id)}
                                />
                            </View>
                        ))}
                    </View>
                ) : (
                    <EmptyState
                        iconName="checkmark-done-circle-outline"
                        title="Nenhum pedido para orçar"
                        description="Quando um passageiro pedir uma corrida, ela aparece aqui para você enviar o valor."
                    />
                )}
            </ScrollView>

            {/* Janela de orçamento */}
            <Modal visible={!!quoteFor} transparent animationType="fade" onRequestClose={() => setQuoteFor(null)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(14,20,82,0.45)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
                    <View className="bg-background-paper rounded-2xl p-6 w-full" style={{ maxWidth: 460 }}>
                        <View className="flex-row items-start justify-between mb-4">
                            <View className="flex-1">
                                <Text className="text-ink font-bold text-xl">Enviar orçamento</Text>
                                <Text className="text-surface-muted text-sm mt-0.5">{quoteFor?.passageiroNome}</Text>
                            </View>
                            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Fechar" onPress={() => setQuoteFor(null)} style={{ padding: 4 }}>
                                <Ionicons name="close" size={22} color="#646A8A" />
                            </TouchableOpacity>
                        </View>

                        {quoteFor && (
                            <View className="bg-surface-subtle rounded-xl p-4 mb-4">
                                <RouteLine origin={quoteFor.origem} destination={quoteFor.destino} compact />
                                <Text className="text-surface-muted text-sm mt-3">Distância: {quoteFor.distanciaKm} km</Text>
                            </View>
                        )}

                        <CustomInput
                            label="Valor da corrida (R$)"
                            hint={suggestedHint}
                            iconName="cash-outline"
                            placeholder="0,00"
                            keyboardType="numeric"
                            value={quoteValue}
                            onChangeText={setQuoteValue}
                        />

                        <PrimaryButton title="Enviar orçamento" icon="send" onPress={submitQuote} loading={submitting} />
                        <PrimaryButton title="Cancelar" variant="ghost" onPress={() => setQuoteFor(null)} />
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
