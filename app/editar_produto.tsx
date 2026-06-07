import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, SafeAreaView, 
  ScrollView, Alert, ActivityIndicator, Image 
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function EditarProdutoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams(); 

  const idProduto = params.id;

  const [nome, setNome] = useState(params.nome ? String(params.nome) : '');
  const [marca, setMarca] = useState(params.marca ? String(params.marca) : '');
  const [preco, setPreco] = useState(params.preco ? String(params.preco) : '');
  const [estoque, setEstoque] = useState(params.estoque ? String(params.estoque) : '');
  const [categoria, setCategoria] = useState(params.categoria ? String(params.categoria) : '');
  const [descricao, setDescricao] = useState(params.descricao ? String(params.descricao) : '');
  const [imagemUrl, setImagemUrl] = useState<string | null>(params.imagem ? String(params.imagem) : null);

  const [salvando, setSalvando] = useState(false);

  const AZURE_SAS_URL = "https://tsukadastorage.blob.core.windows.net/fotos-produtos";
  const AZURE_SAS_TOKEN = "?sp=racw&st=2026-05-20T14:49:55Z&se=2026-06-10T23:04:55Z&spr=https&sv=2026-02-06&sr=c&sig=krfF1VmBjf6uHWMOEQNMf9eIW1X3YV6piMwmTVVrZNY%3D";

  const escolherImagem = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert("Permissão necessária", "Precisamos de acesso às fotos para alterar a imagem.");
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setImagemUrl(resultado.assets[0].uri);
    }
  };

  const handleSalvarAlteracoes = async () => {
    if (!nome || !preco || !estoque || !categoria) {
      Alert.alert("Campos obrigatórios", "Nome, Categoria, Preço e Estoque são obrigatórios.");
      return;
    }

    if (!idProduto) {
      Alert.alert("Erro", "ID do produto não identificado.");
      return;
    }

    setSalvando(true);
    let urlFinalDaImagem = imagemUrl;

    try {
      // Upload de Imagem para Azure
      if (imagemUrl && (imagemUrl.startsWith('file://') || imagemUrl.startsWith('blob:'))) {
        const responseBlob = await fetch(imagemUrl);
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

      const dadosAtualizados = {
        nome: nome.trim(),
        marca: marca.trim(),
        preco: parseFloat(String(preco).replace(',', '.')),
        estoque: parseInt(estoque),
        categoria: categoria.trim(),
        descricao: descricao.trim(),
        imagem_url: urlFinalDaImagem || '', 
      };

      // Chamada da API com barra final "/"
      const urlApi = `https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/produtos/${idProduto}/`;
      
      const response = await fetch(urlApi, {
        method: 'PUT', 
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(dadosAtualizados),
      });

      const responseText = await response.text();
      
      if (response.ok) {
        Alert.alert("Sucesso", "Produto atualizado!");
        router.replace('/'); 
      } else {
        console.log("Erro do servidor:", responseText);
        Alert.alert("Erro ao salvar", `Servidor retornou: ${response.status}`);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível processar a atualização.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={28} color="#f1c40f" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Produto</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.imagePicker} onPress={escolherImagem}>
          {imagemUrl ? <Image source={{ uri: imagemUrl }} style={styles.previewImage} /> : (
            <View style={styles.imagePlaceholder}><Ionicons name="camera-outline" size={40} color="#666" /><Text style={styles.imagePlaceholderText}>Alterar Foto</Text></View>
          )}
        </TouchableOpacity>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nome do Produto *</Text>
          <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholderTextColor="#777" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Marca</Text>
          <TextInput style={styles.input} value={marca} onChangeText={setMarca} placeholderTextColor="#777" />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 20 }]}>
            <Text style={styles.label}>Preço (R$) *</Text>
            <TextInput style={styles.input} value={preco} onChangeText={setPreco} keyboardType="numeric" placeholderTextColor="#777" />
          </View>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>Estoque *</Text>
            <TextInput style={styles.input} value={estoque} onChangeText={setEstoque} keyboardType="numeric" placeholderTextColor="#777" />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Categoria *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
            {['Ferramentas', 'EPI', 'Hidráulica', 'Elétrica', 'Decoração'].map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catBadge, categoria === cat && styles.catBadgeActive]}
                onPress={() => setCategoria(cat)}
              >
                <Text style={[styles.catText, categoria === cat && styles.catTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Descrição</Text>
          <TextInput style={[styles.input, { height: 80 }]} value={descricao} onChangeText={setDescricao} multiline placeholderTextColor="#777" />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSalvarAlteracoes} disabled={salvando}>
          {salvando ? <ActivityIndicator color="#2c2f38" /> : <Text style={styles.saveButtonText}>SALVAR ALTERAÇÕES</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  headerTitle: { color: '#f1c40f', fontSize: 20, fontWeight: 'bold' },
  scrollContent: { padding: 25 },
  imagePicker: { width: '100%', height: 200, backgroundColor: 'transparent', borderRadius: 15, borderWidth: 1, borderColor: '#f1c40f', marginBottom: 25, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  previewImage: { width: '100%', height: '100%' },
  imagePlaceholder: { alignItems: 'center' },
  imagePlaceholderText: { color: '#999', marginTop: 10 },
  inputGroup: { marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: '#f1c40f', marginBottom: 5, fontSize: 12, fontWeight: 'bold' },
  input: { backgroundColor: 'transparent', borderBottomWidth: 1.5, borderBottomColor: '#f1c40f', color: 'white', fontSize: 16, paddingVertical: 8 },
  catBadge: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: 'transparent', borderWidth: 1, borderColor: '#f1c40f', marginRight: 10 },
  catBadgeActive: { backgroundColor: '#f1c40f' },
  catText: { color: '#f1c40f', fontSize: 14, fontWeight: '600' },
  catTextActive: { color: '#2c2f38', fontWeight: 'bold' },
  saveButton: { backgroundColor: '#f1c40f', padding: 18, borderRadius: 12, marginTop: 15, alignItems: 'center' },
  saveButtonText: { color: '#2c2f38', fontWeight: 'bold', fontSize: 16 }
});