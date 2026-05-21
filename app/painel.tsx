import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function PainelScreen() {
  const router = useRouter();

  const StatCard = ({ title, value, icon, color }) => (
    <View style={styles.card}>
      <Ionicons name={icon} size={30} color={color} />
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Painel Administrativo</Text>
        <TouchableOpacity onPress={() => router.replace('/')}>
          <Ionicons name="log-out-outline" size={28} color="#f1c40f" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.grid}>
          <StatCard title="Produtos" value="1.240" icon="cube-outline" color="#3498db" />
          <StatCard title="Vendas Hoje" value="R$ 4.500" icon="cash-outline" color="#2ecc71" />
          <StatCard title="Estoque Baixo" value="12" icon="warning-outline" color="#e74c3c" />
          <StatCard title="Pedidos" value="28" icon="cart-outline" color="#f1c40f" />
        </View>

<TouchableOpacity 
  style={styles.actionButton} 
  onPress={() => router.push('/add_produto')} // Rota para a nova tela
>
  <Ionicons name="add-circle-outline" size={24} color="#2c2f38" />
  <Text style={styles.actionButtonText}>Cadastrar Novo Produto</Text>
</TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2c2f38' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { backgroundColor: 'white', width: '48%', padding: 20, borderRadius: 20, marginBottom: 15, alignItems: 'center', elevation: 3 },
  cardValue: { fontSize: 20, fontWeight: 'bold', marginVertical: 5, color: '#333' },
  cardTitle: { fontSize: 12, color: '#666', textAlign: 'center' },
  actionButton: { backgroundColor: '#f1c40f', flexDirection: 'row', padding: 20, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  actionButtonText: { color: '#2c2f38', fontWeight: 'bold', marginLeft: 10, fontSize: 16 },
});