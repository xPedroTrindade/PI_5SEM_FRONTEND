import { Platform, useWindowDimensions } from 'react-native';

// Pontos de quebra do layout.
//   celular   < 640
//   tablet    640 – 1023  (conteúdo centralizado, barra inferior continua)
//   desktop  >= 1024      (menu lateral no lugar da barra inferior)
export const BREAKPOINTS = { tablet: 640, desktop: 1024 };

// Largura máxima do conteúdo das telas em telas grandes.
export const CONTENT_MAX_WIDTH = 1120;

// Espaçamento padrão do conteúdo rolável das telas.
export function contentPadding(isDesktop: boolean, extra: { paddingBottom?: number } = {}) {
    return { padding: isDesktop ? 32 : 20, paddingTop: isDesktop ? 8 : 20, paddingBottom: extra.paddingBottom ?? 40 };
}

export function useResponsive() {
    const { width } = useWindowDimensions();
    const isDesktop = width >= BREAKPOINTS.desktop;
    const isTablet = width >= BREAKPOINTS.tablet && !isDesktop;
    return {
        width,
        isDesktop,
        isTablet,
        isPhone: !isDesktop && !isTablet,
        isWeb: Platform.OS === 'web',
    };
}
