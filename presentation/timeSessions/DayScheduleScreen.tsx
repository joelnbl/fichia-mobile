import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuthStore } from "@/application/auth/useAuthStore";
import { useTimeSessionStore } from "@/application/timeSessions/useTimeSessionStore";
import { DeleteDaySessionUseCase } from "@/domain/timeSessions/DeleteDaySessionUseCase";
import { GetDaySessionUseCase } from "@/domain/timeSessions/GetDaySessionUseCase";
import { SaveDaySessionUseCase } from "@/domain/timeSessions/SaveDaySessionUseCase";
import {
  formatLocalDateISO,
  getCurrentTimeString,
} from "@/domain/timeSessions/TimeSessionUtils";
import { SupabaseTimeSessionAdapter } from "@/infrastructure/timeSessions/SupabaseTimeSessionAdapter";

// Misma convención que LoginScreen.tsx: instancias construidas una vez,
// a nivel de módulo, con inyección de dependencias manual.
const timeSessionAdapter = new SupabaseTimeSessionAdapter();
const getDaySessionUseCase = new GetDaySessionUseCase(timeSessionAdapter);
const saveDaySessionUseCase = new SaveDaySessionUseCase(timeSessionAdapter);
const deleteDaySessionUseCase = new DeleteDaySessionUseCase(timeSessionAdapter);

const weekdayLabels = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];
const monthLabels = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

