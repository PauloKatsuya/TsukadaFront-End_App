import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Modal,
  FlatList, 
  Image, 
  TextInput, 
  SafeAreaView, 
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,

} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import ChatModal from '../components/Modal'; // Ajuste o caminho conforme necessário
import AsyncStorage from '@react-native-async-storage/async-storage';

const IMAGEM_PADRAO = 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=400';

const ProductCard = ({ item, isAdmin, onEdit }) => (
  <View style={styles.card}>
    <View style={styles.imageContainer}>
      <Image 
        source={{ uri: item.imagem_url || item.imagem || IMAGEM_PADRAO }} 
        style={styles.productImage} 
        resizeMode="cover" 
      />
      {isAdmin && (
        <TouchableOpacity 
          style={styles.editBadgeButton} 
          onPress={() => onEdit(item)} 
          activeOpacity={0.7}
        >
          <Ionicons name="pencil" size={16} color="#2c2f38" />
        </TouchableOpacity>
      )}
    </View>

    <Text style={styles.productTitle} numberOfLines={2}>{item.nome}</Text>
    <Text style={styles.productBrand}>{item.marca || 'Genérico'}</Text>
    
    <View style={styles.infoRow}>
      <View>
        <Text style={styles.label}>Preço</Text>
        <Text style={styles.price}>R$ {parseFloat(item.preco || 0).toFixed(2).replace('.', ',')}</Text>
      </View>
      <View style={{ alignItems: 'center' }}>
        <Text style={styles.label}>Em estoque</Text>
        <Text style={[styles.stock, { color: parseInt(item.estoque || 0) < 10 ? '#f39c12' : '#2ecc71' }]}>
          {item.estoque || 0}
        </Text>
      </View>
    </View>
  </View>
);

const ContactForm = () => (
  <View style={styles.contactContainer}>
    <Text style={styles.contactTitle}>Fale Conosco</Text>
    <TextInput style={styles.contactInput} placeholder="Nome" placeholderTextColor="#999" />
    <TextInput style={styles.contactInput} placeholder="E-mail" placeholderTextColor="#999" keyboardType="email-address" />
    <TextInput style={styles.contactInput} placeholder="Telefone" placeholderTextColor="#999" keyboardType="phone-pad" />
    <TextInput 
      style={[styles.contactInput, { height: 80, textAlignVertical: 'top' }]} 
      placeholder="Assunto" 
      placeholderTextColor="#999" 
      multiline 
    />
    <TouchableOpacity style={styles.sendButton} onPress={() => Alert.alert("Sucesso", "Mensagem enviada!")}>
      <Text style={styles.sendButtonText}>Enviar Mensagem</Text>
    </TouchableOpacity>
  </View>
);

