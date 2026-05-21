import React from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

export default function ChatModal({ visible, onClose, onSend, loading }) {
  const [texto, setTexto] = React.useState('');

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.title}>Como posso te ajudar?</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Digite sua dúvida..." 
            value={texto} 
            onChangeText={setTexto}
          />
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={onClose}>
              <Text>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.btn, styles.btnSend]} 
              onPress={() => { onSend(texto); setTexto(''); }}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Enviar</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  content: { backgroundColor: 'white', padding: 20, borderRadius: 20 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 15, marginBottom: 15 },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: { padding: 15, borderRadius: 10, width: '48%', alignItems: 'center' },
  btnCancel: { backgroundColor: '#eee' },
  btnSend: { backgroundColor: '#f1c40f' },
  btnText: { fontWeight: 'bold', color: '#2c2f38' }
});