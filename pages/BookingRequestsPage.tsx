import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { Alert } from '../utils/alert';
import { BookingRequestCard } from '../components/BookingRequestCard';
import { EmptyState } from '../components/EmptyState';
import { DriverHeader } from '../components/DriverHeader';
import { QuoteCalculatorModal, QuotePayload } from '../components/QuoteCalculatorModal';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive } from '../hooks/useResponsive';
import api from '../config/api';

export default function BookingRequestsPage({ navigate }: { navigate: (screen: string) => void }) {
    const { driver, refreshDriver } = useAuth();
    const { isDesktop } = useResponsive();
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [quoteFor, setQuoteFor] = useState<any | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [vehicleConsumption, setVehicleConsumption] = useState<number | null>(null);

    // Consumo do veículo cadastrado: base do custo de combustível na calculadora.
    useEffect(() => {
        if (!driver?.driverId) return;
        api.get(`/api/vehicles/driver/${driver.driverId}`)
            .then(({ data }) => setVehicleConsumption(data?.consumoMedio ? Number(data.consumoMedio) : null))
            .catch(() => {});
    }, [driver?.driverId]);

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
        setQuoteFor(ride);
    }

    async function submitQuote(payload: QuotePayload, savePricePerKm: boolean) {
        if (!quoteFor) return;
        if (!(payload.valor > 0)) {
            Alert.alert('Atenção', 'Informe um valor válido maior que zero.');
            return;
        }
        setSubmitting(true);
        try {
            await api.put(`/api/rides/${quoteFor._id}/quote`, payload);
            // Primeiro orçamento sem preço/km no perfil: guarda para as próximas sugestões.
            if (savePricePerKm && driver?.driverId) {
                await api.put(`/api/drivers/${driver.driverId}/pricing`, { precoKm: payload.precoKm }).catch(() => {});
                await refreshDriver().catch(() => {});
            }
            setQuoteFor(null);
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

            {/* Calculadora do orçamento: sugestão, custos e lucro */}
            <QuoteCalculatorModal
                ride={quoteFor}
                defaultPricePerKm={driver?.precoKm}
                vehicleConsumption={vehicleConsumption}
                submitting={submitting}
                onClose={() => setQuoteFor(null)}
                onSubmit={submitQuote}
            />
        </SafeAreaView>
    );
}
