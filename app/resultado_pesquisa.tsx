import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  Image, 
  SafeAreaView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const IMAGEM_PADRAO = 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=400';

export default function ResultadoPesquisaScreen() {
  const router = useRouter();
  
  // 🛠️ Captura todos os parâmetros enviados no router.push do index.tsx
  const { query, categoria, precoMin, precoMax } = useLocalSearchParams();

  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const buscarProdutosFiltrados = async () => {
      try {
        setLoading(true);

        // 🛠️ Monta a URL passando os parâmetros de Categoria e Preços para o Back-end
        let url = `https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/produtos/?categoria=${categoria || 'Todas'}`;
        
        if (precoMin) url += `&precoMin=${precoMin}`;
        if (precoMax) url += `&precoMax=${precoMax}`;

        const response = await fetch(url);
        const data = await response.json();

        if (response.ok) {
          let resultadoFinal = Array.isArray(data) ? data : [];
          
          // Se o usuário digitou algum termo de texto (ex: "Chave"), fazemos o filtro refinado
          if (query) {
            const termo = String(query).toLowerCase();
            resultadoFinal = resultadoFinal.filter(prod => 
              prod.nome?.toLowerCase().includes(termo) || 
              prod.marca?.toLowerCase().includes(termo)
            );
          }

          setProdutos(resultadoFinal);
        } else {
          Alert.alert("Erro", "Não foi possível carregar os resultados do servidor.");
        }
      } catch (error) {
        console.error("Erro na busca:", error);
        Alert.alert("Erro de Conexão", "Falha ao se comunicar com a Azure Tsukada.");
      } finally {
        setLoading(false);
      }
    };

    buscarProdutosFiltrados();
  }, [query, categoria, precoMin, precoMax]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#f1c40f" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Resultados da Busca</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Info dos filtros ativos */}
      <View style={styles.filterInfo}>
        <Text style={styles.filterText}>
          Categoria: <Text style={{fontWeight: 'bold', color: '#f1c40f'}}>{categoria || 'Todas'}</Text>
        </Text>
        {(precoMin || precoMax) && (
          <Text style={styles.filterText}>
            Preço: <Text style={{fontWeight: 'bold', color: '#f1c40f'}}>
              {precoMin ? `de R$ ${precoMin}` : ''} {precoMax ? `até R$ ${precoMax}` : ''}
            </Text>
          </Text>
        )}
      </View>

      {/* Listagem de Resultados */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#f1c40f" />
          <Text style={{ color: 'white', marginTop: 10 }}>Buscando no estoque Tsukada...</Text>
        </View>
      ) : (
        <FlatList
          data={produtos}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Image 
                source={{ uri: item.imagem_url || item.imagem || IMAGEM_PADRAO }} 
                style={styles.productImage} 
                resizeMode="cover" 
              />
              <Text style={styles.productTitle} numberOfLines={2}>{item.nome}</Text>
              <Text style={styles.productBrand}>{item.marca || 'Genérico'}</Text>
              <Text style={styles.price}>R$ {parseFloat(item.preco || 0).toFixed(2).replace('.', ',')}</Text>
              <Text style={styles.stock}>Estoque: {item.estoque || 0}</Text>
            </View>
          )}
          keyExtractor={item => item.id || String(Math.random())}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={() => (
            <Text style={styles.emptyText}>Nenhum produto atende aos filtros aplicados.</Text>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.1)' },
  headerTitle: { color: '#f1c40f', fontSize: 18, fontWeight: 'bold' },
  filterInfo: { paddingHorizontal: 20, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.03)', flexDirection: 'row', justifyContent: 'space-between' },
  filterText: { color: '#ccc', fontSize: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingHorizontal: 10, paddingVertical: 15 },
  card: { backgroundColor: 'white', flex: 1, margin: 8, borderRadius: 15, padding: 12, alignItems: 'center', maxWidth: '47%', elevation: 3 },
  productImage: { width: 100, height: 100, borderRadius: 10, marginBottom: 8 },
  productTitle: { fontSize: 13, fontWeight: '600', color: '#333', textAlign: 'center', height: 35 },
  productBrand: { fontSize: 11, color: '#2980b9', fontWeight: 'bold', marginVertical: 2 },
  price: { fontSize: 14, fontWeight: 'bold', color: '#2c3e50', marginTop: 4 },
  stock: { fontSize: 11, color: '#666', marginTop: 2 },
  emptyText: { color: '#999', textAlign: 'center', marginTop: 40, fontSize: 15, width: '100%' }
});