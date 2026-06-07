import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, SafeAreaView, 
  Alert, ActivityIndicator, ScrollView,
  Modal,
  Pressable
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PerfilUsuarioScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [reservas, setReservas] = useState<any[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [reservaSelecionada, setReservaSelecionada] = useState<any>(null);

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const nomeSalvo = await AsyncStorage.getItem('@Tsukada:username');
        const emailSalvo = await AsyncStorage.getItem('@Tsukada:email');
        const uid = await AsyncStorage.getItem('@Tsukada:localId');
        const token = await AsyncStorage.getItem('@Tsukada:token');
        const tipo = await AsyncStorage.getItem('@Tsukada:userType');
        
        setNome(nomeSalvo || 'Usuário Tsukada');
        setEmail(emailSalvo || 'E-mail não cadastrado');
        // Garantindo que a comparação não falhe por caixa alta/baixa
        setIsAdmin(tipo?.toLowerCase() === 'administrador');

        if (uid && token) {
          const response = await fetch(`https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/usuarios/perfil/${uid}/reservas/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            const data = await response.json();
            setReservas(data);
          }
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      } finally {
        setLoading(false);
      }
    };
    carregarDados();
  }, []);

  const handleAtualizarStatus = async (reservaId: any, novoStatus: string) => {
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
        Alert.alert("Sucesso", `Status alterado para ${novoStatus}`);
        setReservas(reservas.map((r: any) => r.id === reservaId ? { ...r, status: novoStatus } : r));
      } else {
        Alert.alert("Erro", "O servidor recusou a alteração.");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha de conexão.");
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Completo': return '#2ecc71';
      case 'Cancelado': return '#e74c3c';
      default: return '#f39c12';
    }
  };

  const deletarContaDoServidor = async () => {
    setLoading(true);
    const uid = await AsyncStorage.getItem('@Tsukada:localId');
    const response = await fetch(`https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/usuarios/perfil/${uid}/`, {
      method: 'DELETE'
    });
    if (response.ok) {
      await AsyncStorage.clear();
      router.replace('/');
    } else {
      Alert.alert("Erro", "Falha ao remover conta.");
      setLoading(false);
    }
  };

  if (loading) return <View style={[styles.container, styles.center]}><ActivityIndicator size="large" color="#f1c40f" /></View>;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#f1c40f" />
        </TouchableOpacity>

        <Text style={styles.title}>Meu Perfil</Text>

        <View style={styles.profileHeader}>
          <View style={styles.avatarBackground}><Ionicons name="person" size={60} color="#2c2f38" /></View>
          <Text style={styles.userName}>{nome}</Text>
          <Text style={styles.userEmail}>{email}</Text>
        </View>

        <Text style={styles.sectionTitle}>Produtos Reservados</Text>
        {reservas.length > 0 ? (
          <View style={styles.listaReservas}>
            {reservas.map((item: any, index) => (
              <View key={index} style={styles.cardReserva}>
                <View style={{flex: 1}}>
                  <Text style={styles.reservaNome}>{item.nome_produto}</Text>
                  <Text style={styles.reservaQtd}>Qtd: {item.quantidade}</Text>
                  
                  {isAdmin && (
                    <View style={styles.adminInfo}>
                      <Text style={styles.adminInfoText}>User: {item.usuario_nome || 'N/A'}</Text>
                      <Text style={styles.adminInfoText}>Email: {item.usuario_email || 'N/A'}</Text>
                    </View>
                  )}

                  <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                    Status: {item.status || 'Pendente'}
                  </Text>
                </View>
                
{isAdmin && (
  <TouchableOpacity 
    style={styles.btnStatus} 
    onPress={() => {
      setReservaSelecionada(item);
      setModalVisible(true);
    }}
  >
    <Ionicons name="create" size={24} color="#f1c40f" />
  </TouchableOpacity>
)}
              </View>
            ))}
          </View>
        ) : <Text style={styles.emptyText}>Nenhuma reserva encontrada.</Text>}

        <View style={styles.actionGroup}>
          <TouchableOpacity style={styles.editButton} onPress={() => router.push('/editar_usuario')}>
            <Ionicons name="create-outline" size={22} color="#2c2f38" />
            <Text style={styles.editButtonText}>EDITAR MEUS DADOS</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={deletarContaDoServidor}>
            <Ionicons name="trash-outline" size={20} color="#e74c3c" />
            <Text style={styles.deleteButtonText}>Excluir minha conta</Text>
          </TouchableOpacity>
        </View>

        {/* MODAL CUSTOMIZADO */}
<Modal animationType="fade" transparent={true} visible={modalVisible}>
  <View style={styles.modalOverlay}>
    <View style={styles.modalView}>
      <Text style={styles.modalTitle}>Alterar Status</Text>
      {['Pendente', 'Completo', 'Cancelado'].map((status) => (
        <Pressable 
          key={status} 
          style={styles.modalBtn} 
          onPress={() => handleAtualizarStatus(reservaSelecionada.id, status)}
        >
          <Text style={{color: 'white', fontWeight: 'bold'}}>{status}</Text>
        </Pressable>
      ))}
      <Pressable 
        style={[styles.modalBtn, {backgroundColor: '#e74c3c', marginTop: 20}]} 
        onPress={() => setModalVisible(false)}
      >
        <Text style={{color: 'white'}}>Cancelar</Text>
      </Pressable>
    </View>
  </View>
</Modal>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  center: { justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 25 },
  backButton: { alignSelf: 'flex-start', marginBottom: 20 },
  title: { color: '#f1c40f', fontSize: 26, fontWeight: 'bold', marginBottom: 30 },
  profileHeader: { alignItems: 'center', marginBottom: 30, backgroundColor: 'rgba(255,255,255,0.02)', padding: 25, borderRadius: 20 },
  avatarBackground: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#f1c40f', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  userName: { color: 'white', fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  userEmail: { color: '#aaa', fontSize: 15, marginTop: 5, textAlign: 'center' },
  sectionTitle: { color: '#f1c40f', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  listaReservas: { marginBottom: 20 },
  cardReserva: { backgroundColor: '#34495e', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reservaNome: { color: 'white', fontWeight: 'bold' },
  reservaQtd: { color: '#bdc3c7', fontSize: 14 },
  adminInfo: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#4b6584', paddingTop: 5 },
  adminInfoText: { color: '#f1c40f', fontSize: 11 },
  statusText: { fontSize: 12, fontWeight: 'bold', marginTop: 5 },
  btnStatus: { padding: 10, backgroundColor: 'rgba(241, 196, 15, 0.2)', borderRadius: 10, zIndex: 999, elevation: 5 },
  emptyText: { color: '#666', fontStyle: 'italic', marginBottom: 20 },
  actionGroup: { gap: 20, marginTop: 10 },
  editButton: { backgroundColor: '#f1c40f', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 16, borderRadius: 12 },
  editButtonText: { color: '#2c2f38', fontWeight: 'bold', fontSize: 15, marginLeft: 8 },
  deleteButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 15 },
  deleteButtonText: { color: '#e74c3c', fontWeight: '600', fontSize: 14, marginLeft: 6 },
  modalOverlay: { 
  flex: 1, 
  justifyContent: 'center', 
  backgroundColor: 'rgba(0,0,0,0.7)' 
},
modalView: { 
  margin: 20, 
  backgroundColor: '#2c2f38', 
  padding: 35, 
  borderRadius: 20, 
  alignItems: 'center',
  borderWidth: 1,
  borderColor: '#f1c40f'
},
modalTitle: { 
  color: '#f1c40f', 
  fontSize: 20, 
  marginBottom: 20,
  fontWeight: 'bold'
},
modalBtn: { 
  width: '100%', 
  padding: 15, 
  backgroundColor: '#34495e', 
  marginVertical: 5, 
  borderRadius: 10, 
  alignItems: 'center' 
}
});