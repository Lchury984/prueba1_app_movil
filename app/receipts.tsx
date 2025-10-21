// app/receipts.tsx o Recibos.tsx
import React, { useState } from "react";
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  Modal, 
  Alert,
  SafeAreaView,
  StatusBar
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useGastos } from "../context/GastosContext";
import { Gasto } from "../types/types";

export default function RecibosScreen() {
  const { gastos, eliminarGasto } = useGastos();
  const [selected, setSelected] = useState<Gasto | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const abrir = (g: Gasto) => { 
    setSelected(g); 
    setModalVisible(true); 
  };
  
  const cerrar = () => { 
    setModalVisible(false); 
    setSelected(null); 
  };

  const onEliminar = (id: string | undefined) => {
    if (!id) return;
    Alert.alert(
      "Eliminar Gasto", 
      "¿Estás seguro de que deseas eliminar este gasto?", 
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Eliminar", 
          style: "destructive", 
          onPress: () => {
            eliminarGasto(id);
            cerrar();
          }
        }
      ]
    );
  };

  // Formatear fecha dd/mm/yyyy a "15 Oct"
  const formatearFecha = (fecha: string): string => {
    const partes = fecha.split('/');
    if (partes.length !== 3) {
      // Si es ISO string, convertir
      const date = new Date(fecha);
      const dia = date.getDate();
      const mes = date.toLocaleString('es-ES', { month: 'short' })
        .replace('.', '')
        .replace(/^\w/, (c) => c.toUpperCase());
      return `${dia} ${mes}`;
    }
    
    const [dia, mes, anio] = partes;
    const date = new Date(parseInt(anio), parseInt(mes) - 1, parseInt(dia));
    const mesNombre = date.toLocaleString('es-ES', { month: 'short' })
      .replace('.', '')
      .replace(/^\w/, (c) => c.toUpperCase());
    return `${dia} ${mesNombre}`;
  };

  // Contar recibos con imagen
  const recibosConImagen = gastos.filter(g => g.reciboUri && g.reciboUri.trim() !== '').length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FB923C" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Galería de Recibos</Text>
        <Text style={styles.headerSubtitle}>{gastos.length} recibos registrados</Text>
      </View>

      {/* Banner de verificación */}
      <View style={styles.bannerContainer}>
        <View style={styles.banner}>
          <Ionicons name="camera-outline" size={20} color="#3B82F6" />
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>Recibos Verificados</Text>
            <Text style={styles.bannerSubtitle}>
              Todos los gastos incluyen foto del recibo para mayor control
            </Text>
          </View>
        </View>
      </View>

      {/* Grid de recibos */}
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {gastos.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No hay recibos</Text>
            <Text style={styles.emptySubtext}>
              Los recibos de tus gastos aparecerán aquí
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {gastos.map(g => (
              <TouchableOpacity 
                key={g.id} 
                style={styles.card} 
                onPress={() => abrir(g)}
                activeOpacity={0.7}
              >
                {/* Imagen del recibo */}
                <View style={styles.imageContainer}>
                  {g.reciboUri && g.reciboUri.trim() !== '' ? (
                    <>
                      <Image 
                        source={{ uri: g.reciboUri }} 
                        style={styles.image}
                        resizeMode="cover"
                      />
                      {/* Icono de zoom */}
                      <View style={styles.zoomIcon}>
                        <Ionicons name="search" size={16} color="white" />
                      </View>
                    </>
                  ) : (
                    <View style={styles.noImage}>
                      <Ionicons name="image-outline" size={40} color="#9CA3AF" />
                      <Text style={styles.noImageText}>Sin imagen</Text>
                    </View>
                  )}
                </View>

                {/* Información del gasto */}
                <View style={styles.cardInfo}>
                  <Text style={styles.cardDescripcion} numberOfLines={1}>
                    {g.descripcion}
                  </Text>
                  <View style={styles.cardFooter}>
                    <Text style={styles.cardFecha}>
                      {formatearFecha(g.fecha)}
                    </Text>
                    <Text style={styles.cardMonto}>${g.monto.toFixed(0)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Contador total */}
        {gastos.length > 0 && (
          <View style={styles.totalContainer}>
            <Text style={styles.totalNumber}>{gastos.length}</Text>
            <Text style={styles.totalLabel}>Total Recibos</Text>
          </View>
        )}
      </ScrollView>

      {/* Modal de detalle */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        onRequestClose={cerrar}
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={cerrar} style={styles.closeButton}>
              <Ionicons name="close" size={28} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Detalle del Recibo</Text>
            <View style={{ width: 28 }} />
          </View>

          {selected && (
            <ScrollView style={styles.modalContent}>
              {/* Imagen grande */}
              {selected.reciboUri && selected.reciboUri.trim() !== '' ? (
                <Image 
                  source={{ uri: selected.reciboUri }} 
                  style={styles.modalImage}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.modalNoImage}>
                  <Ionicons name="image-outline" size={80} color="#9CA3AF" />
                  <Text style={styles.modalNoImageText}>Sin imagen de recibo</Text>
                </View>
              )}

              {/* Información detallada */}
              <View style={styles.detailCard}>
                <Text style={styles.detailDescripcion}>{selected.descripcion}</Text>
                
                <View style={styles.detailRow}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Monto</Text>
                    <Text style={styles.detailMonto}>${selected.monto.toFixed(2)}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Fecha</Text>
                    <Text style={styles.detailValue}>{formatearFecha(selected.fecha)}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Pagado por</Text>
                    <Text style={styles.detailValue}>{selected.quienPago}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Categoría</Text>
                    <Text style={styles.detailValue}>{selected.categoria}</Text>
                  </View>
                </View>

                <View style={styles.detailFullRow}>
                  <Text style={styles.detailLabel}>Participantes</Text>
                  <Text style={styles.detailValue}>
                    {selected.participantes.join(", ")}
                  </Text>
                </View>
              </View>

              {/* Botón eliminar */}
              <TouchableOpacity 
                style={styles.deleteButton} 
                onPress={() => onEliminar(selected.id)}
              >
                <Ionicons name="trash-outline" size={20} color="white" />
                <Text style={styles.deleteButtonText}>Eliminar gasto</Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#FB923C",
    padding: 20,
    paddingTop: 40,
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
  bannerContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  banner: {
    backgroundColor: "#E0F2FE",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#BAE6FD",
  },
  bannerText: {
    marginLeft: 12,
    flex: 1,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C4A6E",
    marginBottom: 2,
  },
  bannerSubtitle: {
    fontSize: 12,
    color: "#075985",
  },
  scrollContent: {
    paddingBottom: 100,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    padding: 16,
    paddingTop: 8,
  },
  card: {
    width: "48%",
    backgroundColor: "white",
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    backgroundColor: "#E5E7EB",
  },
  zoomIcon: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  noImage: {
    width: "100%",
    height: 120,
    backgroundColor: "#F3F4F6",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  noImageText: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 4,
  },
  cardInfo: {
    padding: 12,
  },
  cardDescripcion: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardFecha: {
    fontSize: 12,
    color: "#6B7280",
  },
  cardMonto: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3B82F6",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#999",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#bbb",
    marginTop: 8,
    textAlign: "center",
  },
  totalContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  totalNumber: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#333",
  },
  totalLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "white",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  closeButton: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  modalContent: {
    flex: 1,
  },
  modalImage: {
    width: "100%",
    height: 300,
    backgroundColor: "#F3F4F6",
  },
  modalNoImage: {
    width: "100%",
    height: 300,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  modalNoImageText: {
    fontSize: 16,
    color: "#9CA3AF",
    marginTop: 12,
  },
  detailCard: {
    padding: 16,
  },
  detailDescripcion: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  detailItem: {
    flex: 1,
  },
  detailFullRow: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  detailValue: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  detailMonto: {
    fontSize: 28,
    color: "#3B82F6",
    fontWeight: "bold",
  },
  deleteButton: {
    backgroundColor: "#EF4444",
    margin: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});