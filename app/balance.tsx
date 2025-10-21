// app/balance.tsx
import React, { useMemo } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import { useGastos } from "../context/GastosContext";
import { Persona } from "../types/types";

const PERSONAS: Persona[] = ["Juan", "Maria", "Pedro"];

// Función para obtener color de círculo según la persona
const getPersonaColor = (persona: Persona): string => {
  const colors: Record<Persona, string> = {
    Juan: "#10B981", // verde
    Maria: "#EC4899", // rosa
    Pedro: "#F59E0B", // naranja
  };
  return colors[persona] || "#6B7280";
};

// Función para obtener la inicial
const getInicial = (persona: Persona): string => {
  return persona.charAt(0).toUpperCase();
};

export default function BalanceScreen() {
  const { gastos } = useGastos();

  // Debug: Verificar que hay gastos
  console.log('Total de gastos:', gastos.length);
  console.log('Gastos:', gastos);

  // 1) Suma por persona (lo que cada uno pagó)
  const totalesPorPersona = useMemo(() => {
    const base: Record<Persona, number> = { Juan: 0, Maria: 0, Pedro: 0 };
    gastos.forEach(g => {
      console.log('Procesando gasto:', g.descripcion, 'Quien pagó:', g.quienPago, 'Monto:', g.monto);
      base[g.quienPago] = (base[g.quienPago] || 0) + g.monto;
    });
    console.log('Totales por persona:', base);
    return base;
  }, [gastos]);

  // 2) Calcula cuánto corresponde a cada persona (pro rata por participante)
  const deberiaPagar: Record<Persona, number> = useMemo(() => {
    const base: Record<Persona, number> = { Juan: 0, Maria: 0, Pedro: 0 };
    gastos.forEach(g => {
      // Validar que participantes sea un array válido
      const participantesValidos = Array.isArray(g.participantes) 
        ? g.participantes.filter(p => PERSONAS.includes(p as Persona))
        : [];
      
      if (participantesValidos.length === 0) {
        console.warn('Gasto sin participantes válidos:', g.descripcion);
        return;
      }
      
      const porPersona = g.monto / participantesValidos.length;
      participantesValidos.forEach(p => {
        base[p as Persona] = (base[p as Persona] || 0) + porPersona;
      });
    });
    console.log('Debería pagar:', base);
    return base;
  }, [gastos]);

  // 3) Balance neto: lo que pagó - lo que debería pagar
  const balance: Record<Persona, number> = useMemo(() => {
    const base: Record<Persona, number> = { Juan: 0, Maria: 0, Pedro: 0 };
    PERSONAS.forEach(p => {
      base[p] = (totalesPorPersona[p] || 0) - (deberiaPagar[p] || 0);
    });
    console.log('Balance:', base);
    return base;
  }, [totalesPorPersona, deberiaPagar]);

  // 4) Simplificar deudas
  type Deuda = { de: Persona; a: Persona; monto: number };
  const calcularDeudas = (): Deuda[] => {
    const deudores = PERSONAS.map(p => ({ p, saldo: -balance[p] }))
      .filter(x => x.saldo > 0)
      .sort((a, b) => b.saldo - a.saldo);
    const acreedores = PERSONAS.map(p => ({ p, saldo: balance[p] }))
      .filter(x => x.saldo > 0)
      .sort((a, b) => b.saldo - a.saldo);

    const res: Deuda[] = [];
    let i = 0, j = 0;
    while (i < deudores.length && j < acreedores.length) {
      const debe = deudores[i];
      const recibe = acreedores[j];
      const monto = Math.min(debe.saldo, recibe.saldo);
      res.push({ de: debe.p as Persona, a: recibe.p as Persona, monto: Number(monto.toFixed(2)) });
      debe.saldo -= monto;
      recibe.saldo -= monto;
      if (Math.abs(debe.saldo) < 0.01) i++;
      if (Math.abs(recibe.saldo) < 0.01) j++;
    }
    return res;
  };

  const deudas = calcularDeudas();
  const totalGastado = Object.values(totalesPorPersona).reduce((s, a) => s + a, 0);
  const promedio = totalGastado / PERSONAS.length;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Balance de Cuentas</Text>
        <Text style={styles.headerSubtitle}>¿Quién debe a quién?</Text>
      </View>

      {/* Resumen de Deudas */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionIcon}>💵</Text>
          <Text style={styles.sectionTitle}>Resumen de Deudas</Text>
        </View>

        {deudas.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>¡Todo equilibrado! 🎉</Text>
            <Text style={styles.emptySubtext}>No hay deudas pendientes</Text>
          </View>
        ) : (
          deudas.map((d, idx) => (
            <View key={idx} style={styles.deudaCard}>
              <View style={styles.deudaLeft}>
                <View style={[styles.personaCirculo, { backgroundColor: getPersonaColor(d.de) }]}>
                  <Text style={styles.personaInicial}>{getInicial(d.de)}</Text>
                </View>
                <View style={styles.deudaInfo}>
                  <Text style={styles.deudaNombre}>{d.de}</Text>
                  <Text style={styles.deudaTexto}>debe a {d.a}</Text>
                </View>
              </View>
              <View style={styles.deudaRight}>
                <Text style={styles.deudaMonto}>${d.monto.toFixed(2)}</Text>
                <TouchableOpacity style={styles.pagarButton}>
                  <Text style={styles.pagarButtonText}>Marcar pagado</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Algoritmo de División */}
      <View style={styles.section}>
        <View style={styles.algoritmoCard}>
          <View style={styles.algoritmoHeader}>
            <Text style={styles.algoritmoTitle}>Algoritmo de División</Text>
            <Text style={styles.algoritmoSubtitle}>Método: Simplificación de deudas</Text>
          </View>

          <View style={styles.algoritmoDivider} />

          {/* Gastos por persona */}
          {PERSONAS.map(p => (
            <View key={p} style={styles.algoritmoRow}>
              <Text style={styles.algoritmoLabel}>{p} gastó:</Text>
              <Text style={styles.algoritmoValue}>${totalesPorPersona[p]?.toFixed(2) || "0.00"}</Text>
            </View>
          ))}

          <View style={styles.algoritmoDivider} />

          {/* Promedio */}
          <View style={styles.algoritmoRow}>
            <Text style={styles.algoritmoLabelBold}>Promedio por persona:</Text>
            <Text style={styles.algoritmoValueBold}>${promedio.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* Espaciado inferior */}
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#9333EA",
    padding: 20,
    paddingTop: 60,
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
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  emptyCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#666",
  },
  deudaCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  deudaLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  personaCirculo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  personaInicial: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  deudaInfo: {
    flex: 1,
  },
  deudaNombre: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2,
  },
  deudaTexto: {
    fontSize: 13,
    color: "#666",
  },
  deudaRight: {
    alignItems: "flex-end",
  },
  deudaMonto: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#DC2626",
    marginBottom: 8,
  },
  pagarButton: {
    backgroundColor: "#3B82F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  pagarButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  algoritmoCard: {
    backgroundColor: "#E0F2FE",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  algoritmoHeader: {
    marginBottom: 12,
  },
  algoritmoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0C4A6E",
    marginBottom: 4,
  },
  algoritmoSubtitle: {
    fontSize: 13,
    color: "#075985",
  },
  algoritmoDivider: {
    height: 1,
    backgroundColor: "#BAE6FD",
    marginVertical: 12,
  },
  algoritmoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  algoritmoLabel: {
    fontSize: 14,
    color: "#0C4A6E",
  },
  algoritmoValue: {
    fontSize: 14,
    color: "#0C4A6E",
    fontWeight: "500",
  },
  algoritmoLabelBold: {
    fontSize: 14,
    color: "#0C4A6E",
    fontWeight: "700",
  },
  algoritmoValueBold: {
    fontSize: 14,
    color: "#0C4A6E",
    fontWeight: "700",
  },
});