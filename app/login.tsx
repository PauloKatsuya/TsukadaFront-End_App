import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  SafeAreaView, 
  KeyboardAvoidingView, 
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !senha) {
      Alert.alert("Erro", "Por favor, preencha o e-mail e a senha.");
      return;
    }

    setLoading(true);
    const emailInserido = email.trim().toLowerCase();

    try {
      const response = await fetch('https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/usuarios/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email: emailInserido,
          senha: senha,
        }),
      });

      if (response.status === 500) {
        Alert.alert("Erro no Servidor (500)", "O backend em Django falhou. Dê uma olhada nos logs da Azure.");
        setLoading(false);
        return;
      }

      if (response.status === 404) {
        Alert.alert("Erro 404", "Rota não localizada. Verifique as URLs do Django.");
        setLoading(false);
        return;
      }

      const data = await response.json();
      console.log("Resposta recebida da Azure:", data); 

      if (response.ok || response.status === 200) {
        let nomeFinal = data.nome || data.username || data.user?.nome || data.user?.username;

        if (!nomeFinal && (data.email || emailInserido)) {
          const emailParaTratar = data.email || emailInserido;
          const parteAntesDoArroba = emailParaTratar.split('@')[0];
          nomeFinal = parteAntesDoArroba.charAt(0).toUpperCase() + parteAntesDoArroba.slice(1);
        }

        if (!nomeFinal) {
          nomeFinal = 'Usuário Tsukada';
        }
        
        // 💾 SALVANDO NOME E TOKEN
        await AsyncStorage.setItem('@Tsukada:username', nomeFinal);
        
        const token = data.token || data.idToken;
        if (token) {
          await AsyncStorage.setItem('@Tsukada:token', token);
        }

        // 🛠️ FIX DO EMAIL: Salva o e-mail retornado pela API ou o digitado no input
        const emailFinal = data.email || emailInserido;
        await AsyncStorage.setItem('@Tsukada:email', emailFinal);
        console.log("💾 E-mail guardado na sessão:", emailFinal);

        // 🛠️ FIX DO UID (localId): Captura o ID único retornado do Firebase para podermos usar na exclusão/perfil
        const localId = data.localId || data.uid || data.user?.uid || data.user?.localId;
        if (localId) {
          await AsyncStorage.setItem('@Tsukada:localId', String(localId));
          console.log("💾 ID único de usuário persistido:", localId);
        } else {
          console.warn("⚠️ O backend não retornou localId ou uid. Verifique a resposta da rota de login.");
        }

        // 🛡️ REGRAS DO TIPO DE USUÁRIO
        let tipoUsuario = data.tipo || data.tipo_usuario || data.usuario?.tipo || data.user?.tipo;
        
        if (!tipoUsuario) {
          if (emailInserido === 'admin@gmail.com') {
            tipoUsuario = 'administrador';
          } else {
            tipoUsuario = 'cliente';
          }
        }

        const tipoFormatado = tipoUsuario.trim().toLowerCase();
        await AsyncStorage.setItem('@Tsukada:userType', tipoFormatado);
        console.log("💾 Tipo de usuário gravado com sucesso:", tipoFormatado);

        Alert.alert("Sucesso", "Bem-vindo de volta!");
        router.replace('/'); 
      } else {
        const mensagemErro = data.erro || data.error || data.message || data.detail || "E-mail ou senha inválidos.";
        Alert.alert("Falha na Autenticação", mensagemErro);
      }
    } catch (error: any) {
      console.error("Erro de rede completo:", error);
      Alert.alert("Falha na Conexão", "Não foi possível contactar o servidor da Azure.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/')}>
          <Ionicons name="arrow-back" size={28} color="#f1c40f" />
        </TouchableOpacity>

        <Text style={styles.logoText}>Tsukada</Text>
        <Text style={styles.subtitle}>Bem-vindo de volta!</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>E-mail</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={20} color="#666" style={styles.icon} />
            <TextInput 
              style={styles.input} 
              placeholder="seuemail@exemplo.com" 
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Senha</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.icon} />
            <TextInput 
              style={styles.input} 
              placeholder="••••••••" 
              placeholderTextColor="#999"
              secureTextEntry
              value={senha}
              onChangeText={setSenha}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#2c2f38" /> : <Text style={styles.buttonText}>ENTRAR</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.signupLink} onPress={() => router.push('/cadastro')}>
          <Text style={styles.signupText}>
            Não tem uma conta? <Text style={styles.signupHighlight}>Cadastre-se</Text>
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  content: { flex: 1, padding: 30, justifyContent: 'center' },
  backButton: { position: 'absolute', top: 50, left: 20 },
  logoText: { color: '#f1c40f', fontSize: 40, fontWeight: 'bold', textAlign: 'center' },
  subtitle: { color: 'white', fontSize: 18, textAlign: 'center', marginBottom: 40, opacity: 0.8 },
  inputGroup: { marginBottom: 20 },
  label: { color: 'white', marginBottom: 8, fontWeight: 'bold' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', borderRadius: 12, paddingHorizontal: 15 },
  icon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 15, fontSize: 16, color: '#333' },
  button: { backgroundColor: '#f1c40f', padding: 18, borderRadius: 12, marginTop: 20, alignItems: 'center', minHeight: 58, justifyContent: 'center' },
  buttonText: { color: '#2c2f38', fontWeight: 'bold', fontSize: 16 },
  signupLink: { marginTop: 25, alignItems: 'center' },
  signupText: { color: 'white', fontSize: 14 },
  signupHighlight: { color: '#f1c40f', fontWeight: 'bold' }
});