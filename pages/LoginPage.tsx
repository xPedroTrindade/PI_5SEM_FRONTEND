import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { Alert } from '../utils/alert';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { AuthHero } from '../components/AuthHero';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive } from '../hooks/useResponsive';

interface Props {
    navigate: (screen: any) => void;
}

export default function LoginPage({ navigate }: Props) {
    const { signIn } = useAuth();
    const { isDesktop } = useResponsive();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleLogin() {
        if (!email || !senha) {
            Alert.alert('Atenção', 'Preencha email e senha.');
            return;
        }

        setLoading(true);
        try {
            await signIn(email.trim().toLowerCase(), senha);
            // AuthContext atualiza user → App.tsx redireciona automaticamente
        } catch (err: any) {
            const msg = err.response?.data?.error ?? 'Não foi possível conectar ao servidor.';
            Alert.alert('Erro ao entrar', msg);
        } finally {
            setLoading(false);
        }
    }

    const form = (
        <>
            <Text className="text-ink font-bold" style={{ fontSize: isDesktop ? 30 : 22 }}>Entrar</Text>
            <Text className="text-surface-muted text-base mt-1 mb-6">Use o email e a senha da sua conta.</Text>

            <CustomInput
                label="Email"
                iconName="mail-outline"
                placeholder="nome@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
            />

            <CustomInput
                label="Senha"
                iconName="lock-closed-outline"
                placeholder="Sua senha"
                secureTextEntry={!showPassword}
                autoComplete="password"
                value={senha}
                onChangeText={setSenha}
                onSubmitEditing={handleLogin}
                rightAccessory={
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={showPassword ? 'Esconder senha' : 'Mostrar senha'}
                        onPress={() => setShowPassword((v) => !v)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#646A8A" />
                    </TouchableOpacity>
                }
            />

            <TouchableOpacity className="self-end mb-4 -mt-1" onPress={() => navigate('Forgot')} accessibilityRole="link">
                <Text className="text-primary font-semibold">Esqueci minha senha</Text>
            </TouchableOpacity>

            <PrimaryButton title="Entrar" onPress={handleLogin} loading={loading} />
        </>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                {!isDesktop && <AuthHero title="Sua agenda e seus pedidos, prontos para o dia." />}

                <View className={isDesktop ? 'flex-1 justify-center px-12' : 'px-5'} style={isDesktop ? undefined : { marginTop: -36 }}>
                    {isDesktop ? form : (
                        <View className="bg-background-paper rounded-2xl border border-surface-border p-6">{form}</View>
                    )}

                    <TouchableOpacity className="items-center mt-6" onPress={() => navigate('Register')} accessibilityRole="link">
                        <Text className="text-ink-soft text-base">
                            Ainda não tem conta? <Text className="text-primary font-bold">Criar conta</Text>
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        className="flex-row items-center justify-center mt-4 mb-8"
                        style={{ minHeight: 44 }}
                        onPress={() => navigate('About')}
                        accessibilityRole="link"
                    >
                        <Ionicons name="information-circle-outline" size={18} color="#646A8A" />
                        <Text className="text-surface-muted font-semibold ml-1.5">Sobre o DriverPro</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
