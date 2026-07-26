/**
 * ExpenseIQ AI — Android (Expo) client.
 * Login, list, add/edit/delete, Realtime, loading/error.
 */

import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { Session } from "@supabase/supabase-js";
import type { ExpenseView } from "../../shared/types/expense";
import { supabase } from "./src/lib/supabase";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { ExpenseFormScreen } from "./src/screens/ExpenseFormScreen";
import { LoginScreen } from "./src/screens/LoginScreen";
import { colors } from "./src/theme";

type Screen =
  | { name: "login" }
  | { name: "list" }
  | { name: "form"; expense?: ExpenseView | null };

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [booting, setBooting] = useState(true);
  const [screen, setScreen] = useState<Screen>({ name: "login" });
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setScreen(data.session ? { name: "list" } : { name: "login" });
      setBooting(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setScreen(next ? { name: "list" } : { name: "login" });
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(message: string) {
    setToast(message);
  }

  if (booting) {
    return (
      <View style={styles.boot}>
        <Text style={styles.bootEmoji}>💼✨</Text>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={styles.root}
        edges={["top", "left", "right", "bottom"]}
      >
        <StatusBar style="light" />

        {/* Global toast — always on top, not blocked by loading screens */}
        {toast ? (
          <Pressable
            style={styles.toast}
            onPress={() => setToast(null)}
            accessibilityRole="alert"
          >
            <Text style={styles.toastText}>{toast}</Text>
          </Pressable>
        ) : null}

        {!session || screen.name === "login" ? (
          <LoginScreen onSignedIn={() => setScreen({ name: "list" })} />
        ) : screen.name === "form" ? (
          <ExpenseFormScreen
            expense={screen.expense}
            onCancel={() => setScreen({ name: "list" })}
            onDone={(message) => {
              setScreen({ name: "list" });
              showToast(message);
            }}
          />
        ) : (
          <DashboardScreen
            userId={session.user.id}
            onToast={showToast}
            onAdd={() => setScreen({ name: "form", expense: null })}
            onEdit={(expense) => setScreen({ name: "form", expense })}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  boot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    gap: 12,
  },
  bootEmoji: { fontSize: 40 },
  toast: {
    position: "absolute",
    top: 12,
    left: 16,
    right: 16,
    zIndex: 100,
    backgroundColor: colors.success,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  toastText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
    textAlign: "center",
  },
});
