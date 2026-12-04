import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Alert } from '../utils/alert';
import { CustomInput } from '../components/CustomInput';
import { CustomCheckbox } from '../components/CustomCheckbox';
import { PrimaryButton } from '../components/PrimaryButton';
import { DriverHeader } from '../components/DriverHeader';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string) => void;
}

export default function CarRegistrationPage({ navigate }: Props) {
    const { driver } = useAuth();
    const { isDesktop } = useResponsive();
    const [vehicleId, setVehicleId] = useState<string | null>(null);
    const [carModel, setCarModel] = useState('');
    const [licensePlate, setLicensePlate] = useState('');
    const [capacity, setCapacity] = useState('');
    const [fuelConsumption, setFuelConsumption] = useState('');
    const [acceptsPets, setAcceptsPets] = useState(false);
    const [acceptsChildSeat, setAcceptsChildSeat] = useState(false);
    const [acceptsVolume, setAcceptsVolume] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        async function loadVehicle() {
            try {
                const { data } = await api.get(`/api/vehicles/driver/${driver?.driverId}`);
                setVehicleId(data._id);
                setCarModel(data.modelo ?? '');
                setLicensePlate(data.placa ?? '');
                setCapacity(data.lugares?.toString() ?? '');
                setFuelConsumption(data.consumoMedio?.toString().replace('.', ',') ?? '');
                setAcceptsPets(data.aceitaPets ?? false);
                setAcceptsChildSeat(data.aceitaCadeirinha ?? false);
                setAcceptsVolume(data.aceitaVolumes ?? false);
            } catch {}
            finally { setFetching(false); }
        }
        if (driver?.driverId) loadVehicle();
        else setFetching(false);
    }, [driver?.driverId]);

    async function handleSave() {
        if (!carModel.trim() || !licensePlate.trim()) {
            Alert.alert('Atenção', 'Modelo e placa são obrigatórios.');
            return;
        }
        setLoading(true);
        const payload: Record<string, any> = {
            driverId: driver?.driverId,
            modelo: carModel.trim(),
            placa: licensePlate.trim().toUpperCase(),
            aceitaPets: acceptsPets,
            aceitaCadeirinha: acceptsChildSeat,
            aceitaVolumes: acceptsVolume,
        };
        if (fuelConsumption.trim()) {
            payload.consumoMedio = parseFloat(fuelConsumption.replace(',', '.'));
        }
        if (capacity.trim()) {
            const lugares = parseInt(capacity, 10);
            if (!isNaN(lugares)) payload.lugares = lugares;
        }
        try {
            if (vehicleId) {
                await api.put(`/api/vehicles/${vehicleId}`, payload);
            } else {
                await api.post('/api/vehicles', payload);
            }
            Alert.alert('Sucesso', 'Veículo salvo!', [{ text: 'OK', onPress: () => navigate('DriverSettings') }]);
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível salvar.');
        } finally {
            setLoading(false);
        }
    }

    const header = <DriverHeader title="Meu veículo" showBackButton onBackPress={() => navigate('DriverSettings')} />;

    if (fetching) {
        return (
            <SafeAreaView className="flex-1 bg-background">
                {header}
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#1A237E" />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-background">
            {header}

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    <View style={isDesktop ? { maxWidth: 720 } : undefined}>
                        <Text className="text-surface-muted text-base mb-5">
                            O consumo do carro entra no cálculo de combustível das suas corridas.
                        </Text>

                        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                            <Text className="text-ink font-bold text-lg mb-4">Dados do carro</Text>
                            <CustomInput label="Modelo" iconName="car-sport-outline" placeholder="Ex.: Onix, HB20" value={carModel} onChangeText={setCarModel} />
                            <CustomInput label="Placa" iconName="barcode-outline" placeholder="ABC1D23" autoCapitalize="characters" value={licensePlate} onChangeText={setLicensePlate} />
                            <View className="flex-row" style={{ gap: 12 }}>
                                <View className="flex-1">
                                    <CustomInput label="Lugares" iconName="people-outline" placeholder="4" keyboardType="numeric" value={capacity} onChangeText={setCapacity} />
                                </View>
                                <View className="flex-1">
                                    <CustomInput label="Consumo (km/L)" iconName="speedometer-outline" placeholder="12,5" keyboardType="numeric" value={fuelConsumption} onChangeText={setFuelConsumption} />
                                </View>
                            </View>
                        </View>

                        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                            <Text className="text-ink font-bold text-lg mb-4">O que você aceita levar</Text>
                            <CustomCheckbox label="Pets" iconName="paw-outline" isChecked={acceptsPets} onToggle={() => setAcceptsPets(!acceptsPets)} />
                            <CustomCheckbox label="Cadeirinha de criança" iconName="body-outline" isChecked={acceptsChildSeat} onToggle={() => setAcceptsChildSeat(!acceptsChildSeat)} />
                            <CustomCheckbox label="Pequenos volumes" iconName="cube-outline" isChecked={acceptsVolume} onToggle={() => setAcceptsVolume(!acceptsVolume)} />
                        </View>

                        <PrimaryButton title="Salvar veículo" onPress={handleSave} loading={loading} />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
