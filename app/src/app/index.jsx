import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Link } from "expo-router";

import { api, leerError } from "../api/client";
import Pantalla from "../components/Pantalla";
import Boton from "../components/Boton";

export default function Inicio() {
  const [estado, setEstado] = useState("Sin comprobar");

  // Prueba temporal: ¿el backend sabe quién soy? (usa la pulsera guardada)
  const quienSoy = async () => {
    try {
      const res = await api.get("/usuarios/yo");
      setEstado(`Hola, ${res.data.nombre} (${res.data.rol})`);
    } catch (error) {
      setEstado(`Sin sesión: ${leerError(error).mensaje}`);
    }
  };

  return (
    <Pantalla>
      <Text style={styles.titulo}>TuTurno</Text>
      <Boton titulo="¿Quién soy?" onPress={quienSoy} />
      <Text style={styles.estado}>{estado}</Text>
      <Link href="/login" style={styles.link}>Ir al login</Link>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 28, fontWeight: "bold", textAlign: "center" },
  estado: { textAlign: "center" },
  link: { color: "#4F46E5", textAlign: "center" },
});