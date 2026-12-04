import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView } from 'react-native';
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

export default function EditPricePage({ navigate }: Props) {
    const { driver } = useAuth();
    const { isDesktop } = useResponsive();
    const [price, setPrice] = useState(driver?.precoKm ? driver.precoKm.toString().replace('.', ',') : '');
    const [loading, setLoading] = useState(false);

    async function handleSave() {
        const value = parseFloat(price.replace(',', '.'));
        if (isNaN(value) || value <= 0) {
            Alert.alert('Atenção', 'Informe um valor válido maior que zero.');
            return;
        }
        setLoading(true);
        try {
            await api.put(`/api/drivers/${driver?.driverId}/pricing`, { precoKm: value });
            Alert.alert('Sucesso', 'Preço atualizado!', [{ text: 'OK', onPress: () => navigate('DriverSettings') }]);
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível atualizar.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Preço por km" showBackButton onBackPress={() => navigate('DriverSettings')} />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} keyboardShouldPersistTaps="handled">
                <View className="bg-background-paper rounded-2xl border border-surface-border p-5" style={isDesktop ? { maxWidth: 560 } : undefined}>
                    <Text className="text-ink-soft text-base mb-5 leading-6">
                        É o valor bruto que você quer receber por quilômetro. Ele é usado para sugerir o preço dos orçamentos.
                    </Text>

                    <CustomInput
                        label="Valor por km (R$)"
                        hint="Exemplo: 3,50 numa corrida de 20 km sugere R$ 70,00."
                        iconName="cash-outline"
                        value={price}
                        onChangeText={setPrice}
                        placeholder="3,50"
                        keyboardType="numeric"
                    />

                    <PrimaryButton title="Salvar preço" onPress={handleSave} loading={loading} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
