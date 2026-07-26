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
  View,
} from "react-native";
import {
  EXPENSE_CATEGORIES,
  type ExpenseView,
} from "../../../../shared/types/expense";
import { createExpense, updateExpense } from "../lib/api";
import { colors } from "../theme";

type ExpenseFormScreenProps = {
  expense?: ExpenseView | null;
  onDone: (message: string) => void;
  onCancel: () => void;
};

export function ExpenseFormScreen({
  expense,
  onDone,
  onCancel,
}: ExpenseFormScreenProps) {
  const { width } = useWindowDimensions();
  const pad = width < 360 ? 12 : 16;
  const isEdit = Boolean(expense);
  const [title, setTitle] = useState(expense?.title ?? "");
  const [amount, setAmount] = useState(
    expense ? String(expense.amount) : "",
  );
  const [category, setCategory] = useState(expense?.category ?? "Other");
  const [notes, setNotes] = useState(expense?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    setError(null);
    const parsedAmount = Number(amount);
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Enter a valid amount");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        amount: parsedAmount,
        category,
        notes: notes.trim() || undefined,
      };
      if (isEdit && expense) {
        await updateExpense(expense.id, payload);
        onDone("Expense updated successfully");
      } else {
        await createExpense(payload);
        onDone("New expense added successfully");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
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
        <Text style={styles.title}>
          {isEdit ? "Edit expense" : "Add expense"}
        </Text>

        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Pizza and Coke"
          placeholderTextColor={colors.muted}
        />

        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="12.50"
          placeholderTextColor={colors.muted}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.categories}>
          {EXPENSE_CATEGORIES.map((item) => (
            <Pressable
              key={item}
              onPress={() => setCategory(item)}
              style={[styles.chip, category === item && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  category === item && styles.chipTextActive,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, styles.notes]}
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Optional note"
          placeholderTextColor={colors.muted}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>Save</Text>
          )}
        </Pressable>

        <Pressable style={styles.cancel} onPress={onCancel} hitSlop={8}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    paddingTop: 8,
    paddingBottom: 40,
    backgroundColor: colors.background,
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.ink,
    marginBottom: 16,
  },
  label: {
    fontWeight: "600",
    color: colors.ink,
    marginBottom: 6,
    fontSize: 14,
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
  notes: { minHeight: 88, textAlignVertical: "top" },
  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 36,
    backgroundColor: colors.card,
    justifyContent: "center",
  },
  chipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: colors.accentCyan },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    minHeight: 48,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: colors.white, fontWeight: "700", fontSize: 16 },
  cancel: {
    alignItems: "center",
    marginTop: 16,
    minHeight: 44,
    justifyContent: "center",
  },
  cancelText: { color: colors.muted, fontWeight: "600", fontSize: 15 },
  error: { color: colors.danger, marginBottom: 10, fontSize: 14 },
});
