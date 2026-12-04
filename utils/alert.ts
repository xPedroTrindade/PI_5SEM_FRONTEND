// =============================================================================
// Alert que funciona também na web.
// -----------------------------------------------------------------------------
// No react-native-web, Alert.alert do React Native não faz nada: na versão web
// sumiam avisos de validação, confirmações (ex.: cancelar corrida) e as
// navegações feitas no botão "OK". Este módulo tem a MESMA assinatura:
//   - celular: delega ao Alert nativo;
//   - web: mostra o diálogo do app (DialogHost), com os mesmos botões e callbacks.
// As telas só trocam o import; nenhuma regra muda.
// =============================================================================
import { Alert as RNAlert, AlertButton, Platform } from 'react-native';

export interface DialogRequest {
    title: string;
    message?: string;
    buttons: AlertButton[];
}

type Listener = (req: DialogRequest | null) => void;

let listener: Listener | null = null;
const queue: DialogRequest[] = [];

// Usado pelo DialogHost para receber o diálogo da vez.
export function subscribeDialogs(l: Listener) {
    listener = l;
    l(queue[0] ?? null);
    return () => {
        if (listener === l) listener = null;
    };
}

// Fecha o diálogo atual e mostra o próximo da fila, se houver.
export function dismissDialog() {
    queue.shift();
    listener?.(queue[0] ?? null);
}

function webFallback(title: string, message: string | undefined, buttons: AlertButton[]) {
    // Sem DialogHost montado (não deveria acontecer): usa o diálogo do navegador.
    const text = [title, message].filter(Boolean).join('\n\n');
    const g: any = globalThis as any;
    const cancel = buttons.find((b) => b.style === 'cancel');
    const action = [...buttons].reverse().find((b) => b.style !== 'cancel');
    if (buttons.length > 1 && cancel) {
        if (g.confirm?.(text)) action?.onPress?.();
        else cancel.onPress?.();
    } else {
        g.alert?.(text);
        action?.onPress?.();
    }
}

function show(title: string, message?: string, buttons?: AlertButton[]) {
    if (Platform.OS !== 'web') {
        RNAlert.alert(title, message, buttons);
        return;
    }
    const req: DialogRequest = { title, message, buttons: buttons?.length ? buttons : [{ text: 'OK' }] };
    if (!listener) {
        webFallback(req.title, req.message, req.buttons);
        return;
    }
    queue.push(req);
    if (queue.length === 1) listener(req);
}

export const Alert = { alert: show };
