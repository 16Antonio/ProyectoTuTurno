import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Contenedor para TODAS las pantallas:
// - no se mete debajo de la barra de estado / cámara (SafeAreaView)
// - el teclado no tapa los campos en Android (KeyboardAvoidingView)
// - se puede hacer scroll si no cabe (ScrollView)
// - en web no se estira más de maxWidth

export default function Pantalla({children, maxWidth= 420}){
    return (
    <SafeAreaView style={styles.fondo}>
      <KeyboardAvoidingView
        style={styles.fondo}
        behavior={Platform.OS === "android" ? "height" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.contenido, { maxWidth }]}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

}
 
const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: "#F9FAFB" },
  scroll: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  contenido: { width: "100%", gap: 16 },
  });