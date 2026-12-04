// =============================================================================
// Casco responsivo do app. Envolve TODAS as telas sem mexer na lógica delas.
//   celular  : a tela ocupa tudo (barra inferior própria de cada tela)
//   tablet   : conteúdo centralizado
//   desktop  : menu lateral + conteúdo centralizado; login em tela dividida
// =============================================================================
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useResponsive, CONTENT_MAX_WIDTH } from '../../hooks/useResponsive';
import { Avatar } from '../Avatar';
import api from '../../config/api';

type IconName = keyof typeof Ionicons.glyphMap;

interface NavItem {
    screen: string;
    label: string;
    icon: IconName;
    iconActive: IconName;
    // Telas internas que pertencem a este item (para marcar como ativo).
    children?: string[];
}

const DRIVER_NAV: NavItem[] = [
    { screen: 'DriverDashboard', label: 'Início', icon: 'home-outline', iconActive: 'home' },
    { screen: 'BookingRequests', label: 'Pedidos', icon: 'cash-outline', iconActive: 'cash' },
    { screen: 'DriverAgenda', label: 'Agenda', icon: 'calendar-outline', iconActive: 'calendar', children: ['RideDetails', 'DriverAddRide'] },
    { screen: 'Calculator', label: 'Calculadora', icon: 'calculator-outline', iconActive: 'calculator' },
    // Central de corridas (próximas, aguardando, histórico) com edição.
    { screen: 'DriverRides', label: 'Corridas', icon: 'car-outline', iconActive: 'car', children: ['EditRide', 'DriverHistory'] },
    {
        screen: 'DriverSettings', label: 'Perfil', icon: 'person-circle-outline', iconActive: 'person-circle',
        children: ['EditProfile', 'EditPrice', 'CarRegistration', 'DriverPassengers', 'UnavailablePeriods'],
    },
];

const PASSENGER_NAV: NavItem[] = [
    { screen: 'PassengerDashboard', label: 'Início', icon: 'home-outline', iconActive: 'home' },
    { screen: 'NewBooking', label: 'Agendar corrida', icon: 'add-circle-outline', iconActive: 'add-circle' },
    { screen: 'PassengerAgenda', label: 'Minhas viagens', icon: 'calendar-outline', iconActive: 'calendar', children: ['PassengerRideDetails'] },
    { screen: 'PassengerHistory', label: 'Histórico', icon: 'time-outline', iconActive: 'time' },
    { screen: 'PassengerProfile', label: 'Perfil', icon: 'person-circle-outline', iconActive: 'person-circle' },
];

const AUTH_SCREENS = ['Login', 'Register', 'Forgot', 'About'];

interface Props {
    screen: string;
    navigate: (screen: string, params?: Record<string, any>) => void;
    children: React.ReactNode;
}

