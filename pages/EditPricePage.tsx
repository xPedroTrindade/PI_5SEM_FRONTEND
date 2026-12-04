import React, { useEffect, useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Alert } from '../utils/alert';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { DriverHeader } from '../components/DriverHeader';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string) => void;
}

const toInput = (v: unknown) => (v != null && Number(v) > 0 ? Number(v).toFixed(2).replace('.', ',') : '');
const parse = (v: string) => { const n = parseFloat(v.trim().replace(',', '.')); return isNaN(n) ? NaN : n; };

// Padrões do orçamento: preço por km e combustível ficam no perfil; o consumo vem do veículo.
// A calculadora do orçamento já abre com esses valores (dá para ajustar caso a caso).
export default function EditPricePage({ navigate }: Props) {
    const { driver, refreshDriver } = useAuth();
    const { isDesktop } = useResponsive();
    const [price, setPrice] = useState('');
    const [fuel, setFuel] = useState('');
    const [consumo, setConsumo] = useState<number | null>(null);
    const [fetching, setFetching] = useState(true);
    const [loading, setLoading] = useState(false);

    // Lê do servidor (não da memória do app), para mostrar sempre o que está salvo.
    useEffect(() => {
        if (!driver?.driverId) { setFetching(false); return; }
        Promise.all([
            api.get(`/api/drivers/${driver.driverId}`).then(({ data }) => {
                setPrice(toInput(data.precoKm));
                setFuel(toInput(data.combustivelPreco));
            }),
            api.get(`/api/vehicles/driver/${driver.driverId}`)
                .then(({ data }) => setConsumo(data?.consumoMedio ? Number(data.consumoMedio) : null))
                .catch(() => setConsumo(null)),
        ]).catch(() => {}).finally(() => setFetching(false));
    }, [driver?.driverId]);

    async function handleSave() {
        const precoKm = parse(price);
        const combustivelPreco = parse(fuel);
        if (isNaN(precoKm) || precoKm <= 0) {
            Alert.alert('Atenção', 'Informe um preço por km maior que zero.');
            return;
        }
        if (fuel.trim() && (isNaN(combustivelPreco) || combustivelPreco <= 0)) {
            Alert.alert('Atenção', 'Informe um preço de combustível válido, ou deixe em branco.');
            return;
        }
        setLoading(true);
        try {
            await api.put(`/api/drivers/${driver?.driverId}/pricing`, {
                precoKm,
                ...(fuel.trim() ? { combustivelPreco } : {}),
            });
            await refreshDriver(); // atualiza o app: orçamento e perfil passam a usar os valores novos
            Alert.alert('Salvo', 'Seus valores padrão foram atualizados.', [{ text: 'OK', onPress: () => navigate('DriverSettings') }]);
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível salvar.');
        } finally {
            setLoading(false);
        }
    }

    const exemplo = parse(price) > 0 ? `Com R$ ${price}/km, uma corrida de 20 km sugere R$ ${(parse(price) * 20).toFixed(2).replace('.', ',')}.` : 'Exemplo: 3,50 numa corrida de 20 km sugere R$ 70,00.';

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Preço e custos" showBackButton onBackPress={() => navigate('DriverSettings')} />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} keyboardShouldPersistTaps="handled">
                <View style={isDesktop ? { maxWidth: 620 } : undefined}>
                    <Text className="text-surface-muted text-base mb-5 leading-6">
                        Estes valores já vêm preenchidos quando você faz um orçamento. Lá você ainda pode ajustar cada corrida.
                    </Text>

                    {fetching ? (
                        <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 24 }} />
                    ) : (
                        <>
                            <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                                <Text className="text-ink font-bold text-lg mb-4">Quanto você cobra</Text>
                                <CustomInput label="Preço por km (R$)" hint={exemplo} iconName="pricetag-outline"
                                    value={price} onChangeText={setPrice} placeholder="3,50" keyboardType="numeric" />
                            </View>

                            <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                                <Text className="text-ink font-bold text-lg mb-4">Seus custos</Text>
                                <CustomInput label="Preço do combustível (R$/litro)" hint="Atualize quando o preço do posto mudar."
                                    iconName="water-outline" value={fuel} onChangeText={setFuel} placeholder="5,80" keyboardType="numeric" />

                                <TouchableOpacity accessibilityRole="button" onPress={() => navigate('CarRegistration')}
                                    className="flex-row items-center bg-surface-subtle rounded-xl px-4 py-3">
                                    <Ionicons name="speedometer-outline" size={20} color="#1A237E" />
                                    <View className="flex-1 ml-3">
                                        <Text className="text-ink font-semibold">Consumo do carro</Text>
                                        <Text className="text-surface-muted text-sm">
                                            {consumo ? `${consumo.toFixed(1).replace('.', ',')} km/l (do seu veículo)` : 'Não cadastrado. Toque para cadastrar o veículo.'}
                                        </Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={18} color="#646A8A" />
                                </TouchableOpacity>
                            </View>

                            <PrimaryButton title="Salvar valores" icon="checkmark" onPress={handleSave} loading={loading} />
                        </>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
