import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Modal, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomInput } from './CustomInput';
import { PrimaryButton } from './PrimaryButton';
import { RouteLine } from './RouteLine';
import { useResponsive } from '../hooks/useResponsive';
import api from '../config/api';

// Último preço do combustível digitado neste aparelho (reserva quando o perfil não tem).
const FUEL_KEY = 'driverpro:combustivelPreco';

// "1.234,56" e "50,5" (formato BR) ou "50.5": com vírgula, o ponto é milhar; sem vírgula, é decimal.
const parse = (v: string) => {
    const s = String(v).trim();
    const n = parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
    return isNaN(n) ? 0 : n;
};
const brl = (n: number) => `R$ ${n.toFixed(2).replace('.', ',')}`;
const num = (n: number, d = 2) => n.toFixed(d).replace('.', ',');

export interface QuotePayload {
    valor: number;
    consumoMedio?: number;
    combustivelPreco: number;
    pedagio: number;
    precoKm: number;
}

interface Props {
    ride: any | null;
    defaultPricePerKm?: number;          // perfil: preço por km
    defaultFuelPrice?: number | null;    // perfil: R$/litro
    vehicleConsumption?: number | null;  // veículo: km/l
    submitting: boolean;
    onClose: () => void;
    onSubmit: (payload: QuotePayload) => void;
    onOpenSettings?: () => void;         // atalho para Perfil > Preço e custos
}

type Estimativa = { status: 'carregando' | 'ok' | 'sem_valor' | 'erro'; duracaoMin?: number };

