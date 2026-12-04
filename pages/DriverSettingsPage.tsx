import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { SettingsMenuItem } from '../components/SettingsMenuItem';
import { Avatar } from '../components/Avatar';
import { DriverHeader } from '../components/DriverHeader';
import { DriverBottomNav } from '../components/DriverBottomNav';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string) => void;
}

export default function DriverSettingsPage({ navigate }: Props) {
    const { user, driver, signOut, updateUser, refreshDriver } = useAuth();
    const { isDesktop } = useResponsive();
    const [uploadingAvatar, setUploadingAvatar] = useState(false);

    // Perfil sempre com os valores salvos no servidor (preço/km, combustível).
    useEffect(() => { refreshDriver(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    async function handleAvatarUpload() {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permissão necessária', 'Permita o acesso à galeria para alterar sua foto.');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: 'images',
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });
        if (result.canceled || !result.assets[0]) return;
        const asset = result.assets[0];
        const formData = new FormData();
        formData.append('avatar', { uri: asset.uri, name: 'avatar.jpg', type: asset.mimeType ?? 'image/jpeg' } as any);
        setUploadingAvatar(true);
        try {
            const { data } = await api.post(`/api/users/${user?._id}/avatar`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            await updateUser({ avatarUrl: data.avatarUrl });
        } catch {
            Alert.alert('Erro', 'Não foi possível atualizar a foto.');
        } finally {
            setUploadingAvatar(false);
        }
    }

    async function handleSignOut() {
        await signOut();
        navigate('Login');
    }

    const brl = (v: unknown) => Number(v).toFixed(2).replace('.', ',');
    const priceLabel = Number(driver?.precoKm) > 0
        ? `R$ ${brl(driver?.precoKm)}/km${Number(driver?.combustivelPreco) > 0 ? ` · combustível R$ ${brl(driver?.combustivelPreco)}/l` : ''}`
        : 'Defina seu valor por km e o combustível';

    const avatarUri = user?.avatarUrl ? `${api.defaults.baseURL}${user.avatarUrl}` : undefined;

    const profileCard = (
        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-6 flex-row items-center">
            <View>
                <Avatar size="xl" imageUrl={avatarUri} />
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Trocar foto"
                    className="absolute bg-accent rounded-full items-center justify-center border-2 border-background-paper"
                    style={{ width: 36, height: 36, right: -2, bottom: -2 }}
                    onPress={handleAvatarUpload}
                    disabled={uploadingAvatar}
                >
                    {uploadingAvatar
                        ? <ActivityIndicator size="small" color="#1A237E" />
                        : <Ionicons name="camera" size={16} color="#1A237E" />}
                </TouchableOpacity>
            </View>
            <View className="ml-5 flex-1">
                <Text className="text-ink font-bold text-xl" numberOfLines={1}>{user?.nome ?? ''}</Text>
                <Text className="text-surface-muted text-sm mt-0.5" numberOfLines={1}>{user?.email ?? ''}</Text>
                <View className="flex-row items-center bg-primary-tint rounded-full px-3 py-1 mt-2 self-start">
                    <Ionicons name="car-sport" size={14} color="#1A237E" />
                    <Text className="text-primary text-xs font-bold ml-1.5">Motorista</Text>
                </View>
            </View>
        </View>
    );

    const accountGroup = (
        <>
            <Text className="text-ink font-bold text-lg mb-3">Conta e veículo</Text>
            <SettingsMenuItem iconName="person-outline" title="Meus dados" subtitle="Nome e telefone" onPress={() => navigate('EditProfile')} />
            <SettingsMenuItem iconName="car-sport-outline" title="Meu veículo" subtitle="Modelo, placa e consumo" onPress={() => navigate('CarRegistration')} />
            <SettingsMenuItem iconName="cash-outline" title="Preço e custos" subtitle={priceLabel} onPress={() => navigate('EditPrice')} />
            <SettingsMenuItem iconName="people-outline" title="Meus passageiros" subtitle="Cadastre e consulte seus passageiros" onPress={() => navigate('DriverPassengers')} />
        </>
    );

    const preferencesGroup = (
        <>
            <Text className="text-ink font-bold text-lg mb-3 mt-3">Agenda e app</Text>
            <SettingsMenuItem iconName="calendar-outline" title="Períodos indisponíveis" subtitle="Bloqueie datas de folga" onPress={() => navigate('UnavailablePeriods')} />
            <SettingsMenuItem iconName="notifications-outline" title="Notificações" subtitle="Pedidos, orçamentos e corridas" onPress={() => navigate('Notifications')} />
            <SettingsMenuItem iconName="information-circle-outline" title="Sobre o DriverPro" subtitle="Versão 1.0.0" onPress={() => navigate('About')} />
            <View className="mt-3">
                <SettingsMenuItem iconName="log-out-outline" title="Sair da conta" isDestructive onPress={handleSignOut} />
            </View>
        </>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Perfil" showBackButton={!isDesktop} onBackPress={() => navigate('DriverDashboard')} />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false}>
                {profileCard}
                {isDesktop ? (
                    <View className="flex-row" style={{ gap: 24 }}>
                        <View style={{ flex: 1 }}>{accountGroup}</View>
                        <View style={{ flex: 1 }}>{preferencesGroup}</View>
                    </View>
                ) : (
                    <>
                        {accountGroup}
                        {preferencesGroup}
                    </>
                )}
            </ScrollView>

            <DriverBottomNav currentScreen="DriverSettings" navigate={navigate} />
        </SafeAreaView>
    );
}
