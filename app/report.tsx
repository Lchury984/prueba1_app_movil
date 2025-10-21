// app/report.tsx o Reporte.tsx
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useGastos } from "../context/GastosContext";
import { Categoria } from "../types/types";

export default function ReporteScreen() {
  const { gastos } = useGastos();

  // Estados para las fechas del periodo
  const [fechaInicio, setFechaInicio] = useState("01/10/2025");
  const [fechaFin, setFechaFin] = useState("17/10/2025");

  // --- Calcular totales ---
  const total = useMemo(() =>
    gastos.reduce((acc, g) => acc + g.monto, 0),
    [gastos]
  );

  // Calcular días en el periodo
  const calcularDias = () => {
    const [diaI, mesI, anioI] = fechaInicio.split('/');
    const [diaF, mesF, anioF] = fechaFin.split('/');
    const inicio = new Date(parseInt(anioI), parseInt(mesI) - 1, parseInt(diaI));
    const fin = new Date(parseInt(anioF), parseInt(mesF) - 1, parseInt(diaF));
    const dias = Math.ceil((fin.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return dias > 0 ? dias : 1;
  };

  const dias = calcularDias();
  const promedioDia = total / dias;

  // Obtener mes actual
  const mesActual = new Date().toLocaleString('es-ES', {
    month: 'long',
    year: 'numeric'
  }).replace(/^\w/, (c) => c.toUpperCase());

  // --- Gastos por categoría ---
  const gastosPorCategoria = useMemo(() => {
    const categorias: Record<Categoria, number> = {
      "Alimentación": 0,
      "Transporte": 0,
      "Entretenimiento": 0,
      "Vivienda": 0,
      "Salud": 0,
      "Educación": 0,
      "Otros": 0,
    };

    gastos.forEach(g => {
      if (g.categoria) {
        categorias[g.categoria] = (categorias[g.categoria] || 0) + g.monto;
      }
    });

    // Filtrar solo las que tienen monto > 0 y ordenar
    return Object.entries(categorias)
      .filter(([_, monto]) => monto > 0)
      .sort((a, b) => b[1] - a[1]);
  }, [gastos]);

  // Colores para las barras de categorías
  const getCategoriaColor = (categoria: string): string => {
    const colores: Record<string, string> = {
      "Alimentación": "#3B82F6",
      "Transporte": "#F97316",
      "Entretenimiento": "#8B5CF6",
      "Vivienda": "#10B981",
      "Salud": "#EC4899",
      "Educación": "#F59E0B",
      "Otros": "#6B7280",
    };
    return colores[categoria] || "#6B7280";
  };

  // --- Generar PDF ---
  const generarPDF = async () => {
    const categoriasHTML = gastosPorCategoria
      .map(([cat, monto]) => `<li>${cat}: $${monto.toFixed(2)}</li>`)
      .join('');

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #6366F1; }
            .stats { background: #F3F4F6; padding: 15px; border-radius: 8px; margin: 10px 0; }
            .category-list { list-style: none; padding: 0; }
            .category-list li { padding: 8px; background: white; margin: 5px 0; border-left: 4px solid #3B82F6; }
          </style>
        </head>
        <body>
          <h1>Reporte Mensual - ${mesActual}</h1>
          <p><strong>Periodo:</strong> ${fechaInicio} - ${fechaFin}</p>
          
          <div class="stats">
            <h3>Resumen</h3>
            <p><strong>Total Gastos:</strong> $${total.toFixed(2)}</p>
            <p><strong>Promedio por día:</strong> $${promedioDia.toFixed(2)}</p>
            <p><strong>Número de gastos:</strong> ${gastos.length}</p>
          </div>

          <h3>Gastos por Categoría</h3>
          <ul class="category-list">
            ${categoriasHTML}
          </ul>
        </body>
      </html>
    `;

    try {
      const Print = await import("expo-print");
      const Sharing = await import("expo-sharing");
      const { uri } = await Print.printToFileAsync({ html });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      }
    } catch (e) {
      console.warn("Error generando PDF:", e);
    }
  };

  // --- Compartir reporte ---
  const compartirReporte = async () => {
    const mensaje = `📊 Reporte de Gastos - ${mesActual}\n\nTotal: $${total.toFixed(2)}\nPromedio/día: $${promedioDia.toFixed(2)}\nPeriodo: ${fechaInicio} - ${fechaFin}`;

    try {
      const Share = await import("react-native").then(m => m.Share);
      await Share.share({
        message: mensaje,
        title: 'Reporte de Gastos',
      });
    } catch (e) {
      console.warn("Error compartiendo:", e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6366F1" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Reporte Mensual</Text>
          <Text style={styles.headerSubtitle}>{mesActual}</Text>
        </View>

        {/* Estadísticas principales */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Gastos</Text>
            <Text style={styles.statValue}>${total.toFixed(2)}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Promedio/día</Text>
            <Text style={styles.statValue}>${promedioDia.toFixed(2)}</Text>
          </View>
        </View>

        {/* Gastos por Categoría */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gastos por Categoría</Text>

          {gastosPorCategoria.length === 0 ? (
            <View style={styles.emptyCategory}>
              <Text style={styles.emptyCategoryText}>
                No hay gastos registrados
              </Text>
            </View>
          ) : (
            gastosPorCategoria.map(([categoria, monto]) => {
              const porcentaje = total > 0 ? (monto / total) * 100 : 0;
              return (
                <View key={categoria} style={styles.categoryItem}>
                  <View style={styles.categoryHeader}>
                    <Text style={styles.categoryName}>{categoria}</Text>
                    <Text style={styles.categoryMonto}>${monto.toFixed(0)}</Text>
                  </View>
                  <View style={styles.progressBarContainer}>
                    <View
                      style={[
                        styles.progressBar,
                        {
                          width: `${porcentaje}%`,
                          backgroundColor: getCategoriaColor(categoria)
                        }
                      ]}
                    />
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Periodo del Reporte */}
        <View style={styles.section}>
          <View style={styles.periodoHeader}>
            <Ionicons name="calendar-outline" size={20} color="#333" />
            <Text style={[styles.sectionTitle, { marginLeft: 8, marginBottom: 0 }]}>
              Periodo del Reporte
            </Text>

          </View>

          <View style={styles.fechasContainer}>
            <View style={styles.fechaInput}>
              <Text style={styles.fechaLabel}>Desde</Text>
              <View style={styles.fechaBox}>
                <Text style={styles.fechaText}>{fechaInicio}</Text>
                <Ionicons name="calendar" size={20} color="#6B7280" />
              </View>
            </View>

            <View style={styles.fechaInput}>
              <Text style={styles.fechaLabel}>Hasta</Text>
              <View style={styles.fechaBox}>
                <Text style={styles.fechaText}>{fechaFin}</Text>
                <Ionicons name="calendar" size={20} color="#6B7280" />
              </View>
            </View>
          </View>
        </View>

        {/* Botones de acción */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={generarPDF}
            activeOpacity={0.8}
          >
            <Ionicons name="download-outline" size={20} color="white" />
            <Text style={styles.primaryButtonText}>Generar PDF</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={compartirReporte}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>Compartir Reporte</Text>
          </TouchableOpacity>
        </View>

        {/* Espaciado inferior */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#6366F1",
    padding: 20,
    paddingTop: 40,
    paddingBottom: 30,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statLabel: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  section: {
    padding: 16,
    paddingTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  categoryItem: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  categoryMonto: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 4,
  },
  emptyCategory: {
    backgroundColor: "white",
    padding: 32,
    borderRadius: 12,
    alignItems: "center",
  },
  emptyCategoryText: {
    fontSize: 14,
    color: "#999",
  },
  periodoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  fechasContainer: {
    flexDirection: "row",
    gap: 12,
  },
  fechaInput: {
    flex: 1,
  },
  fechaLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 6,
  },
  fechaBox: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fechaText: {
    fontSize: 14,
    color: "#333",
  },
  buttonsContainer: {
    padding: 16,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: "#6366F1",
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  primaryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#6366F1",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#6366F1",
    fontSize: 16,
    fontWeight: "600",
  },
});