// Calculadora do orçamento. Abre com os padrões do perfil (preço/km, combustível, consumo do
// veículo) e o pedágio da rota; o motorista só ajusta se quiser. O servidor recalcula o lucro.
export function QuoteCalculatorModal({ ride, defaultPricePerKm, defaultFuelPrice, vehicleConsumption, submitting, onClose, onSubmit, onOpenSettings }: Props) {
    const { isPhone } = useResponsive();
    const [consumo, setConsumo] = useState('');
    const [combustivel, setCombustivel] = useState('');
    const [precoKm, setPrecoKm] = useState('');
    const [pedagio, setPedagio] = useState('');
    const [valor, setValor] = useState('');
    const [valorEditado, setValorEditado] = useState(false);
    const [ajustando, setAjustando] = useState(false);
    const [estimativa, setEstimativa] = useState<Estimativa>({ status: 'carregando' });

    const perfilCompleto = !!(defaultPricePerKm && defaultPricePerKm > 0 && defaultFuelPrice && vehicleConsumption);

    // Pedágio e tempo pela rota do Google (também no botão "Recalcular").
    const calcularPedagio = useCallback(() => {
        if (!ride) return () => {};
        let ativo = true;
        setEstimativa({ status: 'carregando' });
        api.get(`/api/rides/${ride._id}/estimate`, { timeout: 25000 })
            .then(({ data }) => {
                if (!ativo) return;
                if (data?.pedagio != null) {
                    setPedagio(num(Number(data.pedagio)));
                    setEstimativa({ status: 'ok', duracaoMin: data.duracaoMin });
                } else {
                    setEstimativa({ status: 'sem_valor', duracaoMin: data?.duracaoMin });
                }
            })
            .catch(() => { if (ativo) setEstimativa({ status: 'erro' }); });
        return () => { ativo = false; };
    }, [ride?._id]); // eslint-disable-line react-hooks/exhaustive-deps

    // Ao abrir: padrões do perfil; se faltar algo, abre já no modo de ajuste.
    useEffect(() => {
        if (!ride) return;
        setConsumo(vehicleConsumption ? num(vehicleConsumption, 1) : '');
        setPrecoKm(defaultPricePerKm && defaultPricePerKm > 0 ? num(defaultPricePerKm) : '');
        if (defaultFuelPrice) setCombustivel(num(defaultFuelPrice));
        else {
            setCombustivel('5,80');
            AsyncStorage.getItem(FUEL_KEY).then((v) => { if (v) setCombustivel(v); }).catch(() => {});
        }
        setPedagio('');
        setValor('');
        setValorEditado(false);
        setAjustando(!perfilCompleto);
        return calcularPedagio();
    }, [ride?._id]); // eslint-disable-line react-hooks/exhaustive-deps

    const km = Number(ride?.distanciaKm ?? 0);
    const c = useMemo(() => {
        const cons = parse(consumo);
        const fuel = parse(combustivel);
        const pk = parse(precoKm);
        const toll = parse(pedagio);
        const sugestao = pk > 0 ? Math.round((pk * km + toll) * 100) / 100 : null;
        const custoCombustivel = cons > 0 && fuel > 0 ? (km / cons) * fuel : 0;
        const custoTotal = custoCombustivel + toll;
        const v = parse(valor);
        const lucro = v - custoTotal;
        return { cons, fuel, pk, toll, sugestao, custoCombustivel, custoTotal, v, lucro, margem: v > 0 ? (lucro / v) * 100 : 0 };
    }, [consumo, combustivel, precoKm, pedagio, valor, km]);

    // Enquanto o motorista não digitar o valor, ele acompanha a sugestão.
    useEffect(() => {
        if (!valorEditado) setValor(c.sugestao != null ? num(c.sugestao) : '');
    }, [c.sugestao, valorEditado]);

    function enviar() {
        if (!defaultFuelPrice) AsyncStorage.setItem(FUEL_KEY, combustivel).catch(() => {});
        onSubmit({ valor: c.v, consumoMedio: c.cons > 0 ? c.cons : undefined, combustivelPreco: c.fuel, pedagio: c.toll, precoKm: c.pk });
    }

    const pedagioHint = estimativa.status === 'carregando' ? 'Calculando o pedágio da rota…'
        : estimativa.status === 'ok' ? (c.toll > 0 ? 'Calculado pela rota do Google. Você pode ajustar.' : 'Rota sem pedágio, segundo o Google.')
        : estimativa.status === 'sem_valor' ? 'A rota tem pedágio, mas o Google não informou o valor. Digite se souber.'
        : 'Não foi possível calcular agora. Toque em ↻ para tentar de novo ou digite o valor.';

    const recalcular = (
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Recalcular pedágio" onPress={() => { calcularPedagio(); }}
            disabled={estimativa.status === 'carregando'} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className="flex-row items-center">
            {estimativa.status === 'carregando'
                ? <ActivityIndicator size="small" color="#1A237E" />
                : <><Ionicons name="refresh" size={18} color="#1A237E" /><Text className="text-primary font-semibold text-sm ml-1">Recalcular</Text></>}
        </TouchableOpacity>
    );

    const lucroPositivo = c.lucro >= 0;
    const third = isPhone ? undefined : { width: '32%' as const };
    const resumoPadroes = [
        c.cons > 0 ? `${num(c.cons, 1)} km/l` : 'consumo ?',
        c.fuel > 0 ? `${brl(c.fuel)}/l` : 'combustível ?',
        c.pk > 0 ? `${brl(c.pk)}/km` : 'preço/km ?',
    ].join('  ·  ');

    return (
        <Modal visible={!!ride} transparent animationType="fade" onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: 'rgba(14,20,82,0.45)', justifyContent: 'center', alignItems: 'center', padding: isPhone ? 12 : 20 }}>
                <View className="bg-background-paper rounded-2xl w-full" style={{ maxWidth: 600, maxHeight: '94%' }}>
                    <ScrollView contentContainerStyle={{ padding: isPhone ? 18 : 24 }} keyboardShouldPersistTaps="handled">
                        <View className="flex-row items-start justify-between mb-4">
                            <View className="flex-1">
                                <Text className="text-ink font-bold text-xl">Enviar orçamento</Text>
                                <Text className="text-surface-muted text-sm mt-0.5">{ride?.passageiroNome}</Text>
                            </View>
                            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Fechar" onPress={onClose} style={{ padding: 4 }}>
                                <Ionicons name="close" size={22} color="#646A8A" />
                            </TouchableOpacity>
                        </View>

                        {ride && (
                            <View className="bg-surface-subtle rounded-xl p-4 mb-4">
                                <RouteLine origin={ride.origem} destination={ride.destino} compact />
                                <View className="flex-row mt-3" style={{ gap: 16 }}>
                                    <Text className="text-ink-soft text-sm"><Text className="font-bold">{num(km, 1)} km</Text> de ida</Text>
                                    {estimativa.duracaoMin ? <Text className="text-ink-soft text-sm">~{estimativa.duracaoMin} min</Text> : null}
                                </View>
                            </View>
                        )}

                        {/* Pedágio: depende da rota, por isso fica sempre à vista */}
                        <CustomInput label="Pedágio da rota (R$)" iconName="card-outline" placeholder="0,00" keyboardType="numeric"
                            value={pedagio} onChangeText={setPedagio} hint={pedagioHint} rightAccessory={recalcular} />

                        {/* Padrões do perfil: resumo compacto, com ajuste opcional só para esta corrida */}
                        <View className="border border-surface-border rounded-xl px-4 py-3 mb-4">
                            <View className="flex-row items-center justify-between">
                                <View className="flex-1 pr-3">
                                    <Text className="text-ink font-semibold text-sm">{perfilCompleto ? 'Usando seus padrões do perfil' : 'Seus custos'}</Text>
                                    <Text className="text-surface-muted text-sm mt-0.5">{resumoPadroes}</Text>
                                </View>
                                <TouchableOpacity accessibilityRole="button" onPress={() => setAjustando((a) => !a)} className="flex-row items-center">
                                    <Text className="text-primary font-semibold text-sm mr-1">{ajustando ? 'Fechar' : 'Ajustar'}</Text>
                                    <Ionicons name={ajustando ? 'chevron-up' : 'chevron-down'} size={16} color="#1A237E" />
                                </TouchableOpacity>
                            </View>

                            {ajustando && (
                                <View className="mt-3">
                                    <View style={{ flexDirection: isPhone ? 'column' : 'row', justifyContent: 'space-between' }}>
                                        <View style={third}>
                                            <CustomInput label="Consumo (km/l)" iconName="speedometer-outline" placeholder="12" keyboardType="numeric" value={consumo} onChangeText={setConsumo} />
                                        </View>
                                        <View style={third}>
                                            <CustomInput label="Combustível (R$/l)" iconName="water-outline" placeholder="5,80" keyboardType="numeric" value={combustivel} onChangeText={setCombustivel} />
                                        </View>
                                        <View style={third}>
                                            <CustomInput label="Preço por km (R$)" iconName="pricetag-outline" placeholder="2,50" keyboardType="numeric" value={precoKm} onChangeText={setPrecoKm} />
                                        </View>
                                    </View>
                                    <Text className="text-surface-muted text-xs">
                                        Os ajustes valem só para este orçamento.{!perfilCompleto ? ' Para não digitar sempre, salve seus padrões no perfil.' : ''}
                                    </Text>
                                    {!perfilCompleto && onOpenSettings && (
                                        <TouchableOpacity accessibilityRole="button" onPress={onOpenSettings} className="mt-2 self-start">
                                            <Text className="text-primary font-semibold text-sm">Abrir Perfil › Preço e custos</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            )}
                        </View>

                        <View className="bg-primary-tint rounded-xl p-4 mb-4">
                            <View className="flex-row items-center justify-between">
                                <View className="flex-1 pr-3">
                                    <Text className="text-ink-soft text-sm font-semibold">Valor sugerido</Text>
                                    <Text className="text-surface-muted text-xs mt-0.5">
                                        {c.sugestao != null
                                            ? `${brl(c.pk)}/km × ${num(km, 1)} km${c.toll > 0 ? ` + ${brl(c.toll)} de pedágio` : ''}`
                                            : 'Informe seu preço por km para ver a sugestão.'}
                                    </Text>
                                </View>
                                <Text className="text-primary font-bold text-xl">{c.sugestao != null ? brl(c.sugestao) : '—'}</Text>
                            </View>
                            {valorEditado && c.sugestao != null && (
                                <TouchableOpacity accessibilityRole="button" onPress={() => setValorEditado(false)} className="mt-2 self-start">
                                    <Text className="text-primary font-semibold text-sm">Usar a sugestão</Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        <CustomInput label="Valor da corrida (R$)" iconName="cash-outline" placeholder="0,00" keyboardType="numeric"
                            value={valor} onChangeText={(t) => { setValor(t); setValorEditado(true); }}
                            hint="É o que o passageiro vai receber para aceitar." />

                        {/* Resumo do lucro */}
                        <View className="border border-surface-border rounded-xl p-4 mb-4">
                            <Linha rotulo="Combustível" detalhe={c.cons > 0 && c.fuel > 0 ? `${num(km, 1)} km ÷ ${num(c.cons, 1)} km/l × ${brl(c.fuel)}` : 'informe consumo e preço do combustível'} valor={`− ${brl(c.custoCombustivel)}`} />
                            <Linha rotulo="Pedágio" valor={`− ${brl(c.toll)}`} />
                            <View className="border-t border-surface-border my-2" />
                            <Linha rotulo="Custo total" valor={`− ${brl(c.custoTotal)}`} forte />
                            <Linha rotulo="Valor cobrado" valor={brl(c.v)} forte />
                            <View className={`rounded-lg px-3 py-2.5 mt-2 flex-row items-center justify-between ${lucroPositivo ? 'bg-green-50' : 'bg-red-50'}`}>
                                <View className="flex-row items-center">
                                    <Ionicons name={lucroPositivo ? 'trending-up' : 'trending-down'} size={18} color={lucroPositivo ? '#16A34A' : '#DC2626'} />
                                    <Text className={`font-bold ml-2 ${lucroPositivo ? 'text-green-700' : 'text-status-danger'}`}>Lucro estimado</Text>
                                </View>
                                <Text className={`font-bold text-lg ${lucroPositivo ? 'text-green-700' : 'text-status-danger'}`}>
                                    {brl(c.lucro)}{c.v > 0 ? `  (${Math.round(c.margem)}%)` : ''}
                                </Text>
                            </View>
                        </View>

                        <PrimaryButton title="Enviar orçamento" icon="send" onPress={enviar} loading={submitting} disabled={c.v <= 0} />
                        <PrimaryButton title="Cancelar" variant="ghost" onPress={onClose} />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

function Linha({ rotulo, detalhe, valor, forte }: { rotulo: string; detalhe?: string; valor: string; forte?: boolean }) {
    return (
        <View className="flex-row items-center justify-between py-1">
            <View className="flex-1 pr-3">
                <Text className={`text-ink ${forte ? 'font-bold' : ''} text-sm`}>{rotulo}</Text>
                {detalhe ? <Text className="text-surface-muted text-xs">{detalhe}</Text> : null}
            </View>
            <Text className={`text-ink text-sm ${forte ? 'font-bold' : ''}`}>{valor}</Text>
        </View>
    );
}
