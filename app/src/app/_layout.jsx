import { Stack } from "expo-router";

import { SesionProvider } from "../lib/sesion";

export default function RootLayout() {
  return (
    <SesionProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SesionProvider>
  );
}