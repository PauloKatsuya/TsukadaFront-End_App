import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView, 
  Alert, 
  ActivityIndicator,
  Image 
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function EditarProdutoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams(); 

  // Pega o ID do produto vindo do card da Home
  const idProduto = params.id;

  // Estados preenchidos instantaneamente com os dados trazidos da Home
  const [nome, setNome] = useState(params.nome ? String(params.nome) : '');
  const [marca, setMarca] = useState(params.marca ? String(params.marca) : '');
  const [preco, setPreco] = useState(params.preco ? String(params.preco) : '');
  const [estoque, setEstoque] = useState(params.estoque ? String(params.estoque) : '');
  const [categoria, setCategoria] = useState(params.categoria ? String(params.categoria) : '');
  const [imagemUrl, setImagemUrl] = useState<string | null>(params.imagem ? String(params.imagem) : null);

  const [salvando, setSalvando] = useState(false);

  // Função para trocar a foto do produto
  const escolherImagem = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert("Permissão necessária", "Precisamos de acesso às suas fotos para alterar a imagem.");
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

  // Envia as alterações para o backend usando PUT na mesma URL do cadastro
  const handleSalvarAlteracoes = async () => {
    if (!nome || !preco || !estoque || !categoria) {
      Alert.alert("Campos obrigatórios", "Nome, Categoria, Preço e Estoque são obrigatórios.");
      return;
    }

    setSalvando(true);

    try {
      const dadosAtualizados = {
        nome: nome.trim(),
        marca: marca.trim(),
        preco: parseFloat(preco.replace(',', '.')),
        estoque: parseInt(estoque),
        categoria: categoria.trim(),
        imagem_url: imagemUrl || '', 
      };

      // 🛠️ REMOVIDA A BARRA FINAL PARA CASAR EXATAMENTE COM A ROTA <str:pk> DO DJANGO URLS
      const urlEdicao = `https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/produtos/${idProduto}`;

      const response = await fetch(urlEdicao, {
        method: 'PUT', // Chama o método def put() que criamos na sua View do Django
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(dadosAtualizados),
      });

      if (response.ok) {
        Alert.alert("Sucesso", "Produto atualizado com sucesso!");
        router.replace('/'); // Volta para a página inicial atualizada
      } else {
        const erroData = await response.json();
        Alert.alert("Erro ao Salvar", erroData.erro || "Não foi possível salvar as alterações.");
      }
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);
      Alert.alert("Falha no Sistema", "Erro de conexão ao salvar as alterações na Azure.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#f1c40f" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Produto</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Escolha de Imagem */}
        <TouchableOpacity style={styles.imagePicker} onPress={escolherImagem} activeOpacity={0.8}>
          {imagemUrl ? (
            <Image source={{ uri: imagemUrl }} style={styles.previewImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="camera-outline" size={40} color="#666" />
              <Text style={styles.imagePlaceholderText}>Alterar Foto do Produto</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Inputs de Formulário */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nome do Produto *</Text>
          <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholder="Ex: Martelo Poderoso" placeholderTextColor="#999" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Marca</Text>
          <TextInput style={styles.input} value={marca} onChangeText={setMarca} placeholder="Ex: Votoran" placeholderTextColor="#999" />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>Preço (R$) *</Text>
            <TextInput style={styles.input} value={preco} onChangeText={setPreco} keyboardType="numeric" placeholder="0,00" placeholderTextColor="#999" />
          </View>

          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>Quantidade em Estoque *</Text>
            <TextInput style={styles.input} value={estoque} onChangeText={setEstoque} keyboardType="numeric" placeholder="0" placeholderTextColor="#999" />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Categoria *</Text>
          <TextInput style={styles.input} value={categoria} onChangeText={setCategoria} placeholder="Ex: Ferramentas" placeholderTextColor="#999" />
        </View>

        {/* Botão para Salvar */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSalvarAlteracoes} disabled={salvando}>
          {salvando ? (
            <ActivityIndicator color="#2c2f38" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color="#2c2f38" style={{ marginRight: 8 }} />
              <Text style={styles.saveButtonText}>SALVAR ALTERAÇÕES</Text>
            </>
          )}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.1)' },
  headerTitle: { color: '#f1c40f', fontSize: 20, fontWeight: 'bold' },
  scrollContent: { padding: 25 },
  imagePicker: { width: '100%', height: 200, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 15, borderWidth: 1, borderColor: 'rgba(241, 196, 15, 0.3)', marginBottom: 25, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  imagePlaceholder: { alignItems: 'center' },
  imagePlaceholderText: { color: '#999', marginTop: 10, fontSize: 14 },
  inputGroup: { marginBottom: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: 'white', marginBottom: 8, fontWeight: '600', fontSize: 14 },
  input: { backgroundColor: 'white', borderRadius: 10, padding: 12, fontSize: 16, color: '#333' },
  saveButton: { backgroundColor: '#f1c40f', padding: 18, borderRadius: 12, marginTop: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  saveButtonText: { color: '#2c2f38', fontWeight: 'bold', fontSize: 16 }
});