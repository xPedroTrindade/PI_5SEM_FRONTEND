import React from 'react';
import { WebView } from 'react-native-webview';
import { buildRouteHtml } from './routeMapHtml';

interface Props {
    coordinates: { latitude: number; longitude: number }[];
    oLat: number;
    oLon: number;
    dLat: number;
    dLon: number;
    height?: number;
}

export function RouteMapView({ coordinates, oLat, oLon, dLat, dLon, height = 200 }: Props) {
    return (
        <WebView
            style={{ height }}
            // baseUrl dá um endereço à página do mapa: a chave do Google é restrita por site
            // (referenciador HTTP) e sem endereço o mapa seria bloqueado no celular.
            source={{ html: buildRouteHtml(coordinates, oLat, oLon, dLat, dLon), baseUrl: 'https://mapa.driverpro.app/' }}
            scrollEnabled={false}
            javaScriptEnabled
            originWhitelist={['*']}
        />
    );
}
