import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Nombre con el que guardamos la "pulsera"
const CLAVE_TOKEN = "tuturno_token";

// ¿Estamos en un navegador de verdad? (en web, Expo también ejecuta el código en el servidor)
const esWeb = Platform.OS === 'web';
const hayNavegador = typeof window !== 'undefined';

export async function guardarToken(token) {
    if (esWeb) {
        if (hayNavegador) localStorage.setItem(CLAVE_TOKEN, token);
    } else {
        await SecureStore.setItemAsync(CLAVE_TOKEN, token);
    }
}

export async function leerToken() {
    if (esWeb) {
        return hayNavegador ? localStorage.getItem(CLAVE_TOKEN) : null;
    }
    return await SecureStore.getItemAsync(CLAVE_TOKEN);
}

export async function borrarToken() {
    if (esWeb) {
        if (hayNavegador) localStorage.removeItem(CLAVE_TOKEN);
    } else {
        await SecureStore.deleteItemAsync(CLAVE_TOKEN);
    }
}