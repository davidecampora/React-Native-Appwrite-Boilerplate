import useAuth from "@/hooks/useAuth";
import { SplashScreen, Stack, useRouter } from "expo-router";
import { createContext, useEffect } from "react";

SplashScreen.preventAutoHideAsync()

export const AuthContext = createContext(null);

export default function RootLayout() {
  const router = useRouter();
  const AuthHook = useAuth()
  const {loggedIn, loaded} = AuthHook

  useEffect(()=>{
    if (loaded) {
      router.replace(loggedIn ? "/(protected)" : "/(public)");
    }
  },[loggedIn])

  useEffect(()=>{
    if (loaded) {
      if (loggedIn) {
        router.replace("/(protected)")
      }
      SplashScreen.hide()
    }
  },[loaded])

  return (
    <AuthContext value={AuthHook}>
      <Stack screenOptions={{
        headerShown:false,
        animation:"none"
      }}>
        <Stack.Protected guard={loggedIn}>
          <Stack.Screen name="(protected)"/>
        </Stack.Protected>
          <Stack.Screen name="(public)"/>
      </Stack>
    </AuthContext>
  );
}
