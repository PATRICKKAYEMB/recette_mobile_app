import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const Sidebar = ({ navigation }) => {
  const [isOpen, setIsOpen] = useState(true);
  const slideAnim = new Animated.Value(isOpen ? 0 : -200);

  const toggleSidebar = () => {
    Animated.timing(slideAnim, {
      toValue: isOpen ? -200 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
    setIsOpen(!isOpen);
  };

  return (
    <Animated.View style={[styles.sidebar, { left: slideAnim }]}>
      {/* Toggle button */}
      <TouchableOpacity onPress={toggleSidebar} style={styles.toggleBtn}>
        <Icon name="menu" size={25} color="#fff" />
      </TouchableOpacity>

      {/* Menu items */}
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Dashboard')}>
        <Icon name="home-outline" size={20} color="#fff" />
        <Text style={styles.menuText}>Dashboard</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('RecetteList')}>
        <Icon name="document-text-outline" size={20} color="#fff" />
        <Text style={styles.menuText}>Recettes</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('DepenseList')}>
        <Icon name="cash-outline" size={20} color="#fff" />
        <Text style={styles.menuText}>Dépenses</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('ServicesList')}>
        <Icon name="construct-outline" size={20} color="#fff" />
        <Text style={styles.menuText}>Services</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Profil')}>
        <Icon name="person-outline" size={20} color="#fff" />
        <Text style={styles.menuText}>Profil</Text>
      </TouchableOpacity>

    </Animated.View>
  );
};

const styles = StyleSheet.create({
  sidebar: {
    width: 200,
    backgroundColor: '#2e78b7',
    paddingTop: 40,
    position: 'absolute',
    top: 0,
    bottom: 0,
    zIndex: 10,
  },
  toggleBtn: {
    padding: 10,
    alignItems: 'flex-end',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  menuText: {
    color: '#fff',
    marginLeft: 10,
    fontSize: 16,
  },
});

export default Sidebar;
