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

export default function EditProfilePage({ navigate }: Props) {
    const { user } = useAuth();
    const { isDesktop } = useResponsive();
    const [name, setName] = useState(user?.nome ?? '');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSave() {
        if (!name.trim()) { Alert.alert('Atenção', 'O nome não pode ficar vazio.'); return; }
        setLoading(true);
        try {
            await api.put(`/api/users/${user?._id}`, {
                nome: name.trim(),
                ...(phone.trim() && { telefone: phone.trim() }),
            });
            Alert.alert('Sucesso', 'Dados atualizados!', [{ text: 'OK', onPress: () => navigate('DriverSettings') }]);
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível salvar.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Meus dados" showBackButton onBackPress={() => navigate('DriverSettings')} />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} keyboardShouldPersistTaps="handled">
                <View className="bg-background-paper rounded-2xl border border-surface-border p-5" style={isDesktop ? { maxWidth: 620 } : undefined}>
                    <Text className="text-surface-muted text-base mb-5">Seus dados de contato aparecem para os passageiros.</Text>

                    <CustomInput label="Nome completo" iconName="person-outline" value={name} onChangeText={setName} placeholder="Seu nome" />
                    <CustomInput
                        label="Email"
                        hint="O email é usado para entrar e não pode ser alterado aqui."
                        iconName="mail-outline"
                        value={user?.email ?? ''}
                        editable={false}
                        placeholder="Seu email"
                    />
                    <CustomInput
                        label="Telefone (WhatsApp)"
                        hint="Deixe em branco para manter o atual."
                        iconName="call-outline"
                        value={phone}
                        onChangeText={setPhone}
                        placeholder="(19) 99999-9999"
                        keyboardType="phone-pad"
                    />

                    <PrimaryButton title="Salvar alterações" onPress={handleSave} loading={loading} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
