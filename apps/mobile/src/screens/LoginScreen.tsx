import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
} from "react-native";
import { getApiBaseUrl } from "../lib/api";
import { supabase } from "../lib/supabase";
import { colors } from "../theme";

type LoginScreenProps = {
  onSignedIn: () => void;
};

export function LoginScreen({ onSignedIn }: LoginScreenProps) {
  const { width } = useWindowDimensions();
  const pad = width < 360 ? 16 : 24;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot">("login");

  async function handleLogin() {
    setError(null);
    setMessage(null);
    if (!email.trim() || !password) {
      setError("Enter email and password");
      return;
    }
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }
    onSignedIn();
  }

  async function handleForgotPassword() {
    setError(null);
    setMessage(null);
    if (!email.trim()) {
      setError("Enter your email");
      return;
    }
    setLoading(true);
    const redirectTo = `${getApiBaseUrl()}/auth/callback?next=${encodeURIComponent("/update-password")}`;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo },
    );
    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setMessage(
      "If an account exists for that email, we sent a reset link. Open it in a browser to set a new password.",
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingHorizontal: pad }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.emoji}>💼✨</Text>
        <Text style={styles.brand}>ExpenseIQ AI</Text>
        <Text style={styles.title}>
          {mode === "login" ? "Welcome back" : "Forgot password?"}
        </Text>
        <Text style={styles.subtitle}>
          {mode === "login"
            ? "Smart Expense Tracking. Everywhere."
            : "Enter your email and we’ll send a reset link."}
        </Text>

        <TextInput
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          placeholder="Email"
          placeholderTextColor={colors.muted}
          value={email}
          onChangeText={setEmail}
        />
        {mode === "login" ? (
          <TextInput
            style={styles.input}
            secureTextEntry
            textContentType="password"
            placeholder="Password"
            placeholderTextColor={colors.muted}
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={handleLogin}
          />
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={mode === "login" ? handleLogin : handleForgotPassword}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>
              {mode === "login" ? "Sign in" : "Send reset link"}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => {
            setError(null);
            setMessage(null);
            setMode((current) => (current === "login" ? "forgot" : "login"));
          }}
          hitSlop={8}
          style={styles.forgotBtn}
        >
          <Text style={styles.forgotText}>
            {mode === "login" ? "Forgot password?" : "Back to sign in"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 32,
  },
  emoji: { fontSize: 36, marginBottom: 8 },
  brand: {
    color: colors.accentCyan,
    fontWeight: "700",
    fontSize: 14,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.ink,
  },
  subtitle: {
    color: colors.muted,
    marginBottom: 24,
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
  },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    minHeight: 48,
    paddingVertical: 12,
    marginBottom: 12,
    color: colors.ink,
    fontSize: 16,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    minHeight: 48,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: colors.white, fontWeight: "700", fontSize: 16 },
  error: { color: colors.danger, marginBottom: 8, fontSize: 14 },
  message: {
    color: colors.live,
    marginBottom: 8,
    fontSize: 14,
    lineHeight: 20,
  },
  forgotBtn: {
    marginTop: 16,
    alignItems: "center",
    minHeight: 40,
    justifyContent: "center",
  },
  forgotText: { color: colors.accentCyan, fontWeight: "600", fontSize: 15 },
});
