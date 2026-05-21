import React, { useState, useCallback } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  SafeAreaView, 
  Alert, 
  ScrollView, 
  Platform 
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MenuScreen() {
  const router = useRouter();
  const [usuarioNome, setUsuarioNome] = useState<string | null>(null);
  const [usuarioTipo, setUsuarioTipo] = useState<string | null>(null); 

  useFocusEffect(
    useCallback(() => {
      const checarUsuario = async () => {
        try {
          const nomeSalvo = await AsyncStorage.getItem('@Tsukada:username');
          const tipoSalvo = await AsyncStorage.getItem('@Tsukada:userType'); 
          
          console.log("======= DEBUG MENU TSUKADA =======");
          console.log("Nome na sessão:", nomeSalvo);
          console.log("Tipo na sessão:", tipoSalvo);
          console.log("==================================");
          
          setUsuarioNome(nomeSalvo);
          setUsuarioTipo(tipoSalvo);
        } catch (error) {
          console.error("Erro ao ler AsyncStorage no Menu:", error);
        }
      };
      checarUsuario();
    }, [])
  );

  const executarLogout = async () => {
    try {
      await AsyncStorage.removeItem('@Tsukada:username');
      await AsyncStorage.removeItem('@Tsukada:token');
      await AsyncStorage.removeItem('@Tsukada:userType'); 
      await AsyncStorage.removeItem('@Tsukada:email');
      await AsyncStorage.removeItem('@Tsukada:localId');
      
      setUsuarioNome(null); 
      setUsuarioTipo(null); 
      router.replace('/'); 
      
      if (Platform.OS === 'web') {
        alert("Sessão encerrada com sucesso!");
      } else {
        Alert.alert("Sucesso", "Sessão encerrada com segurança.");
      }
    } catch (error) {
      if (Platform.OS === 'web') {
        alert("Não foi possível sair da conta.");
      } else {
        Alert.alert("Erro", "Não foi possível sair da conta.");
      }
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      const confirmou = window.confirm("Sair da Conta\n\nTem certeza que deseja encerrar sua sessão?");
      if (confirmou) {
        executarLogout();
      }
    } else {
      Alert.alert(
        "Sair da Conta",
        "Tem certeza que deseja encerrar sua sessão?",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Sair", style: "destructive", onPress: () => executarLogout() }
        ],
        { cancelable: false }
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="close" size={32} color="#f1c40f" />
        </TouchableOpacity>

        <Text style={styles.title}>Menu Tsukada</Text>

        <View style={styles.menuList}>
          
          {/* Sessão de Usuário / Login */}
          {usuarioNome ? (
            <View style={[styles.menuItem, styles.userBadge]}>
              <Ionicons name="person" size={24} color="#f1c40f" />
              <Text style={[styles.menuText, { color: '#f1c40f', fontWeight: 'bold' }]}>
                Olá, {usuarioNome}
              </Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/login')}>
              <Ionicons name="person-outline" size={24} color="white" />
              <Text style={styles.menuText}>Login</Text>
            </TouchableOpacity>
          )}

          {/* 🛠️ BOTÃO DE IR PARA O PERFIL (Só aparece se o usuário estiver logado) */}
          {usuarioNome && (
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/perfil_usuario')}>
              <Ionicons name="id-card-outline" size={24} color="white" />
              <Text style={styles.menuText}>Meu Perfil</Text>
            </TouchableOpacity>
          )}

          {/* Validação do Painel Admin */}
          {usuarioTipo === 'administrador' && (
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/painel')}>
              <Ionicons name="stats-chart-outline" size={24} color="white" />
              <Text style={styles.menuText}>Painel Administrativo</Text>
            </TouchableOpacity>
          )}

          {/* Botão Sair */}
          {usuarioNome && (
            <TouchableOpacity 
              style={[styles.menuItem, styles.logoutItem]} 
              onPress={handleLogout}
              activeOpacity={0.6}
            >
              <Ionicons name="log-out-outline" size={24} color="#e74c3c" />
              <Text style={[styles.menuText, { color: '#e74c3c' }]}>Sair da Conta</Text>
            </TouchableOpacity>
          )}

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  backButton: { alignSelf: 'flex-end', marginBottom: 20, padding: 5 },
  title: { color: '#f1c40f', fontSize: 28, fontWeight: 'bold', marginBottom: 40 },
  menuList: { gap: 20 },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 20, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(241, 196, 15, 0.3)' },
  userBadge: { backgroundColor: 'rgba(241, 196, 15, 0.08)', borderColor: '#f1c40f' },
  logoutItem: { backgroundColor: 'rgba(231, 76, 60, 0.05)', borderColor: 'rgba(231, 76, 60, 0.3)', marginTop: 10 },
  menuText: { color: 'white', fontSize: 18, marginLeft: 15, fontWeight: '500' },
});