function formatDayLabel(date: Date) {
  const label = `${weekdayLabels[date.getDay()]}, ${date.getDate()} de ${monthLabels[date.getMonth()]}`;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function parseDateIso(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function DayScheduleScreen() {
  const { user } = useAuthStore();
  const { date: dateParam } = useLocalSearchParams<{ date?: string }>();

  const [currentDate, setCurrentDate] = useState(() =>
    dateParam ? parseDateIso(dateParam) : new Date(),
  );

  // Si llegamos aquí de nuevo con otra fecha (p. ej. desde el historial,
  // pulsando "Editar" en otro día) mientras la pantalla sigue montada.
  useEffect(() => {
    if (dateParam) setCurrentDate(parseDateIso(dateParam));
  }, [dateParam]);

  const dateIso = useMemo(() => formatLocalDateISO(currentDate), [currentDate]);

  const {
    session,
    segments,
    isLoading,
    isSaving,
    error,
    load,
    save,
    remove,
    updateSegment,
    addSegment,
    removeSegment,
  } = useTimeSessionStore();

  useEffect(() => {
    if (!user) return;
    void load(() => getDaySessionUseCase.execute(user.id, dateIso));
  }, [dateIso, load, user]);

  const totalMinutes = SaveDaySessionUseCase.computeTotalMinutes(segments);
  const isToday = dateIso === formatLocalDateISO(new Date());

  const goToDay = (offsetDays: number) => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + offsetDays);
      return next;
    });
  };

  const fillCurrentTime = (segmentId: string, field: "start" | "end") => {
    updateSegment(segmentId, field, getCurrentTimeString());
  };

  const handleSave = () => {
    if (!user) return;
    void save(() =>
      saveDaySessionUseCase.execute({
        userId: user.id,
        date: dateIso,
        segments,
        existingSession: session,
      }),
    );
  };

  const handleDelete = () => {
    if (!session) return;
    void remove(() => deleteDaySessionUseCase.execute(session));
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Navegación por día */}
          <View style={styles.dateNav}>
            <TouchableOpacity onPress={() => goToDay(-1)} hitSlop={10}>
              <Ionicons name="chevron-back" size={24} color="#0F172A" />
            </TouchableOpacity>

            <View style={styles.dateNavCenter}>
              <Text style={styles.dateLabel}>
                {formatDayLabel(currentDate)}
              </Text>
              {isToday && <Text style={styles.todayBadge}>Hoy</Text>}
            </View>

            <TouchableOpacity onPress={() => goToDay(1)} hitSlop={10}>
              <Ionicons name="chevron-forward" size={24} color="#0F172A" />
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <ActivityIndicator style={styles.loader} color="#0F172A" />
          ) : (
            <>
              <View style={styles.totalCard}>
                <Text style={styles.totalValue}>
                  {Math.floor(totalMinutes / 60)}h{" "}
                  {(totalMinutes % 60).toString().padStart(2, "0")}m
                </Text>
                <Text style={styles.totalLabel}>
                  {session ? "Jornada registrada" : "Jornada sin guardar"}
                </Text>
              </View>

              <Text style={styles.sectionTitle}>Tramos</Text>

              {segments.map((segment) => (
                <View key={segment.id} style={styles.segmentRow}>
                  <View style={styles.timeField}>
                    <Text style={styles.timeFieldLabel}>Entrada</Text>
                    <View style={styles.timeInputWrapper}>
                      <TextInput
                        style={styles.timeInput}
                        placeholder="--:--"
                        placeholderTextColor="#94A3B8"
                        value={segment.start}
                        onChangeText={(value) =>
                          updateSegment(segment.id, "start", value)
                        }
                        maxLength={5}
                      />
                      <TouchableOpacity
                        onPress={() => fillCurrentTime(segment.id, "start")}
                        hitSlop={8}
                      >
                        <Ionicons
                          name="time-outline"
                          size={18}
                          color="#64748B"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Text style={styles.timeSeparator}>—</Text>

                  <View style={styles.timeField}>
                    <Text style={styles.timeFieldLabel}>Salida</Text>
                    <View style={styles.timeInputWrapper}>
                      <TextInput
                        style={styles.timeInput}
                        placeholder="--:--"
                        placeholderTextColor="#94A3B8"
                        value={segment.end}
                        onChangeText={(value) =>
                          updateSegment(segment.id, "end", value)
                        }
                        maxLength={5}
                      />
                      <TouchableOpacity
                        onPress={() => fillCurrentTime(segment.id, "end")}
                        hitSlop={8}
                      >
                        <Ionicons
                          name="time-outline"
                          size={18}
                          color="#64748B"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {segments.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removeSegment(segment.id)}
                      hitSlop={8}
                      style={styles.removeSegmentButton}
                    >
                      <Ionicons name="close-circle" size={20} color="#DC2626" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              <TouchableOpacity
                style={styles.addSegmentButton}
                onPress={addSegment}
              >
                <Ionicons name="add" size={18} color="#0F172A" />
                <Text style={styles.addSegmentText}>
                  Añadir tramo (turno partido)
                </Text>
              </TouchableOpacity>

              {error && <Text style={styles.errorText}>{error}</Text>}

              <TouchableOpacity
                style={styles.button}
                disabled={isSaving}
                onPress={handleSave}
                activeOpacity={0.85}
              >
                {isSaving ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>Guardar jornada</Text>
                )}
              </TouchableOpacity>

              {session && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  disabled={isSaving}
                  onPress={handleDelete}
                  activeOpacity={0.7}
                >
                  <Text style={styles.deleteButtonText}>Eliminar jornada</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFF" },
  flex: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 480 : undefined,
    alignSelf: "center",
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  dateNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  dateNavCenter: { alignItems: "center" },
  dateLabel: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
  },
  todayBadge: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563EB",
    marginTop: 2,
  },
  loader: { marginTop: 60 },
  totalCard: {
    backgroundColor: "#F1F5F9",
    borderRadius: 24,
    paddingVertical: 24,
    alignItems: "center",
    marginBottom: 24,
  },
  totalValue: { fontSize: 34, fontWeight: "700", color: "#0F172A" },
  totalLabel: { fontSize: 13, color: "#64748B", marginTop: 4 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 14,
  },
  segmentRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 14,
  },
  timeField: { flex: 1 },
  timeFieldLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: "#475569",
    marginBottom: 8,
  },
  timeInputWrapper: {
    height: 52,
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  timeInput: { flex: 1, fontSize: 16, color: "#0F172A" },
  timeSeparator: {
    fontSize: 16,
    color: "#94A3B8",
    marginHorizontal: 10,
    marginBottom: 14,
  },
  removeSegmentButton: { marginLeft: 10, marginBottom: 14 },
  addSegmentButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 24,
  },
  addSegmentText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
    marginLeft: 6,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 16,
  },
  button: {
    height: 58,
    borderRadius: 29,
    backgroundColor: "#0F172A",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: { color: "#FFF", fontSize: 17, fontWeight: "600" },
  deleteButton: { marginTop: 16, alignItems: "center" },
  deleteButtonText: { color: "#DC2626", fontSize: 15, fontWeight: "600" },
});