export function AppShell({ screen, navigate, children }: Props) {
    const { user } = useAuth();
    const { isDesktop, isTablet } = useResponsive();

    // Telas de acesso (login, cadastro...)
    if (!user || AUTH_SCREENS.includes(screen)) {
        if (isDesktop) {
            return (
                <View className="flex-1 flex-row bg-background">
                    <BrandPanel />
                    <View className="flex-1 items-center">
                        <View style={{ flex: 1, width: '100%', maxWidth: 480 }}>{children}</View>
                    </View>
                </View>
            );
        }
        if (isTablet) {
            return <View style={{ flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center' }}>{children}</View>;
        }
        return <>{children}</>;
    }

    if (isDesktop) {
        return (
            <View className="flex-1 flex-row bg-background">
                <Sidebar screen={screen} navigate={navigate} />
                <View className="flex-1">
                    <View style={{ flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' }}>
                        {children}
                    </View>
                </View>
            </View>
        );
    }

    if (isTablet) {
        return <View style={{ flex: 1, width: '100%', maxWidth: 760, alignSelf: 'center' }}>{children}</View>;
    }

    return <>{children}</>;
}

// Painel da marca à esquerda do login/cadastro no computador.
function BrandPanel() {
    return (
        <View className="bg-primary-deep justify-between" style={{ width: '42%', maxWidth: 620, padding: 56 }}>
            <View className="flex-row items-center">
                <View className="bg-accent rounded-xl items-center justify-center" style={{ width: 44, height: 44 }}>
                    <Ionicons name="car-sport" size={24} color="#1A237E" />
                </View>
                <Text className="text-white text-xl font-bold ml-3">DriverPro</Text>
            </View>

            <View>
                <Text className="text-white font-bold" style={{ fontSize: 40, lineHeight: 48, maxWidth: 460 }}>
                    Sua agenda de corridas, seus preços e seu lucro em um só lugar.
                </Text>
                <View className="mt-10" style={{ gap: 18 }}>
                    <BrandPoint icon="logo-whatsapp" text="Pedidos chegam pelo WhatsApp e viram corridas na sua agenda." />
                    <BrandPoint icon="calculator-outline" text="Orçamento com combustível e pedágio calculados pela rota." />
                    <BrandPoint icon="trending-up-outline" text="Lucro líquido de cada corrida, sem planilha." />
                </View>
            </View>

            {/* Assinatura: faixa de estrada */}
            <View className="flex-row items-center" style={{ gap: 10 }}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                    <View key={i} className="bg-accent rounded-full" style={{ width: 28, height: 4, opacity: 1 - i * 0.14 }} />
                ))}
            </View>
        </View>
    );
}

function BrandPoint({ icon, text }: { icon: IconName; text: string }) {
    return (
        <View className="flex-row items-start">
            <View className="rounded-lg items-center justify-center mr-4" style={{ width: 36, height: 36, backgroundColor: 'rgba(253,216,53,0.14)' }}>
                <Ionicons name={icon} size={18} color="#FDD835" />
            </View>
            <Text className="flex-1 text-base leading-6" style={{ color: '#C9CCEB', paddingTop: 6 }}>{text}</Text>
        </View>
    );
}

// Menu lateral do computador (substitui a barra inferior).
function Sidebar({ screen, navigate }: { screen: string; navigate: Props['navigate'] }) {
    const { user, signOut } = useAuth();
    const items = user?.tipo === 'motorista' ? DRIVER_NAV : PASSENGER_NAV;
    const avatarUri = user?.avatarUrl ? `${api.defaults.baseURL}${user.avatarUrl}` : undefined;

    async function handleSignOut() {
        await signOut();
        navigate('Login');
    }

    return (
        <View className="bg-primary-deep" style={{ width: 256 }}>
            <ScrollView contentContainerStyle={{ flexGrow: 1, paddingVertical: 28, paddingHorizontal: 16 }}>
                <View className="flex-row items-center px-3 mb-10">
                    <View className="bg-accent rounded-xl items-center justify-center" style={{ width: 40, height: 40 }}>
                        <Ionicons name="car-sport" size={22} color="#1A237E" />
                    </View>
                    <View className="ml-3">
                        <Text className="text-white text-lg font-bold">DriverPro</Text>
                        <Text className="text-xs" style={{ color: '#9DA2D6' }}>
                            {user?.tipo === 'motorista' ? 'Painel do motorista' : 'Área do passageiro'}
                        </Text>
                    </View>
                </View>

                <View accessibilityRole="menu" style={{ gap: 4 }}>
                    {items.map((item) => {
                        const active = screen === item.screen || !!item.children?.includes(screen);
                        return (
                            <TouchableOpacity
                                key={item.screen}
                                accessibilityRole="menuitem"
                                accessibilityState={{ selected: active }}
                                onPress={() => navigate(item.screen)}
                                activeOpacity={0.75}
                                className="flex-row items-center rounded-xl"
                                style={{
                                    minHeight: 46,
                                    paddingHorizontal: 12,
                                    backgroundColor: active ? 'rgba(255,255,255,0.09)' : 'transparent',
                                }}
                            >
                                {/* Faixa amarela do item ativo */}
                                <View className="rounded-full" style={{ width: 4, height: 22, marginRight: 12, backgroundColor: active ? '#FDD835' : 'transparent' }} />
                                <Ionicons name={active ? item.iconActive : item.icon} size={21} color={active ? '#FDD835' : '#9DA2D6'} />
                                <Text className="ml-3 text-base" style={{ color: active ? '#FFFFFF' : '#C9CCEB', fontWeight: active ? '700' : '500' }}>
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <View style={{ flex: 1 }} />

                <View className="rounded-2xl p-3 mt-8" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}>
                    <View className="flex-row items-center mb-3">
                        <Avatar size="md" imageUrl={avatarUri} />
                        <View className="ml-3 flex-1">
                            <Text className="text-white font-bold" numberOfLines={1}>{user?.nome}</Text>
                            <Text className="text-xs" style={{ color: '#9DA2D6' }} numberOfLines={1}>{user?.email}</Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        onPress={handleSignOut}
                        accessibilityRole="button"
                        className="flex-row items-center justify-center rounded-xl"
                        style={{ minHeight: 40, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}
                        activeOpacity={0.75}
                    >
                        <Ionicons name="log-out-outline" size={18} color="#C9CCEB" />
                        <Text className="ml-2 font-bold" style={{ color: '#C9CCEB' }}>Sair da conta</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}
