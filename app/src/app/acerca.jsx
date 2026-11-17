import { View, Text, StyleSheet } from "react-native";
import { Link } from "expo-router";

export default function Acerca() {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Acerca de TuTurno</Text>
      <Text style={styles.texto}>
        App de reserva de citas para negocios locales.
      </Text>
      <Link href="/" style={styles.link}>Volver al inicio</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 24 },
  titulo: { fontSize: 24, fontWeight: "bold" },
  texto: { textAlign: "center" },
  link: { color: "#4F46E5", marginTop: 8 },
});
