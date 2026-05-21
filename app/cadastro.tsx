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
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function CadastroScreen() {
  const router = useRouter();
  
  // Estados para capturar os dados digitados
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCadastro = async () => {
    // Validação básica local
    if (!nome || !email || !senha) {
      Alert.alert("Erro", "Preencha todos os campos para se cadastrar.");
      return;
    }

    if (senha.length < 6) {
      Alert.alert("Erro", "A senha deve ter pelo menos 6 caracteres (exigência do Firebase Auth).");
      return;
    }

    setLoading(true);

    try {
      // Faz a chamada HTTP POST para a sua URL da Azure
      const response = await fetch('https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/usuarios/registrar/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // JSON puro, já que não estamos enviando mídias/arquivos aqui
        },
        body: JSON.stringify({
          nome: nome,
          email: email,
          senha: senha // O Django vai ler como data.get('senha')
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Sucesso", data.msg || "Conta criada com sucesso!");
        router.replace('/login');
      } else {
        // Exibe o erro retornado pela try/except da sua API Django
        Alert.alert("Erro no Cadastro", data.erro || "Verifique as informações inseridas.");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Erro de Rede", "Não foi possível conectar ao servidor Tsukada.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Botão Voltar */}
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color="#f1c40f" />
          </TouchableOpacity>

          <Text style={styles.logoText}>Tsukada</Text>
          <Text style={styles.subtitle}>Crie sua conta para continuar</Text>

          {/* Campo Nome */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome Completo</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="João da Silva" 
                placeholderTextColor="#999"
                value={nome}
                onChangeText={setNome}
              />
            </View>
          </View>

          {/* Campo E-mail */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>E-mail</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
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

          {/* Campo Senha */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Senha</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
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

          {/* Botão Cadastrar */}
          <TouchableOpacity 
            style={styles.button} 
            onPress={handleCadastro}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#2c2f38" />
            ) : (
              <Text style={styles.buttonText}>CRIAR CONTA</Text>
            )}
          </TouchableOpacity>

          {/* Link para voltar ao Login */}
          <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/login')}>
            <Text style={styles.loginLinkText}>
              Já tem uma conta? <Text style={{ color: '#f1c40f', fontWeight: 'bold' }}>Entrar</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#2c2f38' 
  },
  content: { 
    padding: 30, 
    paddingTop: 80,
    justifyContent: 'center' 
  },
  backButton: { 
    position: 'absolute', 
    top: 20, 
    left: 20 
  },
  logoText: { 
    color: '#f1c40f', 
    fontSize: 36, 
    fontWeight: 'bold', 
    textAlign: 'center' 
  },
  subtitle: { 
    color: 'white', 
    fontSize: 16, 
    textAlign: 'center', 
    marginBottom: 40,
    opacity: 0.8
  },
  inputGroup: { 
    marginBottom: 20 
  },
  label: { 
    color: 'white', 
    marginBottom: 8, 
    fontWeight: 'bold',
    fontSize: 14
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 15,
  },
  inputIcon: {
    marginRight: 10
  },
  input: { 
    flex: 1,
    paddingVertical: 15, 
    fontSize: 16,
    color: '#333'
  },
  button: { 
    backgroundColor: '#f1c40f', 
    padding: 18, 
    borderRadius: 12, 
    marginTop: 20, 
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    minHeight: 58,
    justifyContent: 'center'
  },
  buttonText: { 
    color: '#2c2f38', 
    fontWeight: 'bold', 
    fontSize: 16 
  },
  loginLink: {
    marginTop: 25,
    alignItems: 'center'
  },
  loginLinkText: {
    color: 'white',
    fontSize: 14
  }
});