export default function App() {
  const router = useRouter();
  const [busca, setBusca] = useState('');
  const [categoriaSel, setCategoriaSel] = useState('Todas');
  const [precoMin, setPrecoMin] = useState('');
  const [precoMax, setPrecoMax] = useState('');
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [textoBot, setTextoBot] = useState('');

  const categorias = ['Todas', 'Ferramentas', 'EPI', 'Hidráulica', 'Elétrica', 'Decoração'];

  useFocusEffect(
    useCallback(() => {
      const verificarPermissao = async () => {
        try {
          const tipoUsuario = await AsyncStorage.getItem('@Tsukada:userType');
          setIsAdmin(tipoUsuario === 'administrador');
        } catch (error) {
          console.error("Erro ao ler tipo de usuário no index:", error);
        }
      };
      verificarPermissao();
    }, [])
  );

  const carregarProdutos = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/produtos/');
      const data = await response.json();
      
      if (response.ok) {
        setProdutos(Array.isArray(data) ? data : data.produtos || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarProdutos();
  }, []);

  const produtosFiltrados = produtos.filter(prod => {
    if (categoriaSel === 'Todas') return true;
    return prod.categoria?.toLowerCase() === categoriaSel.toLowerCase();
  });

  const realizarBusca = () => {
    router.push({
      pathname: '/resultado_pesquisa',
      params: { 
        query: busca.trim(), 
        categoria: categoriaSel,
        precoMin: precoMin.trim(),
        precoMax: precoMax.trim()
      }
    });
  };

  const handleEditProduct = (item) => {
    router.push({
      pathname: '/editar_produto',
      params: { 
        id: item.id,
        nome: item.nome || '',
        marca: item.marca || 'Genérico',
        preco: String(item.preco || 0),
        estoque: String(item.estoque || 0),
        categoria: item.categoria || '',
        imagem: item.imagem_url || item.imagem || ''
      }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/menu')} activeOpacity={0.7}>
          <Ionicons name="menu" size={32} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tsukada Materiais</Text>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <TextInput 
            style={styles.searchInput} 
            placeholder="Buscar Produto..." 
            placeholderTextColor="#666"
            value={busca}
            onChangeText={setBusca}
          />
          <TouchableOpacity style={styles.searchButton} onPress={realizarBusca}>
            <Ionicons name="search" size={20} color="black" />
          </TouchableOpacity>
        </View>

        <View style={styles.priceRangeContainer}>
          <Text style={styles.priceRangeLabel}>Preço (R$):</Text>
          <TextInput 
            style={styles.priceInput}
            placeholder="Mínimo"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={precoMin}
            onChangeText={setPrecoMin}
          />
          <Text style={{ color: 'white' }}>até</Text>
          <TextInput 
            style={styles.priceInput}
            placeholder="Máximo"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={precoMax}
            onChangeText={setPrecoMax}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          {categorias.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.catBadge, categoriaSel === cat && styles.catBadgeActive]}
              onPress={() => setCategoriaSel(cat)}
            >
              <Text style={[styles.catText, categoriaSel === cat && styles.catTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#f1c40f" />
        </View>
      ) : (
        <FlatList
          data={produtosFiltrados}
          renderItem={({ item }) => (
            <ProductCard 
              item={item} 
              isAdmin={isAdmin} 
              onEdit={handleEditProduct} 
            />
          )}
          keyExtractor={item => item.id || String(Math.random())}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={() => (
            <View style={styles.introSection}>
              <Text style={styles.sectionTitle}>Catálogo</Text>
            </View>
          )}
          ListFooterComponent={<ContactForm />}
        />
      )}

      {/* Botão Flutuante do Chatbot */}


{/* Botão que abre o Modal */}
<TouchableOpacity 
  style={styles.fab} 
  onPress={() => setModalVisible(true)}
>
  <Ionicons name="chatbubble-ellipses" size={28} color="#2c2f38" />
</TouchableOpacity>

{/* Modal do Chat */}
<Modal 
  animationType="slide" 
  transparent={true} 
  visible={modalVisible} 
  onRequestClose={() => setModalVisible(false)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Como posso te ajudar?</Text>
      <TextInput 
        style={styles.modalInput} 
        placeholder="Digite sua dúvida..." 
        value={textoBot} 
        onChangeText={setTextoBot} 
      />
      <View style={styles.modalButtons}>
        <TouchableOpacity style={styles.btnFechar} onPress={() => setModalVisible(false)}>
          <Text>Fechar</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.btnEnviar} 
          onPress={async () => {
             // AQUI VAI O SEU FETCH PARA A API
             console.log("Enviando para API:", textoBot);
             setModalVisible(false);
          }}
        >
          <Text style={{fontWeight: 'bold'}}>Enviar</Text>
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  headerTitle: { color: '#f1c40f', fontSize: 20, fontWeight: 'bold' },
  searchSection: { marginBottom: 15 },
  searchContainer: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 12 },
  searchInput: { flex: 1, backgroundColor: 'white', borderRadius: 20, paddingHorizontal: 15, height: 40, color: '#333' },
  searchButton: { backgroundColor: '#5dade2', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  priceRangeContainer: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 15, justifyContent: 'space-between', alignItems: 'center' },
  priceRangeLabel: { color: 'white', fontSize: 13, fontWeight: 'bold' },
  priceInput: { backgroundColor: 'white', borderRadius: 10, paddingHorizontal: 10, width: 80, height: 32, fontSize: 13, color: '#333', textAlign: 'center' },
  catScroll: { paddingHorizontal: 20, marginTop: 5 },
  catBadge: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#34495e', marginRight: 10 },
  catBadgeActive: { backgroundColor: '#f1c40f' },
  catText: { color: 'white', fontSize: 12 },
  catTextActive: { color: '#2c2f38', fontWeight: 'bold' },
  listContent: { paddingHorizontal: 10, paddingBottom: 100 }, // Aumentado paddingBottom para o FAB não cobrir conteúdo
  introSection: { alignItems: 'center', paddingHorizontal: 20, marginBottom: 10 },
  sectionTitle: { color: 'white', fontSize: 22, fontWeight: 'bold', marginTop: 10 },
  card: { backgroundColor: 'white', flex: 1, margin: 8, borderRadius: 20, padding: 12, alignItems: 'center', maxWidth: '47%' },
  imageContainer: { position: 'relative', width: 110, height: 110, marginBottom: 10 },
  productImage: { width: '100%', height: '100%', borderRadius: 10 },
  editBadgeButton: { position: 'absolute', top: -5, right: -5, backgroundColor: '#f1c40f', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  productTitle: { fontSize: 13, textAlign: 'center', fontWeight: '600', color: '#333', height: 35 },
  productBrand: { fontSize: 11, color: '#2980b9', fontWeight: 'bold', marginVertical: 3 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 10, borderTopWidth: 0.5, borderTopColor: '#eee', paddingTop: 10 },
  label: { fontSize: 10, color: '#666' },
  price: { fontSize: 14, fontWeight: 'bold', color: '#2c3e50' },
  stock: { fontSize: 16, fontWeight: 'bold' },
  contactContainer: { backgroundColor: '#34495e', margin: 15, padding: 20, borderRadius: 20, marginTop: 30 },
  contactTitle: { color: '#f1c40f', fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  contactInput: { backgroundColor: 'white', borderRadius: 10, padding: 12, fontSize: 16, marginBottom: 15, color: '#333' },
  sendButton: { backgroundColor: '#f1c40f', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 5 },
  sendButtonText: { color: '#2c2f38', fontWeight: 'bold', fontSize: 16 },
  // Estilo do Botão Flutuante (FAB)
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#f1c40f',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    zIndex: 999,
  },
  fab: {
  position: 'absolute',
  bottom: 30,
  right: 20,
  backgroundColor: '#f1c40f',
  width: 60,
  height: 60,
  borderRadius: 30,
  justifyContent: 'center',
  alignItems: 'center',
  elevation: 8,
  zIndex: 999,
},
modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
modalContent: { backgroundColor: 'white', padding: 20, borderRadius: 20 },
modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
modalInput: { borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 10, marginBottom: 15 },
modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
btnFechar: { padding: 15, borderRadius: 10, backgroundColor: '#eee', width: '48%', alignItems: 'center' },
btnEnviar: { padding: 15, borderRadius: 10, backgroundColor: '#f1c40f', width: '48%', alignItems: 'center' },
});