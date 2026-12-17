import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Link, Redirect, router } from "expo-router";

import { api, leerError } from "../api/client";
import { useSesion } from "../lib/sesion";
import Pantalla from "../components/Pantalla";
import Campo from "../components/Campo";
import Boton from "../components/Boton";

export default function Perfil() {
    const { usuario, cargando } = useSesion();
    // Mientras se recupera la sesión, no enseñamos nada
    if (cargando) return null;

    // Sin sesión no hay perfil: al inicio
    if (!usuario) return <Redirect href="/" />;

    // Con sesión: el formulario, que empieza con los datos actuales
    return <FormularioPerfil usuario={usuario} />;
}

function FormularioPerfil({ usuario }) {
    const { actualizarUsuario, cerrarSesion } = useSesion();

    // Los campos empiezan con los datos actuales del usuario
    const [nombre, setNombre] = useState(usuario.nombre);
    const [telefono, setTelefono] = useState(usuario.telefono ?? "");

    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [exito, setExito] = useState("");
    const [errores, setErrores] = useState({});

    const guardar = async () => {
        setGuardando(true);
        setMensaje("");
        setExito("");
        setErrores({});
        try {
            const res = await api.put("/usuarios/yo", { nombre, telefono });
            actualizarUsuario(res.data);   // el tablón se entera de los datos nuevos
            setExito("Datos guardados");
        } catch (error) {
            const { mensaje, errores } = leerError(error);
            setMensaje(mensaje);
            setErrores(errores);
        } finally {
            setGuardando(false);
        }
    };

    const salir = async () => {
        await cerrarSesion();      // borra la pulsera y vacía el tablón
        router.replace("/");       // al inicio
    };


    return (
        <Pantalla>
            <Text style={styles.titulo}>Mi perfil</Text>

            {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}
            {exito ? <Text style={styles.exito}>{exito}</Text> : null}

            {/* Datos que se ven pero no se pueden cambiar */}
            <View style={styles.soloLectura}>
                <Text style={styles.etiqueta}>Email</Text>
                <Text style={styles.valor}>{usuario.email}</Text>
                <Text style={styles.etiqueta}>Tipo de cuenta</Text>
                <Text style={styles.valor}>{usuario.rol === "DUENO" ? "Profesional" : "Cliente"}</Text>
            </View>

            {/* Datos que sí se pueden cambiar */}
            <Campo
                etiqueta="Nombre"
                value={nombre}
                onChangeText={setNombre}
                error={errores.nombre}
                placeholder="Tu nombre"
            />

            <Campo
                etiqueta="Teléfono (opcional)"
                value={telefono}
                onChangeText={setTelefono}
                error={errores.telefono}
                placeholder="612 345 678"
                keyboardType="phone-pad"
            />

            <Boton titulo="Guardar cambios" onPress={guardar} cargando={guardando} />
            <Boton titulo="Cerrar sesión" onPress={salir} tipo="secundario" />
            <Link href="/" style={styles.link}>Volver al inicio</Link>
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
    exito: {
        color: "#065F46",
        backgroundColor: "#D1FAE5",
        padding: 12,
        borderRadius: 8,
        textAlign: "center",
    },
    soloLectura: {
        backgroundColor: "#F3F4F6",
        borderRadius: 8,
        padding: 12,
        gap: 4,
    },
    etiqueta: { fontSize: 13, color: "#6B7280" },
    valor: { fontSize: 16, color: "#111827", marginBottom: 6 },
    link: { color: "#4F46E5", textAlign: "center", marginTop: 8 },
});