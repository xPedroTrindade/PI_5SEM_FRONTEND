import React, { useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { Alert } from '../utils/alert';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { AuthHero } from '../components/AuthHero';
import { Ionicons } from '@expo/vector-icons';
import { SegmentedControl } from '../components/SegmentedControl';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive } from '../hooks/useResponsive';

interface Props {
    navigate: (screen: any) => void;
}

export default function RegisterPage({ navigate }: Props) {
    const { signUp } = useAuth();
    const { isDesktop } = useResponsive();
    const [profileType, setProfileType] = useState<'driver' | 'passenger'>('passenger');
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [telefone, setTelefone] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    function handleTipoChange(val: string) {
        setProfileType(val === 'Motorista' ? 'driver' : 'passenger');
    }

    async function handleCadastrar() {
        if (!nome || !email || !senha || !telefone) {
            Alert.alert('Atenção', 'Preencha todos os campos obrigatórios.');
            return;
        }
        setLoading(true);
        try {
            const payload = {
                nome: nome.trim(),
                email: email.trim().toLowerCase(),
                senha,
                telefone: telefone.trim(),
                tipo: (profileType === 'driver' ? 'motorista' : 'passageiro') as 'motorista' | 'passageiro',
            };
            // (Os console.log do payload foram removidos: imprimiam a senha no console.)
            await signUp(payload);
        } catch (err: any) {
            const msg = err.response?.data?.error ?? `Erro: ${err?.message ?? 'sem conexão'}`;
            Alert.alert('Erro no cadastro', msg);
        } finally {
            setLoading(false);
        }
    }

    const form = (
        <>
            <Text className="text-ink font-bold" style={{ fontSize: isDesktop ? 30 : 22 }}>Criar conta</Text>
            <Text className="text-surface-muted text-base mt-1 mb-6">Leva menos de um minuto.</Text>

            <Text className="text-ink-soft text-sm font-semibold mb-1.5">Você é</Text>
            <SegmentedControl
                options={['Motorista', 'Passageiro']}
                selectedValue={profileType === 'driver' ? 'Motorista' : 'Passageiro'}
                onValueChange={handleTipoChange}
            />
            {/* Motoristas definem o preço por km depois, nas Configurações */}
            {profileType === 'driver' ? (
                <View className="flex-row items-center mt-2 mb-5">
                    <Ionicons name="information-circle-outline" size={16} color="#646A8A" />
                    <Text className="text-surface-muted text-sm ml-1.5 flex-1">Você define seu preço por km depois, no Perfil.</Text>
                </View>
            ) : <View className="mb-5" />}

            <CustomInput label="Nome completo" iconName="person-outline" placeholder="Ex.: Maria Souza" autoComplete="name" value={nome} onChangeText={setNome} />
            <CustomInput label="Email" iconName="mail-outline" placeholder="nome@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={email} onChangeText={setEmail} />
            <CustomInput
                label="Senha"
                iconName="lock-closed-outline"
                placeholder="Mínimo de 6 caracteres"
                secureTextEntry={!showPassword}
                autoComplete="new-password"
                value={senha}
                onChangeText={setSenha}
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
            <CustomInput label="Telefone (WhatsApp)" iconName="call-outline" placeholder="(19) 99999-9999" keyboardType="phone-pad" autoComplete="tel" value={telefone} onChangeText={setTelefone} />

            <PrimaryButton title="Criar conta" onPress={handleCadastrar} loading={loading} />
        </>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                {!isDesktop && <AuthHero title="Comece a organizar suas corridas." onBack={() => navigate('Login')} />}

                <View className={isDesktop ? 'flex-1 justify-center px-12 py-10' : 'px-5'} style={isDesktop ? undefined : { marginTop: -36 }}>
                    {isDesktop ? form : (
                        <View className="bg-background-paper rounded-2xl border border-surface-border p-6">{form}</View>
                    )}

                    <TouchableOpacity className="items-center mt-6 mb-8" style={{ minHeight: 44 }} onPress={() => navigate('Login')} accessibilityRole="link">
                        <Text className="text-ink-soft text-base">
                            Já tem conta? <Text className="text-primary font-bold">Entrar</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
