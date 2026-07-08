import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuthStore } from "@/application/auth/useAuthStore";
import { useSessionsListStore } from "@/application/timeSessions/useSessionsListStore";
import { DeleteDaySessionUseCase } from "@/domain/timeSessions/DeleteDaySessionUseCase";
import { ListSessionsUseCase } from "@/domain/timeSessions/ListSessionsUseCase";
import {
  formatMinutesLabel,
  formatShortDayLabel,
  getMonthRange,
  getSessionDurationMinutes,
  getWeekRange,
} from "@/domain/timeSessions/TimeSessionUtils";
import { SupabaseTimeSessionAdapter } from "@/infrastructure/timeSessions/SupabaseTimeSessionAdapter";
import { TimeSession } from "../../domain/timeSessions/TimeSession";

// Misma convención que el resto de pantallas: instancias a nivel de módulo.
const timeSessionAdapter = new SupabaseTimeSessionAdapter();
const listSessionsUseCase = new ListSessionsUseCase(timeSessionAdapter);
const deleteDaySessionUseCase = new DeleteDaySessionUseCase(timeSessionAdapter);

type Period = "week" | "month";

export function SessionsHistoryScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [period, setPeriod] = useState<Period>("week");

  const { sessions, totalMinutes, isLoading, isDeleting, error, load, remove } =
    useSessionsListStore();

  const loadSessions = useCallback(() => {
    if (!user) return;

    const range =
      period === "week" ? getWeekRange(new Date()) : getMonthRange(new Date());

    void load(() =>
      listSessionsUseCase.execute(user.id, range.start, range.end),
    );
  }, [load, period, user]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleEdit = (session: TimeSession) => {
    router.push({
      pathname: "/(app)/(tabs)",
      params: { date: session.date },
    });
  };

  const handleDelete = (session: TimeSession) => {
    Alert.alert(
      "Eliminar jornada",
      `¿Seguro que quieres eliminar el fichaje del ${formatShortDayLabel(session.date)}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () =>
            void remove(session.id, () =>
              deleteDaySessionUseCase.execute(session),
            ),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <Text style={styles.title}>Historial</Text>

        {/* Selector de periodo */}
        <View style={styles.periodToggle}>
          <TouchableOpacity
            style={[
              styles.periodButton,
              period === "week" && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod("week")}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === "week" && styles.periodButtonTextActive,
              ]}
            >
              Esta semana
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.periodButton,
              period === "month" && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod("month")}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === "month" && styles.periodButtonTextActive,
              ]}
            >
              Este mes
            </Text>
          </TouchableOpacity>
        </View>

        {/* Resumen del periodo */}
        <View style={styles.totalCard}>
          <Text style={styles.totalValue}>
            {formatMinutesLabel(totalMinutes)}
          </Text>
          <Text style={styles.totalLabel}>
            {sessions.length} {sessions.length === 1 ? "jornada" : "jornadas"}{" "}
            registradas
          </Text>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {isLoading ? (
          <ActivityIndicator style={styles.loader} color="#0F172A" />
        ) : (
          <FlatList
            data={sessions}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                No hay jornadas registradas en este periodo.
              </Text>
            }
            renderItem={({ item }) => (
              <View style={styles.sessionRow}>
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionDate}>
                    {formatShortDayLabel(item.date)}
                  </Text>
                  <Text style={styles.sessionHours}>
                    {formatMinutesLabel(getSessionDurationMinutes(item))}
                    {item.is_split_shift ? " · turno partido" : ""}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => handleEdit(item)}
                  hitSlop={8}
                  style={styles.iconButton}
                >
                  <Ionicons name="pencil-outline" size={20} color="#64748B" />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleDelete(item)}
                  hitSlop={8}
                  style={styles.iconButton}
                  disabled={isDeleting}
                >
                  <Ionicons name="trash-outline" size={20} color="#DC2626" />
                </TouchableOpacity>
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFF" },
  container: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 480 : undefined,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 20,
  },
  periodToggle: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  periodButtonActive: {
    backgroundColor: "#FFF",
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  periodButtonTextActive: {
    color: "#0F172A",
  },
  totalCard: {
    backgroundColor: "#F1F5F9",
    borderRadius: 24,
    paddingVertical: 24,
    alignItems: "center",
    marginBottom: 20,
  },
  totalValue: { fontSize: 34, fontWeight: "700", color: "#0F172A" },
  totalLabel: { fontSize: 13, color: "#64748B", marginTop: 4 },
  errorText: {
    color: "#DC2626",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
  },
  loader: { marginTop: 40 },
  list: { paddingBottom: 40 },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  sessionInfo: { flex: 1 },
  sessionDate: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  sessionHours: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  iconButton: {
    paddingHorizontal: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 40,
  },
});
