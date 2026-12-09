import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Link, router } from "expo-router";

import { api, leerError } from "../api/client";
import { useSesion } from "../lib/sesion";
import Pantalla from "../components/Pantalla";
import Campo from "../components/Campo";
import Boton from "../components/Boton";
import Opciones from "../components/Opciones";

const ROLES = [
    { valor: "CLIENTE", texto: "Soy cliente" },
    { valor: "DUENO", texto: "Soy profesional" },
];

export default function Registro() {
     const { iniciarSesion } = useSesion();
    // Lo que escribe el usuario
    const [nombre, setNombre] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [repetir, setRepetir] = useState("");
    const [rol, setRol] = useState("CLIENTE");

    // Estado de la pantalla
    const [cargando, setCargando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [errores, setErrores] = useState({});

    const registrarse = async () => {
        setMensaje("");
        setErrores({});

        // 1. Comprobación en la app: las dos contraseñas iguales
        //    (el backend no lo sabe, porque solo le mandamos una)
        if (password !== repetir) {
            setErrores({ repetir: "Las contraseñas no coinciden" });
            return;
        }

        setCargando(true);
        try {
            // 2. Crear la cuenta
            await api.post("/auth/registro", { nombre, email, password, rol });

            // 3. Entrar directamente, sin obligar a escribirlo todo otra vez
            const res = await api.post("/auth/login", { email, password });
            await iniciarSesion(res.data);

            // 4. Ir al inicio
            router.replace("/");
        } catch (error) {
            const { mensaje, errores } = leerError(error);
            setMensaje(mensaje);
            setErrores(errores);
        } finally {
            setCargando(false);
        }
    };

    return (
        <Pantalla>
            <Text style={styles.titulo}>Crear cuenta</Text>

            {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}

            <Opciones
                etiqueta="¿Cómo vas a usar TuTurno?"
                opciones={ROLES}
                valor={rol}
                onCambiar={setRol}
                error={errores.rol}
            />

            <Campo
                etiqueta="Nombre"
                value={nombre}
                onChangeText={setNombre}
                error={errores.nombre}
                placeholder="Tu nombre"
                autoComplete="name"
            />

            <Campo
                etiqueta="Email"
                value={email}
                onChangeText={setEmail}
                error={errores.email}
                placeholder="tu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
            />

            <Campo
                etiqueta="Contraseña"
                value={password}
                onChangeText={setPassword}
                error={errores.password}
                placeholder="Mínimo 8 caracteres"
                secureTextEntry
            />

            <Campo
                etiqueta="Repite la contraseña"
                value={repetir}
                onChangeText={setRepetir}
                error={errores.repetir}
                placeholder="Escríbela otra vez"
                secureTextEntry
                onSubmitEditing={registrarse}
            />

            <Boton titulo="Crear cuenta" onPress={registrarse} cargando={cargando} />

            <Link href="/login" style={styles.link}>
                ¿Ya tienes cuenta? Inicia sesión
            </Link>
        </Pantalla>
    );
}

const styles = StyleSheet.create({
    titulo: { fontSize: 28, fontWeight: "bold", textAlign: "center", marginBottom: 8 },
    mensaje: {
        color: "#991B1B",
        backgroundColor: "#FEE2E2",
        padding: 12,
        borderRadius: 8,
        textAlign: "center",
    },
    link: { color: "#4F46E5", textAlign: "center", marginTop: 8 },
});