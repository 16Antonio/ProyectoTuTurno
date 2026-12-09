import { StyleSheet,  Text, TextInput, View } from "react-native";

//Campo de formulario etiqueta + caja de texto + msj de error

export default function Campo({ etiqueta, error, ...props }) {
    return (
        <View style={styles.campo}>
            <Text style={styles.etiqueta}>{etiqueta}</Text>
            <TextInput
                style={[styles.input, error && styles.inputConError]}
                placeholderTextColor="#9CA3AF"
                {...props}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );


}

const styles = StyleSheet.create({
    campo: { gap: 6 },
    etiqueta: { fontSize: 14, fontWeight: "600", color: "#374151" },
    input: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        backgroundColor: "white",
    },
    inputConError: { borderColor: "#DC2626" },
    error: { color: "#DC2626", fontSize: 13 },
})