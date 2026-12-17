import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Link, router } from "expo-router";

import { api, leerError } from "../api/client";
import { useSesion } from "../lib/sesion";
import Pantalla from "../components/Pantalla";
import Campo from "../components/Campo";
import Boton from "../components/Boton";


export default function Login() {
    const { iniciarSesion } = useSesion();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { actualizarUsuario, cerrarSesion } = useSesion();
     // Estado de la pantalla
    const [cargando, setCargando] = useState(false);
    const [mensaje, setMensaje] = useState("");   // error general (arriba)
    const [errores, setErrores] = useState({});   // errores por campo (debajo de cada caja)

    const entrar = async () => {
        setCargando(true);
        setMensaje("");
        setErrores({});

        try{
            const res = await api.post("/auth/login", {email, password});

            await iniciarSesion(res.data);

            router.replace("/");
        }catch(error){
            const {mensaje, errores} = leerError(error);
            setMensaje(mensaje);
            setErrores(errores);

        }finally{
            setCargando(false);
        }
    };

    return (
        <Pantalla>
            <Text style={styles.titulo}>Iniciar sesión</Text>
            {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}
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
                onSubmitEditing={entrar}
            />
            <Boton titulo="Entrar" onPress={entrar} cargando={cargando} />

            <Link href="/registro" style={styles.link}>
                ¿No tienes cuenta? Regístrate
            </Link>

        </Pantalla>
    )
    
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