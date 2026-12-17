import { createContext, useContext, useEffect, useState } from "react";

import { api } from "../api/client";
import { borrarToken, guardarToken, leerToken } from "./almacenamiento";

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const recuperarSesion = async () => {
            try {
                const token = await leerToken();
                if (token) {
                    // Hay pulsera: preguntamos al backend de quién es (y si sigue valiendo)
                    const res = await api.get("/usuarios/yo");
                    setUsuario(res.data);
                }
            } catch (error) {
                // Pulsera caducada o no válida: la tiramos
                if (error.response?.status === 401) {
                    await borrarToken();
                }
            } finally {
                setCargando(false);
            }
        };
        recuperarSesion();
    }, []);

    const iniciarSesion = async ({ token, usuario }) => {
        await guardarToken(token);
        setUsuario(usuario);
    };

    const actualizarUsuario = (datosNuevos) => {
        setUsuario(datosNuevos);
    };

    const cerrarSesion = async () => {
        await borrarToken();
        setUsuario(null);
    };

    return (
        <SesionContext.Provider value={{ usuario, cargando, iniciarSesion, actualizarUsuario,cerrarSesion  }}>
            {children}
        </SesionContext.Provider>
    );
}

// Para usar la sesión desde cualquier pantalla: const { usuario } = useSesion();
export function useSesion() {
    return useContext(SesionContext);
}

