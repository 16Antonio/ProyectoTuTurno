import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

export default function Boton({ titulo, onPress, cargando = false, tipo = "principal" }) {
  const secundario = tipo === "secundario";

  return (
    <Pressable
      style={({ pressed }) => [
        styles.boton,
        secundario && styles.botonSecundario,
        (pressed || cargando) && styles.botonPulsado,
      ]}
      onPress={onPress}
      disabled={cargando}
    >
      {cargando ? (
        <ActivityIndicator color={secundario ? "#DC2626" : "white"} />
      ) : (
        <Text style={[styles.texto, secundario && styles.textoSecundario]}>{titulo}</Text>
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
  botonSecundario: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#DC2626",
  },
  botonPulsado: { opacity: 0.7 },
  texto: { color: "white", fontWeight: "600", fontSize: 16 },
  textoSecundario: { color: "#DC2626" },
});