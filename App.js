import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ChatModal from './components/ChatModal'; // Certifique-se de que o arquivo existe nessa pasta

export default function App() {
  // 1. Estados dentro da função
  const [modalVisible, setModalVisible] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // 2. Função de envio dentro da função
  const handleBotSend = async (texto) => {
    setEnviando(true);
    try {
      const res = await fetch('https://lazuli-bot-a6apgpa5bqcvg6bf.brazilsouth-01.azurewebsites.net/recomendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensagem: texto })
      });
      
      if (res.ok) {
        Alert.alert("Sucesso", "Recomendação enviada!");
      } else {
        Alert.alert("Erro", "Falha ao enviar.");
      }
    } catch (error) {
      Alert.alert("Erro", "Erro de conexão.");
    } finally {
      setEnviando(false);
      setModalVisible(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text>Open up App.js to start working on your app!</Text>
      <StatusBar style="auto" />

      {/* 3. Botão dentro do retorno (JSX) */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="chatbubble-ellipses" size={28} color="#fff" />
      </TouchableOpacity>

      {/* 4. Componente Modal */}
      <ChatModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)} 
        onSend={handleBotSend} 
        loading={enviando}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#2c2f38',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    zIndex: 999,
  },
});