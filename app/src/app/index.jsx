import { ActivityIndicator, StyleSheet, Text } from "react-native";
import { Link } from "expo-router";

import { useSesion } from "../lib/sesion";
import Pantalla from "../components/Pantalla";

export default function Inicio() {
  const { usuario, cargando } = useSesion();

  if (cargando) {
    return (
      <Pantalla>
        <ActivityIndicator size="large" color="#4F46E5" />
      </Pantalla>
    );
  }


  if (usuario) {
    return (
      <Pantalla>
        <Text style={styles.titulo}>Hola, {usuario.nombre} 👋</Text>
        <Text style={styles.texto}>
          Has entrado como {usuario.rol === "DUENO" ? "profesional" : "cliente"}
        </Text>
        <Link href="/perfil" style={styles.link}>Mi perfil</Link>
      </Pantalla>
    );
  }


  return (
    <Pantalla>
      <Text style={styles.titulo}>TuTurno</Text>
      <Text style={styles.texto}>Reserva tu cita en segundos</Text>
      <Link href="/login" style={styles.link}>Iniciar sesión</Link>
      <Link href="/registro" style={styles.link}>Crear cuenta</Link>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 28, fontWeight: "bold", textAlign: "center" },
  texto: { textAlign: "center", color: "#4B5563" },
  link: { color: "#4F46E5", textAlign: "center", fontSize: 16 },
});