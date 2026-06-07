import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, SafeAreaView, Image, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage'; // IMPORTANTE

export default function AdicionarProduto() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<string | null>(null);

  const [nome, setNome] = useState('');
  const [marca, setMarca] = useState('');
  const [preco, setPreco] = useState('');
  const [estoque, setEstoque] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');

  const AZURE_SAS_URL = "https://tsukadastorage.blob.core.windows.net/fotos-produtos";
  const AZURE_SAS_TOKEN = "?sp=racw&st=2026-05-20T14:49:55Z&se=2026-06-10T23:04:55Z&spr=https&sv=2026-02-06&sr=c&sig=krfF1VmBjf6uHWMOEQNMf9eIW1X3YV6piMwmTVVrZNY%3D";

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const salvarProduto = async () => {
    if (!nome || !categoria) {
      Alert.alert("Erro", "Nome e Categoria são obrigatórios!");
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('@Tsukada:token');
      let urlFinalDaImagem = '';

      if (image) {
        const responseBlob = await fetch(image);
        const blobData = await responseBlob.blob();
        const nomeArquivo = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
        const urlUploadAzure = `${AZURE_SAS_URL}/${nomeArquivo}${AZURE_SAS_TOKEN}`;

        const uploadAzureResponse = await fetch(urlUploadAzure, {
          method: 'PUT',
          headers: { 'x-ms-blob-type': 'BlockBlob', 'Content-Type': 'image/jpeg' },
          body: blobData,
        });

        if (!uploadAzureResponse.ok) throw new Error("Falha ao subir imagem para Azure");
        urlFinalDaImagem = `${AZURE_SAS_URL}/${nomeArquivo}`;
      }

      const produtoPayload = {
        nome,
        marca: marca || 'Genérico',
        preco: preco ? parseFloat(preco.replace(',', '.')) : 0,
        estoque: estoque ? parseInt(estoque, 10) : 0,
        categoria,
        descricao,
        imagem_url: urlFinalDaImagem,
      };

      const response = await fetch('https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/produtos/novo/', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // ADICIONADO TOKEN
        },
        body: JSON.stringify(produtoPayload),
      });

      const responseText = await response.text();

      if (response.ok) {
        Alert.alert("Sucesso", "Produto cadastrado!");
        router.replace('/painel');
      } else {
        console.log("Erro servidor:", responseText);
        Alert.alert("Erro", "Falha ao registrar produto. Verifique os dados.");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={28} color="#f1c40f" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Novo Produto</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form}>
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {image ? <Image source={{ uri: image }} style={styles.previewImage} /> : (
            <View style={styles.imagePlaceholder}><Ionicons name="camera-outline" size={40} color="#666" /><Text style={styles.imageText}>Adicionar Foto</Text></View>
          )}
        </TouchableOpacity>

        <Text style={styles.label}>Nome do Produto *</Text>
        <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholderTextColor="#777" />

        <Text style={styles.label}>Marca</Text>
        <TextInput style={styles.input} value={marca} onChangeText={setMarca} placeholderTextColor="#777" />

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 20 }}>
            <Text style={styles.label}>Preço (R$)</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={preco} onChangeText={setPreco} placeholderTextColor="#777" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Estoque</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={estoque} onChangeText={setEstoque} placeholderTextColor="#777" />
          </View>
        </View>

        <Text style={styles.label}>Categoria *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
          {['Ferramentas', 'EPI', 'Hidráulica', 'Elétrica', 'Decoração'].map((cat) => (
            <TouchableOpacity key={cat} style={[styles.catBadge, categoria === cat && styles.catBadgeActive]} onPress={() => setCategoria(cat)}>
              <Text style={[styles.catText, categoria === cat && styles.catTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.label}>Descrição</Text>
        <TextInput style={[styles.input, { height: 80 }]} multiline value={descricao} onChangeText={setDescricao} placeholderTextColor="#777" />

        <TouchableOpacity style={styles.saveButton} onPress={salvarProduto} disabled={loading}>
          {loading ? <ActivityIndicator color="#2c2f38" /> : <Text style={styles.saveButtonText}>SALVAR PRODUTO</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  headerTitle: { color: '#f1c40f', fontSize: 20, fontWeight: 'bold' },
  form: { padding: 20, paddingBottom: 40 },
  imagePicker: { backgroundColor: 'transparent', height: 200, borderRadius: 15, borderWidth: 1, borderColor: '#f1c40f', justifyContent: 'center', alignItems: 'center', marginBottom: 25, overflow: 'hidden' },
  previewImage: { width: '100%', height: '100%' },
  imagePlaceholder: { alignItems: 'center' },
  imageText: { color: '#999', marginTop: 10 },
  label: { color: '#f1c40f', marginBottom: 5, fontSize: 12, fontWeight: 'bold' },
  input: { backgroundColor: 'transparent', borderBottomWidth: 1.5, borderBottomColor: '#f1c40f', color: 'white', fontSize: 16, paddingVertical: 8, marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  catBadge: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: 'transparent', borderWidth: 1, borderColor: '#f1c40f', marginRight: 10 },
  catBadgeActive: { backgroundColor: '#f1c40f' },
  catText: { color: '#f1c40f', fontSize: 14, fontWeight: '600' },
  catTextActive: { color: '#2c2f38', fontWeight: 'bold' },
  saveButton: { backgroundColor: '#f1c40f', padding: 18, borderRadius: 12, marginTop: 15, alignItems: 'center' },
  saveButtonText: { color: '#2c2f38', fontWeight: 'bold', fontSize: 16 },
});