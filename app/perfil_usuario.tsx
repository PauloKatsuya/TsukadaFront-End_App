import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  SafeAreaView, 
  Alert, 
  ActivityIndicator, 
  Platform,
  ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PerfilUsuarioScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);

  // Carrega os dados persistidos localmente
  useEffect(() => {
    const puxarDadosPerfil = async () => {
      try {
        const nomeSalvo = await AsyncStorage.getItem('@Tsukada:username');
        const emailSalvo = await AsyncStorage.getItem('@Tsukada:email');
        
        setNome(nomeSalvo || 'Usuário Tsukada');
        setEmail(emailSalvo || 'E-mail não cadastrado');
      } catch (error) {
        console.error("Erro ao ler dados do perfil:", error);
      } finally {
        setLoading(false);
      }
    };
    puxarDadosPerfil();
  }, []);

  // Lógica para disparar a remoção no back-end
  const deletarContaDoServidor = async () => {
    try {
      setLoading(true);
      const uid = await AsyncStorage.getItem('@Tsukada:localId');

      if (!uid) {
        throw new Error("ID de usuário não encontrado localmente.");
      }

      // Altere a URL abaixo caso mude sua rota de exclusão no Django
      const response = await fetch(`https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/usuarios/perfil/${uid}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Limpa totalmente a sessão local do celular
        await AsyncStorage.clear();
        
        if (Platform.OS === 'web') {
          alert("Sua conta foi excluída permanentemente.");
        } else {
          Alert.alert("Sucesso", "Sua conta foi excluída de forma definitiva.");
        }
        router.replace('/');
      } else {
        const erroData = await response.json();
        throw new Error(erroData.erro || "Falha ao remover a conta.");
      }
    } catch (error: any) {
      if (Platform.OS === 'web') {
        alert(error.message || "Erro ao conectar com o banco de dados.");
      } else {
        Alert.alert("Erro", error.message || "Erro de conexão com o servidor.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExcluirConta = () => {
    if (Platform.OS === 'web') {
      const confirmou = window.confirm("ATENÇÃO: Excluir Conta!\n\nEsta ação é irreversível e apagará todos os seus dados. Deseja continuar?");
      if (confirmou) {
        deletarContaDoServidor();
      }
    } else {
      Alert.alert(
        "Excluir Conta Permanentemente",
        "Esta ação não pode ser desfeita. Todos os seus dados serão deletados dos servidores Tsukada. Continuar?",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Excluir Minha Conta", style: "destructive", onPress: deletarContaDoServidor }
        ]
      );
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#f1c40f" />
        <Text style={{ color: 'white', marginTop: 10 }}>Processando dados...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Botão Voltar */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#f1c40f" />
        </TouchableOpacity>

        <Text style={styles.title}>Meu Perfil</Text>

        {/* Avatar e Informações */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarBackground}>
            <Ionicons name="person" size={60} color="#2c2f38" />
          </View>
          <Text style={styles.userName}>{nome}</Text>
          <Text style={styles.userEmail}>{email}</Text>
        </View>

        {/* Grupo de Ações */}
        <View style={styles.actionGroup}>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => Alert.alert("Em breve", "A tela de edição de dados será implementada na próxima etapa!")}
          >
            <Ionicons name="create-outline" size={22} color="#2c2f38" />
            <Text style={styles.editButtonText}>EDITAR MEUS DADOS</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.deleteButton} onPress={handleExcluirConta}>
            <Ionicons name="trash-outline" size={20} color="#e74c3c" />
            <Text style={styles.deleteButtonText}>Excluir minha conta do sistema</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  center: { justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 25 },
  backButton: { alignSelf: 'flex-start', marginBottom: 20, paddingVertical: 5 },
  title: { color: '#f1c40f', fontSize: 26, fontWeight: 'bold', marginBottom: 30 },
  profileHeader: { alignItems: 'center', marginBottom: 40, backgroundColor: 'rgba(255,255,255,0.02)', padding: 25, borderRadius: 20, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  avatarBackground: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#f1c40f', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  userName: { color: 'white', fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  userEmail: { color: '#aaa', fontSize: 15, marginTop: 5, textAlign: 'center' },
  actionGroup: { gap: 20, width: '100%' },
  editButton: { backgroundColor: '#f1c40f', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 16, borderRadius: 12, elevation: 2 },
  editButtonText: { color: '#2c2f38', fontWeight: 'bold', fontSize: 15, marginLeft: 8 },
  deleteButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 15, marginTop: 10 },
  deleteButtonText: { color: '#e74c3c', fontWeight: '600', fontSize: 14, marginLeft: 6 }
});