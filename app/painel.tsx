import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator, Alert, Modal, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PainelScreen() {
  const router = useRouter();
  const [stats, setStats] = useState({ total_produtos: 0, total_reservas: 0, valor_total_reservas: 0, estoque_baixo: 0 });
  const [todasReservas, setTodasReservas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [listaBaixoEstoque, setListaBaixoEstoque] = useState<any[]>([]);
  const [modalBaixoVisible, setModalBaixoVisible] = useState(false);
  const [reservaSelecionada, setReservaSelecionada] = useState<any>(null);

  useEffect(() => {
    carregarDadosAdmin();
  }, []);

  const carregarDadosAdmin = async () => {
    try {
      const token = await AsyncStorage.getItem('@Tsukada:token');
      const baseUrl = 'https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api';
      
      const [statsRes, reservasRes] = await Promise.all([
        fetch(`${baseUrl}/dashboard/stats/`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${baseUrl}/dashboard/reservas/`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      if (statsRes.ok && reservasRes.ok) {
        const statsData = await statsRes.json();
        // Log para conferir se o preço está vindo do backend
        console.log("Dados do Dashboard:", statsData);
        
        setStats({
          total_produtos: statsData.total_produtos,
          total_reservas: statsData.total_reservas,
          valor_total_reservas: statsData.total_dinheiro_reservado,
          estoque_baixo: statsData.produtos_baixo_estoque
        });
        setListaBaixoEstoque(statsData.lista_baixo_estoque || []);
        setTodasReservas(await reservasRes.json());
      } else {
        Alert.alert("Erro", "Não foi possível carregar os dados.");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleAtualizarStatus = async (reservaId: string, novoStatus: string) => {
    try {
      const token = await AsyncStorage.getItem('@Tsukada:token');
      const response = await fetch(`https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/reservas/${reservaId}/`, {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ status: novoStatus })
      });

      if (response.ok) {
        setTodasReservas(prev => prev.map(r => r.id === reservaId ? { ...r, status: novoStatus } : r));
        setModalVisible(false);
        setReservaSelecionada(null);
      } else {
        Alert.alert("Erro", "O servidor recusou a alteração.");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha de conexão.");
    }
  };

  if (loading) return <View style={[styles.container, styles.center]}><ActivityIndicator size="large" color="#f1c40f"/></View>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Painel Administrativo</Text>
        <TouchableOpacity onPress={() => router.replace('/')}>
          <Ionicons name="log-out-outline" size={28} color="#f1c40f" />
        </TouchableOpacity>
      </View>
{/* Botão de Cadastro Rápido */}
<TouchableOpacity 
  style={styles.btnCadastro} 
  onPress={() => router.push('/add_produto')} // Substitua pela sua rota de cadastro correta
>
  <Ionicons name="add-circle-outline" size={24} color="#2c2f38" />
  <Text style={styles.btnCadastroText}>Cadastrar Novo Produto</Text>
</TouchableOpacity>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.grid}>
          <View style={styles.card}><Ionicons name="cube-outline" size={30} color="#3498db" /><Text style={styles.cardValue}>{stats.total_produtos}</Text><Text style={styles.cardTitle}>Produtos</Text></View>
          <View style={styles.card}><Ionicons name="cart-outline" size={30} color="#f1c40f" /><Text style={styles.cardValue}>{stats.total_reservas}</Text><Text style={styles.cardTitle}>Reservas</Text></View>
          <View style={styles.card}><Ionicons name="cash-outline" size={30} color="#2ecc71" /><Text style={styles.cardValue}>R$ {stats.valor_total_reservas.toFixed(2)}</Text><Text style={styles.cardTitle}>Valor</Text></View>
          <TouchableOpacity style={styles.card} onPress={() => setModalBaixoVisible(true)}>
            <Ionicons name="warning-outline" size={30} color="#e74c3c" />
            <Text style={styles.cardValue}>{stats.estoque_baixo}</Text>
            <Text style={styles.cardTitle}>Baixo Estoque</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Reservas do Sistema</Text>
        {todasReservas.map((r, i) => (
          <View key={i} style={styles.reservaCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.reservaNome}>{r.nome_produto}</Text>
              <Text style={styles.reservaInfo}>Cliente: {r.usuario_nome}</Text>
              <Text style={styles.reservaInfo}>Qtd: {r.quantidade}</Text>
              <Text style={styles.reservaStatus}>Status: {r.status}</Text>
            </View>
            <TouchableOpacity onPress={() => { setReservaSelecionada(r); setModalVisible(true); }}>
              <Ionicons name="create" size={24} color="#f1c40f" />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* Modal de Alterar Status */}
      <Modal transparent={true} visible={modalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Alterar Status</Text>
            {['Pendente', 'Completo', 'Cancelado'].map(s => (
              <Pressable key={s} style={styles.modalBtn} onPress={() => handleAtualizarStatus(reservaSelecionada?.id, s)}>
                <Text style={{color:'white', fontWeight: 'bold'}}>{s}</Text>
              </Pressable>
            ))}
            <Pressable style={[styles.modalBtn, {backgroundColor: '#e74c3c', marginTop: 10}]} onPress={() => setModalVisible(false)}>
              <Text style={{color:'white'}}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Modal de Baixo Estoque */}
      <Modal transparent={true} visible={modalBaixoVisible} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalView, { width: '90%', maxHeight: '80%' }]}>
            <Text style={styles.modalTitle}>Produtos em Baixa</Text>
            <ScrollView>
              {listaBaixoEstoque.map((item) => (
                <TouchableOpacity 
                  key={item.id} 
                  style={styles.reservaCard}
                  onPress={() => {
                    console.log("Enviando para edição:", item);
                    setModalBaixoVisible(false);
                    router.push({
                      pathname: '/editar_produto',
                      params: { 
                        id: item.id,
                        nome: item.nome || '',
                        marca: item.marca || 'Genérico',
                        preco: item.preco !== undefined ? String(item.preco) : '0',
                        estoque: item.estoque !== undefined ? String(item.estoque) : '0',
                        descricao: item.descricao || '',
                        categoria: item.categoria || 'Geral',
                        imagem: item.imagem_url || ''
                      }
                    });
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reservaNome}>{item.nome}</Text>
                    <Text style={styles.reservaInfo}>Cat: {item.categoria}</Text>
                  </View>
                  <Text style={{color: '#e74c3c', fontWeight: 'bold'}}>Qtd: {item.estoque}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Pressable style={[styles.modalBtn, {backgroundColor: '#e74c3c', marginTop: 15}]} onPress={() => setModalBaixoVisible(false)}>
              <Text style={{color:'white'}}>Fechar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  center: { justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20 },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { backgroundColor: 'white', width: '48%', padding: 15, borderRadius: 15, marginBottom: 15, alignItems: 'center' },
  cardValue: { fontSize: 18, fontWeight: 'bold', marginVertical: 5 },
  cardTitle: { fontSize: 12, color: '#666' },
  sectionTitle: { color: '#f1c40f', fontSize: 18, fontWeight: 'bold', marginVertical: 15 },
  reservaCard: { backgroundColor: '#34495e', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reservaNome: { color: 'white', fontWeight: 'bold' },
  reservaInfo: { color: '#bdc3c7', fontSize: 12 },
  reservaStatus: { color: '#f1c40f', fontWeight: 'bold', fontSize: 12, marginTop: 5 },
  modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalView: { margin: 20, backgroundColor: '#2c2f38', padding: 30, borderRadius: 20, borderWidth: 1, borderColor: '#f1c40f' },
  modalTitle: { color: '#f1c40f', fontSize: 20, marginBottom: 20, textAlign: 'center', fontWeight: 'bold' },
  btnCadastro: {
    backgroundColor: '#f1c40f',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 10,
    borderRadius: 12,
  },
  btnCadastroText: {
    color: '#2c2f38',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 10,
  },
  modalBtn: { padding: 15, backgroundColor: '#4b6584', marginVertical: 5, borderRadius: 10, alignItems: 'center' }
});