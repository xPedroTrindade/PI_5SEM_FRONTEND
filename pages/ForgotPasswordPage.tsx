import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { Alert } from '../utils/alert';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { AuthHero } from '../components/AuthHero';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: any) => void;
}

export default function ForgotPasswordPage({ navigate }: Props) {
    const { isDesktop } = useResponsive();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleEnviar() {
        if (!email) {
            Alert.alert('Atenção', 'Informe seu email.');
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
            Alert.alert('Email enviado', 'Verifique sua caixa de entrada para redefinir a senha.', [
                { text: 'OK', onPress: () => navigate('Login') },
            ]);
        } catch (err: any) {
            const msg = err.response?.data?.error ?? 'Não foi possível enviar o email.';
            Alert.alert('Erro', msg);
        } finally {
            setLoading(false);
        }
    }

    const form = (
        <>
            <Text className="text-ink font-bold" style={{ fontSize: isDesktop ? 30 : 22 }}>Recuperar senha</Text>
            <Text className="text-surface-muted text-base mt-1 mb-6">
                Informe o email da sua conta. Vamos enviar um link para você criar uma senha nova.
            </Text>

            <CustomInput
                label="Email"
                iconName="mail-outline"
                placeholder="nome@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
                onSubmitEditing={handleEnviar}
            />

            <PrimaryButton title="Enviar link" onPress={handleEnviar} loading={loading} />
        </>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
                {!isDesktop && <AuthHero title="Vamos recuperar seu acesso." onBack={() => navigate('Login')} />}

                <View className={isDesktop ? 'flex-1 justify-center px-12' : 'px-5'} style={isDesktop ? undefined : { marginTop: -36 }}>
                    {isDesktop ? form : (
                        <View className="bg-background-paper rounded-2xl border border-surface-border p-6">{form}</View>
                    )}

                    <TouchableOpacity
                        className="flex-row items-center justify-center mt-6 mb-8"
                        style={{ minHeight: 44 }}
                        onPress={() => navigate('Login')}
                        accessibilityRole="link"
                    >
                        <Ionicons name="arrow-back" size={16} color="#1A237E" />
                        <Text className="text-primary font-bold ml-2">Voltar para o login</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
