import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, SafeAreaView, Image, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function AdicionarProduto() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<string | null>(null);

  // Estados dos campos mapeados exatamente como a API Django espera
  const [nome, setNome] = useState('');
  const [marca, setMarca] = useState('');
  const [preco, setPreco] = useState('');
  const [estoque, setEstoque] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');

  // CONFIGURAÇÃO DA AZURE CORRIGIDA COM OS SEUS DADOS REAIS
  const AZURE_SAS_URL = "https://tsukadastorage.blob.core.windows.net/fotos-produtos";
  const AZURE_SAS_TOKEN = "?sp=racw&st=2026-05-20T14:49:55Z&se=2026-06-10T23:04:55Z&spr=https&sv=2026-02-06&sr=c&sig=krfF1VmBjf6uHWMOEQNMf9eIW1X3YV6piMwmTVVrZNY%3D";

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7, // Comprime um pouco para o upload ir mais rápido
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
    let urlFinalDaImagem = '';

    try {
      // 1. SE HOUVER IMAGEM, FAZ O UPLOAD DIRETO PARA A AZURE VIA FETCH (BLOB)
      if (image) {
        // Converte a URI da imagem do navegador em um arquivo binário puro (Blob)
        const responseBlob = await fetch(image);
        const blobData = await responseBlob.blob();

        // Cria um nome de arquivo único para evitar sobrescrever fotos antigas
        const nomeArquivo = `${Date.now()}-${image.split('/').pop() || 'produto.jpg'}`;
        
        // Monta a URL completa de upload exigida pela API REST da Azure
        const urlUploadAzure = `${AZURE_SAS_URL}/${nomeArquivo}${AZURE_SAS_TOKEN}`;

        // Faz o upload direto via PUT HTTP para a Azure Storage
        const uploadAzureResponse = await fetch(urlUploadAzure, {
          method: 'PUT',
          headers: {
            'x-ms-blob-type': 'BlockBlob', // Cabeçalho obrigatório da Azure para arquivos comuns
            'Content-Type': blobData.type || 'image/jpeg',
          },
          body: blobData, // Envia o binário puro, sem FormData
        });

        if (!uploadAzureResponse.ok) {
          throw new Error(`Erro ao subir para Azure: ${uploadAzureResponse.statusText}`);
        }

        // Guarda a URL pública da imagem que acabou de ser salva
        urlFinalDaImagem = `${AZURE_SAS_URL}/${nomeArquivo}`;
        console.log("Imagem salva na Azure com sucesso! URL:", urlFinalDaImagem);
      }

      // 2. MONTA O PAYLOAD JSON LIMPO PARA O DJANGO
      const produtoPayload = {
        nome: nome,
        marca: marca || 'Genérico',
        preco: preco ? parseFloat(preco.replace(',', '.')) : 0,
        estoque: estoque ? parseInt(estoque, 10) : 0,
        categoria: categoria,
        descricao: descricao,
        imagem_url: urlFinalDaImagem, // Passa a string da URL aqui
        tags: []
      };

      // 3. ENVIA APENAS TEXTO/JSON PARA O DJANGO
      const urlAPI = 'https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/produtos/novo';

      console.log("Disparando POST para:", urlAPI); // Para vocês verem no terminal do Expo sem erro

      const response = await fetch(urlAPI, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(produtoPayload),
      });

      if (response.status === 405) {
        Alert.alert("Erro de Configuração (405)", "O servidor recusou o método POST. Verifique as rotas do Django.");
        setLoading(false);
        return;
      }

      const data = await response.json();

      if (response.ok || response.status === 201) {
        Alert.alert("Sucesso", "Produto salvo com sucesso!");
        router.push('/painel');
      } else {
        Alert.alert("Erro na API", data.erro || "Falha ao registrar produto.");
      }
    } catch (error: any) {
      console.error(error);
      Alert.alert("Erro de Processamento", error.message || "Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/painel')}>
          <Ionicons name="arrow-back" size={28} color="#f1c40f" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Novo Produto</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.previewImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera-outline" size={40} color="#666" />
              <Text style={styles.imageText}>Adicionar Foto (Direto para Azure)</Text>
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.label}>Nome do Produto *</Text>
        <TextInput style={styles.input} placeholder="Ex: Cimento CP-II 50kg" placeholderTextColor="#999" value={nome} onChangeText={setNome} />

        <Text style={styles.label}>Categoria *</Text>
        <TextInput style={styles.input} placeholder="Ex: Ferramentas, EPI, Hidráulica" placeholderTextColor="#999" value={categoria} onChangeText={setCategoria} />

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={styles.label}>Marca</Text>
            <TextInput style={styles.input} placeholder="Ex: Votoran" placeholderTextColor="#999" value={marca} onChangeText={setMarca} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Preço (R$)</Text>
            <TextInput style={styles.input} placeholder="0.00" keyboardType="numeric" placeholderTextColor="#999" value={preco} onChangeText={setPreco} />
          </View>
        </View>

        <Text style={styles.label}>Quantidade em Estoque</Text>
        <TextInput style={styles.input} placeholder="Ex: 100" keyboardType="numeric" placeholderTextColor="#999" value={estoque} onChangeText={setEstoque} />

        <Text style={styles.label}>Descrição do Produto</Text>
        <TextInput style={[styles.input, { height: 70, textAlignVertical: 'top' }]} placeholder="Detalhes sobre o produto..." placeholderTextColor="#999" multiline value={descricao} onChangeText={setDescricao} />

        <TouchableOpacity style={styles.saveButton} onPress={salvarProduto} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.saveButtonText}>SALVAR PRODUTO</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  form: { padding: 20, paddingBottom: 40 },
  imagePicker: { backgroundColor: 'white', height: 200, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 25, overflow: 'hidden' },
  imagePlaceholder: { alignItems: 'center' },
  imageText: { color: '#666', marginTop: 10, fontWeight: '500' },
  previewImage: { width: '100%', height: '100%' },
  label: { color: 'white', marginBottom: 8, fontWeight: 'bold' },
  input: { backgroundColor: 'white', borderRadius: 10, padding: 12, marginBottom: 20, fontSize: 16, color: '#333' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  saveButton: { backgroundColor: '#2ecc71', padding: 18, borderRadius: 10, alignItems: 'center', marginTop: 10, minHeight: 58, justifyContent: 'center' },
  saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});