import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

// Boton principal. Mientras "cargando" es true, enseña una ruedita y no se puede pulsar.
export default function Boton({ titulo, onPress, cargando = false }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.boton, (pressed || cargando) && styles.botonPulsado]}
      onPress={onPress}
      disabled={cargando}
    >
      {cargando ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text style={styles.texto}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    backgroundColor: "#4F46E5",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  botonPulsado: { opacity: 0.7 },
  texto: { color: "white", fontWeight: "600", fontSize: 16 },
});