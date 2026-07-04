import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import client from '../api/client';

export default function HomeScreen({ navigation }) {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [expensesRes, summaryRes] = await Promise.all([
        client.get('/expenses'),
        client.get('/expenses/summary'),
      ]);
      setExpenses(expensesRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      console.error('Failed to load data', err);
    }
  };

  // Refresh every time screen comes into focus (e.g. after adding an expense)
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await AsyncStorage.multiRemove(['token', 'user']);
    navigation.replace('Login');
  };

  const totalThisMonth = summary.reduce((sum, item) => sum + parseFloat(item.total), 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Expenses</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>This Month's Total</Text>
        <Text style={styles.summaryAmount}>₹{totalThisMonth.toFixed(2)}</Text>
        <View style={styles.categoryRow}>
          {summary.map((item) => (
            <Text key={item.category} style={styles.categoryChip}>
              {item.category}: ₹{parseFloat(item.total).toFixed(0)}
            </Text>
          ))}
        </View>
      </View>

      <FlatList
        data={expenses}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No expenses yet. Add your first one!</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.expenseItem}>
            <View>
              <Text style={styles.expenseDesc}>{item.description || item.category}</Text>
              <Text style={styles.expenseMeta}>
                {item.category} • {new Date(item.expense_date).toDateString()}
              </Text>
            </View>
            <Text style={styles.expenseAmount}>₹{parseFloat(item.amount).toFixed(2)}</Text>
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddExpense')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 50, paddingHorizontal: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  logout: { color: '#EF4444', fontWeight: '600' },
  summaryCard: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  summaryLabel: { color: '#E0E7FF', fontSize: 13 },
  summaryAmount: { color: '#fff', fontSize: 30, fontWeight: 'bold', marginVertical: 4 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  categoryChip: {
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
    fontSize: 12,
  },
  expenseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  expenseDesc: { fontSize: 15, fontWeight: '500' },
  expenseMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  expenseAmount: { fontSize: 15, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 40 },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#4F46E5',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 30 },
});
