// app/start.tsx o Inicio.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGastos } from '../context/GastosContext';
import { Gasto, Persona } from '../types/types';
import FormGasto from './modal';
import Modal from 'react-native-modal';

export default function Inicio() {
  const { gastos } = useGastos();
  const [modalVisible, setModalVisible] = useState(false);

  // Calcular total de gastos
  const totalGastos = gastos.reduce((acc, gasto) => acc + gasto.monto, 0);

  // Obtener mes actual
  const mesActual = new Date().toLocaleString('es-ES', {
    month: 'long',
    year: 'numeric'
  }).replace(/^\w/, (c) => c.toUpperCase());

  // Función para obtener las iniciales de quien pagó y los participantes
  const obtenerIniciales = (quienPago: Persona, participantes: Persona[]): string[] => {
    // Mostrar solo quien pagó y los participantes
    const personas = [quienPago, ...participantes];
    const personasUnicas = Array.from(new Set(personas)); // Eliminar duplicados

    return personasUnicas.map(persona => persona.charAt(0).toUpperCase());
  };

  // Función para devolver solo la fecha
  const formatearFecha = (fecha: string | Date): string => {
  const date = new Date(fecha); // acepta Date o string ISO
  if (isNaN(date.getTime())) return String(fecha); // evita error si no es válida

  const dia = date.getDate();
  const mesNombre = date
    .toLocaleString('es-ES', { month: 'short' })
    .replace('.', '')
    .replace(/^\w/, c => c.toUpperCase());

  return `${dia} ${mesNombre}`;
};


  // Renderizar cada item de gasto
  const renderGastoItem = ({ item }: { item: Gasto }) => {
    const iniciales = obtenerIniciales(item.quienPago, item.participantes);
    const fecha = formatearFecha(item.fecha);
    const tieneRecibo = item.reciboUri && item.reciboUri.trim() !== '';

    return (
      <View style={styles.gastoCard}>
        {/* Parte superior: Descripción y Monto */}
        <View style={styles.gastoHeader}>
          <Text style={styles.gastoDescripcion} numberOfLines={1}>
            {item.descripcion}
          </Text>
          <Text style={styles.gastoMonto}>
            ${item.monto.toFixed(2)}
          </Text>
        </View>

        {/* Parte inferior: Detalles */}
        <View style={styles.gastoDetalles}>
          {/* Izquierda: Quien pagó (con iniciales de todos) */}
          <View style={styles.pagadoresContainer}>
            <Text style={styles.pagadoPorTexto}>Pagado por {item.quienPago}</Text>
            <View style={styles.inicialesContainer}>
              {iniciales.map((inicial, index) => (
                <View key={index} style={styles.inicialCirculo}>
                  <Text style={styles.inicialTexto}>{inicial}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Derecha: Fecha y verificación */}
          <View style={styles.fechaContainer}>
            <Text style={styles.fechaTexto}>{fecha}</Text>
            {tieneRecibo && (
              <View style={styles.verificadoContainer}>
                <Ionicons name="receipt-outline" size={14} color="#22c55e" />
                <Text style={styles.verificadoTexto}>Recibo verificado</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4169e1" />

      {/* Encabezado estilo tarjeta */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Gastos Compartidos</Text>
          <Ionicons name="people-outline" size={24} color="white" />
        </View>
        <Text style={styles.totalGastado}>Total gastado</Text>
        <Text style={styles.headerTotal}>
          ${totalGastos.toFixed(2)}
        </Text>
        <Text style={styles.headerMes}>{mesActual}</Text>
      </View>

      {/* Sección de gastos */}
      <View style={styles.gastosSeccion}>
        <Text style={styles.gastosTitle}>GASTOS</Text>

        <FlatList
          data={gastos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.gastosLista}
          renderItem={renderGastoItem}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>No hay gastos registrados</Text>
              <Text style={styles.emptySubtext}>
                Presiona el botón + para agregar uno
              </Text>
            </View>
          }
        />
      </View>

      {/* Botón flotante para agregar gasto */}
      <TouchableOpacity
        style={styles.botonFlotante}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>

      {/* Modal para agregar gasto */}
      <Modal
        isVisible={modalVisible}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        backdropOpacity={0.5}
        onBackdropPress={() => setModalVisible(false)}
        onBackButtonPress={() => setModalVisible(false)}
        style={styles.modal}
      >
        <View style={styles.modalContenido}>
          <FormGasto cerrar={() => setModalVisible(false)} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4169e1',
    padding: 20,
    paddingTop: 40,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  totalGastado: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 5,
  },
  headerTotal: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  headerMes: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  gastosSeccion: {
    flex: 1,
    padding: 20,
  },
  gastosTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  gastosLista: {
    paddingBottom: 100,
  },
  gastoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  gastoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  gastoDescripcion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  gastoMonto: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  gastoDetalles: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  pagadoresContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pagadoPorTexto: {
    fontSize: 13,
    color: '#666',
    marginRight: 6,
  },
  inicialesContainer: {
    flexDirection: 'row',
  },
  inicialCirculo: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4169e1',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  inicialTexto: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  fechaContainer: {
    alignItems: 'flex-end',
  },
  fechaTexto: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  verificadoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verificadoTexto: {
    fontSize: 12,
    color: '#22c55e',
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    marginTop: 8,
  },
  botonFlotante: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#4169e1',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  },
  modalContenido: {
    backgroundColor: 'white',
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    padding: 20,
  },
});