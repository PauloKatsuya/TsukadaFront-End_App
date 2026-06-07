import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, SafeAreaView, TouchableOpacity, 
  ScrollView, Image, Modal, TextInput, Alert, ActivityIndicator 
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ExibirProduto() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const { id, nome, marca, preco, estoque, categoria, descricao, imagem } = params;
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [quantidade, setQuantidade] = useState('1');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const verificarLogin = async () => {
      try {
        const token = await AsyncStorage.getItem('@Tsukada:token');
        setIsLoggedIn(!!token);
      } catch (error) {
        console.error("Erro ao verificar login:", error);
      }
    };
    verificarLogin();
  }, []);

  const handleConfirmarReserva = async () => {
    const qtd = parseInt(quantidade);
    if (isNaN(qtd) || qtd <= 0) {
      Alert.alert("Erro", "Insira uma quantidade válida.");
      return;
    }

    if (!id) {
      Alert.alert("Erro", "ID do produto não encontrado.");
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('@Tsukada:token');
      
      // CORREÇÃO: Buscando pela chave correta usada no seu Login.tsx
      const usuarioId = await AsyncStorage.getItem('@Tsukada:localId');

      console.log("Enviando reserva. ProdutoID:", id, "UsuarioID recuperado:", usuarioId);

      if (!usuarioId) {
        Alert.alert("Erro", "Sua sessão expirou. Por favor, faça login novamente.");
        setLoading(false);
        return;
      }

      const response = await fetch(`https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/produtos/${id}/reservar/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          produto_id: id,
          quantidade: qtd,
          usuario_id: usuarioId
        }),
      });

      const data = await response.json();
      console.log("Resposta do Servidor:", data);

      if (response.ok) {
        Alert.alert("Sucesso", "Reserva realizada com sucesso!");
        setModalVisible(false);
      } else {
        Alert.alert("Erro do Servidor", data.erro || "Falha ao realizar reserva.");
      }
    } catch (error) {
      console.error("Erro completo:", error);
      Alert.alert("Erro", "Falha ao conectar com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#f1c40f" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalhes do Produto</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: (imagem as string) || 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=400' }} 
            style={styles.productImage} 
          />
        </View>

        <Text style={styles.title}>{nome}</Text>
        <Text style={styles.brand}>{marca || 'Genérico'}</Text>

        <View style={styles.cardInfo}>
          <View style={styles.row}>
            <View>
              <Text style={styles.label}>Preço</Text>
              <Text style={styles.price}>R$ {preco ? parseFloat(preco as string).toFixed(2).replace('.', ',') : '0,00'}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.label}>Em Estoque</Text>
              <Text style={styles.stock}>{estoque || '0'}</Text>
            </View>
          </View>

          <Text style={styles.label}>Categoria</Text>
          <Text style={styles.infoText}>{categoria || 'N/A'}</Text>

          <Text style={styles.label}>Descrição</Text>
          <Text style={styles.descricaoText}>{descricao || 'Sem descrição.'}</Text>
          
          {isLoggedIn && (
            <TouchableOpacity style={styles.reserveButton} onPress={() => setModalVisible(true)}>
              <Text style={styles.reserveButtonText}>SOLICITAR RESERVA</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Quantidade desejada</Text>
            <TextInput 
              style={styles.modalInput} 
              keyboardType="numeric" 
              value={quantidade} 
              onChangeText={setQuantidade}
              textAlign="center"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalVisible(false)}>
                <Text style={{color: '#333'}}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnConfirmar} onPress={handleConfirmarReserva} disabled={loading}>
                {loading ? <ActivityIndicator color="#2c2f38" /> : <Text style={{fontWeight: 'bold', color: '#2c2f38'}}>Confirmar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20, paddingBottom: 40 },
  imageContainer: { height: 250, borderRadius: 20, marginBottom: 20, overflow: 'hidden', backgroundColor: '#34495e' },
  productImage: { width: '100%', height: '100%' },
  title: { color: '#f1c40f', fontSize: 28, fontWeight: 'bold', marginBottom: 5 },
  brand: { color: '#bdc3c7', fontSize: 16, marginBottom: 20 },
  cardInfo: { backgroundColor: '#34495e', padding: 20, borderRadius: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  label: { color: '#bdc3c7', fontSize: 12, marginBottom: 4 },
  price: { color: '#2ecc71', fontSize: 22, fontWeight: 'bold' },
  stock: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  infoText: { color: 'white', fontSize: 16, marginBottom: 20 },
  descricaoText: { color: 'white', fontSize: 16, lineHeight: 22 },
  reserveButton: { backgroundColor: '#f1c40f', marginTop: 25, padding: 15, borderRadius: 10, alignItems: 'center' },
  reserveButtonText: { color: '#2c2f38', fontWeight: 'bold', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', padding: 25, borderRadius: 20, width: '85%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center', color: '#333' },
  modalInput: { borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 10, marginBottom: 20, fontSize: 18 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  btnCancelar: { padding: 15, flex: 1, alignItems: 'center' },
  btnConfirmar: { padding: 15, flex: 1, alignItems: 'center', backgroundColor: '#f1c40f', borderRadius: 10 }
});