import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Alert } from '../utils/alert';
import { CustomInput } from './CustomInput';
import { PrimaryButton } from './PrimaryButton';
import api from '../config/api';

export interface NewPassenger {
    _id: string;
    nome: string;
    email: string;
    telefone: string;
}

interface Props {
    visible: boolean;
    driverId?: string;
    onClose: () => void;
    onCreated: (passenger: NewPassenger) => void;
}

export function RegisterPassengerModal({ visible, driverId, onClose, onCreated }: Props) {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [telefone, setTelefone] = useState('');
    const [senha, setSenha] = useState('');
    const [loading, setLoading] = useState(false);

    function reset() {
        setNome(''); setEmail(''); setTelefone(''); setSenha('');
    }

    async function handleSave() {
        if (!nome.trim() || !email.trim() || !telefone.trim() || !senha.trim()) {
            Alert.alert('Atenção', 'Preencha todos os campos.');
            return;
        }
        if (senha.length < 6) {
            Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
            return;
        }
        if (!driverId) return;
        setLoading(true);
        try {
            const { data } = await api.post(`/api/drivers/${driverId}/passengers`, {
                nome: nome.trim(),
                email: email.trim().toLowerCase(),
                telefone: telefone.trim(),
                senha,
            });
            reset();
            onCreated(data);
            Alert.alert('Passageiro cadastrado', `${data.nome} já pode entrar no app com este email e senha.`);
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível cadastrar.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: 'rgba(14,20,82,0.45)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
                <View className="bg-background-paper rounded-2xl w-full" style={{ maxWidth: 460, maxHeight: '92%' }}>
                    <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
                        <View className="flex-row items-start justify-between mb-1">
                            <Text className="text-ink font-bold text-xl">Cadastrar passageiro</Text>
                            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Fechar" onPress={onClose} style={{ padding: 4 }}>
                                <Ionicons name="close" size={22} color="#646A8A" />
                            </TouchableOpacity>
                        </View>
                        <Text className="text-surface-muted text-sm mb-5">
                            Cria uma conta real: o passageiro poderá entrar no app com este email e senha.
                        </Text>

                        <CustomInput label="Nome completo" iconName="person-outline" placeholder="Ex.: Maria Souza" value={nome} onChangeText={setNome} />
                        <CustomInput label="Email" iconName="mail-outline" placeholder="nome@email.com" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
                        <CustomInput label="Telefone" iconName="call-outline" placeholder="(19) 99999-9999" keyboardType="phone-pad" value={telefone} onChangeText={setTelefone} />
                        <CustomInput label="Senha" iconName="lock-closed-outline" placeholder="Mínimo de 6 caracteres" secureTextEntry value={senha} onChangeText={setSenha} />

                        <PrimaryButton title="Cadastrar passageiro" onPress={handleSave} loading={loading} />
                        <PrimaryButton title="Cancelar" variant="ghost" onPress={onClose} />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}
