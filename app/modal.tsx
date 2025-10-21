// FormGasto.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, Image } from 'react-native';
import { Persona, Gasto, Categoria } from '../types/types';  // <-- asegúrate de importar “Categoria”
import { useGastos } from '../context/GastosContext';
import * as ImagePicker from 'expo-image-picker';

const participantesOpciones: Persona[] = ['Juan', 'Maria', 'Pedro'];
const categoriasDisponibles: Categoria[] = ['Alimentación', 'Transporte', 'Entretenimiento', 'Otros'];  // <-- usar tipo Categoria

export default function FormGasto({ cerrar }: { cerrar: () => void }) {
  const { agregarGasto } = useGastos();

  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState<Categoria | ''>('');  // <-- tipo correcto, permite ‘’ al inicio
  const [monto, setMonto] = useState('');
  const [quienPago, setQuienPago] = useState<Persona>('Juan');
  const [participantes, setParticipantes] = useState<Persona[]>(['Juan']);
  const [reciboUri, setReciboUri] = useState<string>('');

  const seleccionarFoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Permiso de cámara es necesario.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7, base64: false });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setReciboUri(result.assets[0].uri);
    } else {
      Alert.alert('Operación cancelada', 'No se seleccionó una foto del recibo.');
    }
  };

  const guardar = () => {
    if (!descripcion.trim()) {
      Alert.alert('Error', 'La descripción es obligatoria');
      return;
    }
    if (!categoria) {
      Alert.alert('Error', 'La categoría es obligatoria');
      return;
    }
    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0) {
      Alert.alert('Error', 'El monto debe ser mayor que 0');
      return;
    }
    if (!reciboUri) {
      Alert.alert('Error', 'La foto del recibo es obligatoria');
      return;
    }
    const nuevo: Gasto = {
      id: Date.now().toString(),
      descripcion,
      categoria,       // <-- valor con tipo Categoria
      monto: montoNum,
      quienPago,
      participantes,
      reciboUri,
      fecha: new Date().toISOString(),
    };
    agregarGasto(nuevo);
    cerrar();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Descripción</Text>
      <TextInput style={styles.input} value={descripcion} onChangeText={setDescripcion} />

      <Text style={styles.label}>Categoría</Text>
      <View style={styles.row}>
        {categoriasDisponibles.map(c => (
          <TouchableOpacity
            key={c}
            onPress={() => setCategoria(c)}
            style={[styles.option, categoria === c && styles.selectedOption]}
          >
            <Text style={categoria === c ? { color: 'white' } : {}}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Monto (USD)</Text>
      <TextInput style={styles.input} value={monto} onChangeText={setMonto} keyboardType="numeric" />

      <Text style={styles.label}>Quién pagó</Text>
      <View style={styles.row}>
        {participantesOpciones.map(p => (
          <TouchableOpacity
            key={p}
            onPress={() => setQuienPago(p)}
            style={[styles.option, quienPago === p && styles.selectedOption]}
          >
            <Text style={quienPago === p ? { color: 'white' } : {}}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Participantes</Text>
      <View style={styles.row}>
        {participantesOpciones.map(p => (
          <TouchableOpacity
            key={p}
            onPress={() => {
              setParticipantes(prev =>
                prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
              );
            }}
            style={[styles.option, participantes.includes(p) && styles.selectedOption]}
          >
            <Text style={participantes.includes(p) ? { color: 'white' } : {}}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>
        Foto del recibo <Text style={{ color: 'red' }}>(Obligatorio)</Text>
      </Text>
      <TouchableOpacity style={styles.recuadroFoto} onPress={seleccionarFoto}>
        {reciboUri ? (
          <Image source={{ uri: reciboUri }} style={styles.imagenRecibo} />
        ) : (
          <Text style={styles.textoCamara}>📷 Tomar foto del recibo</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.botonGuardar} onPress={guardar}>
        <Text style={styles.textoBoton}>Guardar gasto con recibo</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: 'white', borderRadius: 15 },
  label: { marginTop: 15, fontSize: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginTop: 5, borderRadius: 8 },
  row: { flexDirection: 'row', marginTop: 10 },
  option: { padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginRight: 10 },
  selectedOption: { backgroundColor: '#007aff', borderColor: '#007aff' },
  recuadroFoto: {
    marginTop: 10,
    height: 150,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  textoCamara: { color: '#999' },
  imagenRecibo: { width: '100%', height: '100%', borderRadius: 8 },
  botonGuardar: { marginTop: 30, backgroundColor: '#007aff', padding: 15, borderRadius: 8, alignItems: 'center' },
  textoBoton: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});
