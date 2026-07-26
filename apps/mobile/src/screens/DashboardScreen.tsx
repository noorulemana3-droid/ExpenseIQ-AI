import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import type { ExpenseView } from "../../../../shared/types/expense";
import { formatCurrency, formatDate } from "../../../../shared/utils/format";
import { deleteExpense } from "../lib/api";
import { supabase } from "../lib/supabase";
import { useExpenses } from "../hooks/useExpenses";
import { categoryIcons, colors } from "../theme";

type DashboardScreenProps = {
  userId: string;
  onToast?: (message: string) => void;
  onAdd: () => void;
  onEdit: (expense: ExpenseView) => void;
};

export function DashboardScreen({
  userId,
  onToast,
  onAdd,
  onEdit,
}: DashboardScreenProps) {
  const { width } = useWindowDimensions();
  const pad = width < 360 ? 12 : 16;
  const { expenses, loading, error, refreshing, isLive, refresh, reload } =
    useExpenses(userId);

  const total = expenses.reduce((sum, item) => sum + item.amount, 0);

  async function handleDelete(expense: ExpenseView) {
    Alert.alert("Delete expense", `Delete “${expense.title}”?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteExpense(expense.id);
            await reload();
            onToast?.("Expense deleted successfully");
          } catch (err) {
            Alert.alert(
              "Error",
              err instanceof Error ? err.message : "Delete failed",
            );
          }
        },
      },
    ]);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.bootEmoji}>💼</Text>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Loading expenses…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingHorizontal: pad }]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.brand}>ExpenseIQ AI</Text>
          <Text style={styles.title}>Expenses</Text>
          <Text style={[styles.live, !isLive && styles.liveOff]}>
            {isLive ? "● Realtime sync active" : "○ Connecting…"}
          </Text>
        </View>
        <Pressable onPress={handleLogout} hitSlop={12} style={styles.logoutBtn}>
          <Text style={styles.link}>Log out</Text>
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={refresh} hitSlop={8}>
            <Text style={styles.link}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
      </View>

      <Pressable style={styles.addButton} onPress={onAdd}>
        <Text style={styles.addButtonText}>+ Add expense</Text>
      </Pressable>

      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.accent}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>💼</Text>
            <Text style={styles.emptyTitle}>No expenses yet!</Text>
            <Text style={styles.empty}>
              Start by adding your first expense.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.cardIcon}>
                {categoryIcons[item.category] ?? "📦"}
              </Text>
              <View style={styles.cardMain}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.cardMeta} numberOfLines={1}>
                  {item.category} · {formatDate(item.date)}
                </Text>
              </View>
              <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
            </View>
            {item.notes ? (
              <Text style={styles.notes} numberOfLines={3}>
                {item.notes}
              </Text>
            ) : null}
            <View style={styles.actions}>
              <Pressable
                onPress={() => onEdit(item)}
                hitSlop={8}
                style={styles.actionBtn}
              >
                <Text style={styles.link}>Edit</Text>
              </Pressable>
              <Pressable
                onPress={() => handleDelete(item)}
                hitSlop={8}
                style={styles.actionBtn}
              >
                <Text style={styles.danger}>Delete</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: 4 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    gap: 12,
    padding: 24,
  },
  bootEmoji: { fontSize: 36 },
  loadingText: { color: colors.muted, fontSize: 14 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 12,
  },
  headerText: { flex: 1, minWidth: 0 },
  brand: { color: colors.accentCyan, fontWeight: "700", fontSize: 12 },
  title: { fontSize: 24, fontWeight: "700", color: colors.ink, marginTop: 2 },
  live: { color: colors.live, fontSize: 12, fontWeight: "600", marginTop: 4 },
  liveOff: { color: colors.muted },
  logoutBtn: { paddingVertical: 8, paddingHorizontal: 4 },
  totalBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  totalLabel: { color: colors.muted, fontWeight: "600", fontSize: 14 },
  totalValue: { color: colors.ink, fontWeight: "700", fontSize: 18 },
  addButton: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    minHeight: 48,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  addButtonText: { color: colors.white, fontWeight: "700", fontSize: 16 },
  listContent: { paddingBottom: 24, flexGrow: 1 },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  cardTop: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  cardIcon: { fontSize: 22, marginTop: 2 },
  cardMain: { flex: 1, minWidth: 0 },
  cardTitle: { fontWeight: "700", color: colors.ink, fontSize: 16 },
  cardMeta: { color: colors.muted, marginTop: 4, fontSize: 12 },
  amount: { fontWeight: "700", color: colors.ink, fontSize: 15 },
  notes: { color: colors.muted, marginTop: 8, fontSize: 13 },
  actions: { flexDirection: "row", gap: 8, marginTop: 12 },
  actionBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: "center",
  },
  link: { color: colors.accentCyan, fontWeight: "600", fontSize: 15 },
  danger: { color: colors.danger, fontWeight: "600", fontSize: 15 },
  emptyBox: { alignItems: "center", marginTop: 40, paddingHorizontal: 16 },
  emptyEmoji: { fontSize: 40, marginBottom: 8 },
  emptyTitle: {
    color: colors.ink,
    fontWeight: "700",
    fontSize: 17,
    marginBottom: 4,
  },
  empty: {
    textAlign: "center",
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 10,
    padding: 12,
    backgroundColor: "rgba(239,68,68,0.12)",
    borderRadius: 12,
  },
  error: { color: colors.danger, flex: 1, fontSize: 13 },
});
