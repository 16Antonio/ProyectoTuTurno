import { Pressable, StyleSheet, Text, View } from "react-native";

// Elegir UNA opción entre varias (como los "radio buttons" de HTML)
// opciones: [{ valor: "CLIENTE", texto: "Soy cliente" }, ...]
export default function Opciones({ etiqueta, opciones, valor, onCambiar, error }) {
    return (
        <View style={styles.contenedor}>
            <Text style={styles.etiqueta}>{etiqueta}</Text>
            <View style={styles.fila}>
                {opciones.map((opcion) => {
                    const elegida = opcion.valor === valor;
                    return (
                        <Pressable
                            key={opcion.valor}
                            style={[styles.opcion, elegida && styles.opcionElegida]}
                            onPress={() => onCambiar(opcion.valor)}
                        >
                            <Text style={[styles.texto, elegida && styles.textoElegido]}>{opcion.texto}</Text>
                        </Pressable>
                    );
                })}
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    contenedor: { gap: 6 },
    etiqueta: { fontSize: 14, fontWeight: "600", color: "#374151" },
    fila: { flexDirection: "row", gap: 8 },
    opcion: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: "center",
        backgroundColor: "white",
    },
    opcionElegida: { borderColor: "#4F46E5", backgroundColor: "#EEF2FF" },
    texto: { fontSize: 15, color: "#374151" },
    textoElegido: { color: "#4F46E5", fontWeight: "600" },
    error: { color: "#DC2626", fontSize: 13 },
});