import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, Modal, Alert } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { getProducts, Product } from '../database/productApi';
import { generateInvoiceNumber, saveInvoice, InvoiceItem } from '../database/invoiceApi';
import { Ionicons } from '@expo/vector-icons';

export const BillingScreen = () => {
  const { colors } = useTheme();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cart, setCart] = useState<(Product & { qty: number })[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showProductModal, setShowProductModal] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const data = await getProducts();
    setProducts(data);
  };

  const addToCart = (product: Product) => {
    const existing = cart.find(p => p.id === product.id);
    if (existing) {
      setCart(cart.map(p => p.id === product.id ? { ...p, qty: p.qty + 1 } : p));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
    setShowProductModal(false);
  };

  const updateQty = (id: number, delta: number) => {
    setCart(cart.map(p => {
      if (p.id === id) {
        const newQty = Math.max(0, p.qty + delta);
        return { ...p, qty: newQty };
      }
      return p;
    }).filter(p => p.qty > 0));
  };

  // GST Engine
  const subTotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  let cgstTotal = 0;
  let sgstTotal = 0;
  cart.forEach(item => {
    const itemTotal = item.price * item.qty;
    const itemGst = (itemTotal * item.gstSlab) / 100;
    cgstTotal += itemGst / 2;
    sgstTotal += itemGst / 2;
  });
  const grandTotal = subTotal + cgstTotal + sgstTotal;

  const handleCheckout = async () => {
    if (cart.length === 0) return Alert.alert('Error', 'Cart is empty');
    if (!customerName) return Alert.alert('Error', 'Customer Name is required');

    try {
      const invNum = await generateInvoiceNumber();
      const invoiceData = {
        invoiceNumber: invNum,
        customerName,
        customerPhone,
        date: new Date().toISOString(),
        subTotal,
        cgstTotal,
        sgstTotal,
        grandTotal
      };
      
      const itemsData: InvoiceItem[] = cart.map(item => ({
        invoiceId: 0, // Assigned in saveInvoice transaction
        productId: item.id!,
        productName: item.name,
        quantity: item.qty,
        price: item.price,
        gstSlab: item.gstSlab,
        subTotal: item.price * item.qty
      }));

      await saveInvoice(invoiceData, itemsData);
      Alert.alert('Success', `Invoice ${invNum} created!`);
      
      // Reset POS
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to save Invoice');
    }
  };

  const renderCartItem = ({ item }: { item: Product & { qty: number } }) => (
    <View style={[styles.cartItem, { borderBottomColor: colors.border }]}>
      <View style={styles.cartInfo}>
        <Text style={[styles.itemName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.itemDetail, { color: colors.textSecondary }]}>₹{item.price.toFixed(2)}    GST: {item.gstSlab}%</Text>
      </View>
      <View style={styles.cartActions}>
        <TouchableOpacity style={[styles.qtyBtn, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => updateQty(item.id!, -1)}>
          <Ionicons name="remove" size={16} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.qtyText, { color: colors.text }]}>{item.qty}</Text>
        <TouchableOpacity style={[styles.qtyBtn, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => updateQty(item.id!, 1)}>
          <Ionicons name="add" size={16} color={colors.text} />
        </TouchableOpacity>
      </View>
      <Text style={[styles.itemTotal, { color: colors.text }]}>₹{(item.price * item.qty).toFixed(2)}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
          placeholder="Customer Name *"
          placeholderTextColor={colors.textSecondary}
          value={customerName}
          onChangeText={setCustomerName}
        />
        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }]}
          placeholder="Phone Number (Optional)"
          placeholderTextColor={colors.textSecondary}
          keyboardType="phone-pad"
          value={customerPhone}
          onChangeText={setCustomerPhone}
        />
      </View>

      <FlatList
        data={cart}
        keyExtractor={item => item.id!.toString()}
        renderItem={renderCartItem}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: 40 }}>No products added to cart.</Text>}
      />

      <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={() => setShowProductModal(true)}>
        <Ionicons name="add-circle-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
        <Text style={styles.addBtnText}>Add Product</Text>
      </TouchableOpacity>

      <View style={[styles.summary, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View style={styles.summaryRow}>
          <Text style={{ color: colors.textSecondary }}>Subtotal</Text>
          <Text style={{ color: colors.text }}>₹{subTotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={{ color: colors.textSecondary }}>CGST</Text>
          <Text style={{ color: colors.text }}>₹{cgstTotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={{ color: colors.textSecondary }}>SGST</Text>
          <Text style={{ color: colors.text }}>₹{sgstTotal.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryRow, { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }]}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: 'bold' }}>Grand Total</Text>
          <Text style={{ color: colors.primary, fontSize: 22, fontWeight: 'bold' }}>₹{grandTotal.toFixed(2)}</Text>
        </View>

        <TouchableOpacity style={[styles.checkoutBtn, { backgroundColor: colors.secondary }]} onPress={handleCheckout}>
          <Text style={styles.checkoutBtnText}>Create Invoice</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showProductModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Select Product</Text>
              <TouchableOpacity onPress={() => setShowProductModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={products}
              keyExtractor={p => p.id!.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity style={[styles.productItem, { borderBottomColor: colors.border }]} onPress={() => addToCart(item)}>
                  <View>
                    <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>{item.name}</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 12 }}>₹{item.price}</Text>
                  </View>
                  <Ionicons name="add-circle" size={24} color={colors.primary} />
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16, gap: 12 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  cartItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  cartInfo: { flex: 2 },
  itemName: { fontSize: 16, fontWeight: '600' },
  itemDetail: { fontSize: 12, marginTop: 4 },
  cartActions: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'center', gap: 12 },
  qtyBtn: { borderWidth: 1, borderRadius: 16, width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  qtyText: { fontSize: 16, fontWeight: 'bold' },
  itemTotal: { flex: 1, textAlign: 'right', fontSize: 16, fontWeight: 'bold' },
  addBtn: { flexDirection: 'row', alignSelf: 'center', backgroundColor: '#3B82F6', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24, marginVertical: 16 },
  addBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  summary: { padding: 20, borderTopWidth: 1 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  checkoutBtn: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  checkoutBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { height: '70%', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  productItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1 }
});
