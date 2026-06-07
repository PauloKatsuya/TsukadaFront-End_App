import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ActivityIndicator, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons'; // Importante para o ícone
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EditarUsuarioScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const salvarAlteracao = async () => {
    if (!nome && !email && !senha) {
      Alert.alert("Aviso", "Preencha pelo menos um campo para alterar.");
      return;
    }

    setLoading(true);
    try {
      const uid = await AsyncStorage.getItem('@Tsukada:localId');
      const payload: any = {};
      if (nome) payload.nome = nome;
      if (email) payload.email = email;
      if (senha) payload.senha = senha;

      const response = await fetch(`https://tsukadaestoqeuapp-f0cqd9fpfefwhage.brazilsouth-01.azurewebsites.net/api/usuarios/perfil/${uid}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        if (nome) await AsyncStorage.setItem('@Tsukada:username', nome);
        if (email) await AsyncStorage.setItem('@Tsukada:email', email);
        Alert.alert("Sucesso", "Perfil atualizado!");
        router.replace('/perfil_usuario');
      } else {
        const data = await response.json();
        Alert.alert("Erro", data.erro || "Falha ao atualizar.");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        
        {/* Botão Voltar */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#f1c40f" />
        </TouchableOpacity>

        <Text style={styles.title}>Editar Dados</Text>
        
        <TextInput style={styles.input} placeholder="Novo Nome" value={nome} onChangeText={setNome} />
        <TextInput style={styles.input} placeholder="Novo E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextInput style={styles.input} placeholder="Nova Senha" value={senha} onChangeText={setSenha} secureTextEntry />
        
        <TouchableOpacity style={styles.button} onPress={salvarAlteracao} disabled={loading}>
          {loading ? <ActivityIndicator color="#2c2f38" /> : <Text style={styles.buttonText}>SALVAR ALTERAÇÕES</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  content: { padding: 30, flexGrow: 1, justifyContent: 'center' },
  backButton: { position: 'absolute', top: 20, left: 20, zIndex: 10 },
  title: { color: '#f1c40f', fontSize: 24, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  input: { backgroundColor: 'white', padding: 15, borderRadius: 10, fontSize: 16, marginBottom: 15 },
  button: { backgroundColor: '#f1c40f', padding: 18, borderRadius: 10, marginTop: 10, alignItems: 'center' },
  buttonText: { fontWeight: 'bold', fontSize: 16 }
});