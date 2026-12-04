import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Link } from "expo-router";
import { api } from "../api/client";

export default function Inicio() {
  const [estado, setEstado] = useState("Sin comprobar");

  const comprobar = async () => {
    try {
      const res = await api.get("/health");
      setEstado(`Backend: ${res.data.status} · BD: ${res.data.database}`);
    } catch (error) {
      console.log("Error al conectar:", error);
      setEstado(`Error: ${error.message} ${error.response?.status ?? ""}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>TuTurno</Text>
      <Pressable style={styles.boton} onPress={comprobar}>
        <Text style={styles.textoBoton}>Comprobar conexión</Text>
      </Pressable>
      <Text>{estado}</Text>
      <Link href="/acerca" style={styles.link}>Ir a "Acerca de"</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  boton: { backgroundColor: "#4F46E5", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8 },
  textoBoton: { color: "white", fontWeight: "600" },
  link: { color: "#4F46E5", marginTop: 8 },
});