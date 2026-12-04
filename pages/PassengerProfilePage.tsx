import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Avatar } from '../components/Avatar';
import { SettingsMenuItem } from '../components/SettingsMenuItem';
import { PassengerBottomNav } from '../components/PassengerBottomNav';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';
import { DriverHeader } from '../components/DriverHeader';
import { useResponsive, contentPadding } from '../hooks/useResponsive';

interface Props {
    navigate: (screen: string) => void;
}

export default function PassengerProfilePage({ navigate }: Props) {
    const { isDesktop } = useResponsive();
    const { user, signOut, updateUser } = useAuth();
    const [uploadingAvatar, setUploadingAvatar] = useState(false);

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

    const handleLogout = () => {
        Alert.alert(
            "Sair da Conta",
            "Tem certeza que deseja desconectar do aplicativo?",
            [
                { text: "Cancelar", style: "cancel" },
                { text: "Sair", style: "destructive", onPress: async () => { await signOut(); navigate('Login'); } }
            ]
        );
    };

    const handleFeatureInDev = (feature: string) => {
        Alert.alert(
            "Funcionalidade em Desenvolvimento",
            `A área de "${feature}" estará disponível na próxima versão do aplicativo!`
        );
    };

    const avatarUri = user?.avatarUrl ? `${api.defaults.baseURL}${user.avatarUrl}` : undefined;

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Perfil" showBackButton={!isDesktop} onBackPress={() => navigate('PassengerDashboard')} />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false}>
                <View style={isDesktop ? { maxWidth: 720 } : undefined}>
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
                                activeOpacity={0.8}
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
                                <Ionicons name="person" size={13} color="#1A237E" />
                                <Text className="text-primary text-xs font-bold ml-1.5">Passageiro</Text>
                            </View>
                        </View>
                    </View>

                    <Text className="text-ink font-bold text-lg mb-3">Conta</Text>
                    <SettingsMenuItem iconName="person-outline" title="Meus dados" subtitle="Nome e telefone" onPress={() => handleFeatureInDev('Editar meus dados')} />
                    <SettingsMenuItem iconName="notifications-outline" title="Notificações" subtitle="Orçamentos e corridas" onPress={() => navigate('Notifications')} />
                    <SettingsMenuItem iconName="information-circle-outline" title="Sobre o DriverPro" subtitle="Versão 1.0.0" onPress={() => navigate('About')} />

                    <View className="mt-3">
                        <SettingsMenuItem iconName="log-out-outline" title="Sair da conta" isDestructive onPress={handleLogout} />
                    </View>
                </View>
            </ScrollView>

            <PassengerBottomNav currentScreen="PassengerProfile" navigate={navigate} />
        </SafeAreaView>
    );
}
