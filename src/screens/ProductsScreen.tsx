import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { getProducts, addProduct, updateProduct, deleteProduct, Product } from '../database/productApi';
import { Ionicons } from '@expo/vector-icons';

export const ProductsScreen = () => {
  const { colors } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [form, setForm] = useState({
    name: '',
    hsnCode: '',
    price: '',
    gstSlab: '18',
  });

  const loadProducts = async () => {
    const data = await getProducts();
    setProducts(data);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openForm = (prod?: Product) => {
    if (prod) {
      setEditingProduct(prod);
      setForm({
        name: prod.name,
        hsnCode: prod.hsnCode,
        price: prod.price.toString(),
        gstSlab: prod.gstSlab.toString(),
      });
    } else {
      setEditingProduct(null);
      setForm({ name: '', hsnCode: '', price: '', gstSlab: '18' });
    }
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) {
      Alert.alert('Error', 'Name and Price are required.');
      return;
    }
    const productData: Product = {
      name: form.name,
      hsnCode: form.hsnCode,
      price: parseFloat(form.price),
      gstSlab: parseFloat(form.gstSlab),
    };

    if (editingProduct?.id) {
      await updateProduct({ ...productData, id: editingProduct.id });
    } else {
      await addProduct(productData);
    }
    setModalVisible(false);
    loadProducts();
  };

  const handleDelete = (id: number) => {
    Alert.alert('Delete', 'Are you sure you want to delete this product?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await deleteProduct(id);
        loadProducts();
      }}
    ]);
  };

  const renderItem = ({ item }: { item: Product }) => (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.cardContent}>
        <Text style={[styles.productName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.productDetails, { color: colors.textSecondary }]}>
          HSN: {item.hsnCode || 'N/A'}  •  GST: {item.gstSlab}%
        </Text>
        <Text style={[styles.productPrice, { color: colors.primary }]}>₹{item.price.toFixed(2)}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => openForm(item)} style={styles.actionButton}>
          <Ionicons name="pencil" size={20} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id!)} style={styles.actionButton}>
          <Ionicons name="trash" size={20} color={colors.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={products}
        keyExtractor={item => item.id!.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={<Text style={{ color: colors.textSecondary, textAlign: 'center', marginTop: 40 }}>No products found. Add one!</Text>}
      />

      <TouchableOpacity style={[styles.fab, { backgroundColor: colors.primary }]} onPress={() => openForm()}>
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editingProduct ? 'Edit Product' : 'Add Product'}
            </Text>

            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              placeholder="Product Name"
              placeholderTextColor={colors.textSecondary}
              value={form.name}
              onChangeText={(t) => setForm({...form, name: t})}
            />
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              placeholder="HSN Code (Optional)"
              placeholderTextColor={colors.textSecondary}
              value={form.hsnCode}
              onChangeText={(t) => setForm({...form, hsnCode: t})}
            />
            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput, { color: colors.text, borderColor: colors.border }]}
                placeholder="Price (₹)"
                placeholderTextColor={colors.textSecondary}
                keyboardType="numeric"
                value={form.price}
                onChangeText={(t) => setForm({...form, price: t})}
              />
              <TextInput
                style={[styles.input, styles.halfInput, { color: colors.text, borderColor: colors.border }]}
                placeholder="GST %"
                placeholderTextColor={colors.textSecondary}
                keyboardType="numeric"
                value={form.gstSlab}
                onChangeText={(t) => setForm({...form, gstSlab: t})}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.modalBtn, { backgroundColor: colors.border }]}>
                <Text style={{ color: colors.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSave} style={[styles.modalBtn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContainer: { padding: 16, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    elevation: 2,
  },
  cardContent: { flex: 1 },
  productName: { fontSize: 18, fontWeight: 'bold' },
  productDetails: { fontSize: 14, marginTop: 4 },
  productPrice: { fontSize: 16, fontWeight: '600', marginTop: 8 },
  actions: { justifyContent: 'center', gap: 16 },
  actionButton: { padding: 8 },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalContent: { padding: 24, borderRadius: 16, elevation: 5 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  halfInput: { width: '48%' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 12 },
  modalBtn: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 }
});
