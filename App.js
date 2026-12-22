import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, PanResponder, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const COLORS = [
  { id: 'red', hex: '#FF4757', mood: 'aggressive, distorted, punchy' },
  { id: 'blue', hex: '#1E90FF', mood: 'atmospheric, reverb, soft pad' },
  { id: 'yellow', hex: '#FFA502', mood: 'bright, sharp, energetic' },
  { id: 'green', hex: '#2ED573', mood: 'warm, organic, natural' },
];

export default function App() {
  const [paths, setPaths] = useState([]);
  const [currentPath, setCurrentPath] = useState(null);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [instrument, setInstrument] = useState('808 bass');
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasSize = useRef({ width: 1, height: 1 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        const pt = { x: locationX, y: locationY, nx: Number((locationX / canvasSize.current.width).toFixed(3)), ny: Number((1 - locationY / canvasSize.current.height).toFixed(3)) };
        setCurrentPath({ color: selectedColor, points: [pt], d: `M${locationX},${locationY}` });
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        setCurrentPath((prev) => {
          if (!prev) return null;
          const pt = { x: locationX, y: locationY, nx: Number((locationX / canvasSize.current.width).toFixed(3)), ny: Number((1 - locationY / canvasSize.current.height).toFixed(3)) };
          return { ...prev, points: [...prev.points, pt], d: `${prev.d} L${locationX},${locationY}` };
        });
      },
      onPanResponderRelease: () => {
        setCurrentPath((prev) => {
          if (prev) setPaths((old) => [...old, prev]);
          return null;
        });
      },
    })
  ).current;

  const generateSample = () => {
    if (paths.length === 0) {
      Alert.alert('Bos', 'Once ekrana cizgi ciz.');
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      Alert.alert('Tamam', `"${instrument}" icin ${paths.length} cizgi hazirlandi.`);
    }, 700);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Sketch to Sound</Text>
        <TouchableOpacity onPress={() => { setPaths([]); setCurrentPath(null); }} style={styles.clearBtn}>
          <Text style={styles.clearBtnText}>Temizle</Text>
        </TouchableOpacity>
      </View>
      <View
        style={styles.canvas}
        onLayout={(e) => { canvasSize.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height }; }}
        {...panResponder.panHandlers}
      >
        <Svg style={StyleSheet.absoluteFill}>
          {paths.map((p, i) => <Path key={i} d={p.d} stroke={p.color.hex} strokeWidth={6} fill="none" />)}
          {currentPath && <Path d={currentPath.d} stroke={currentPath.color.hex} strokeWidth={6} fill="none" />}
        </Svg>
      </View>
      <View style={styles.controls}>
        <View style={styles.colorRow}>
          {COLORS.map((c) => (
            <TouchableOpacity key={c.id} onPress={() => setSelectedColor(c)} style={[styles.colorCircle, { backgroundColor: c.hex }, selectedColor.id === c.id && styles.selected]} />
          ))}
        </View>
        <TextInput style={styles.input} value={instrument} onChangeText={setInstrument} placeholder="Enstruman yaz" placeholderTextColor="#777" />
        <TouchableOpacity style={styles.btn} onPress={generateSample} disabled={isGenerating}>
          {isGenerating ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>Sample Uret</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 18 },
  title: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  clearBtn: { backgroundColor: '#2a2a2a', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  clearBtnText: { color: '#ff6b6b' },
  canvas: { flex: 1, margin: 14, backgroundColor: '#1e1e1e', borderRadius: 14, overflow: 'hidden' },
  controls: { padding: 14, gap: 10 },
  colorRow: { flexDirection: 'row', justifyContent: 'space-around' },
  colorCircle: { width: 40, height: 40, borderRadius: 20 },
  selected: { borderWidth: 3, borderColor: '#fff' },
  input: { backgroundColor: '#1e1e1e', color: '#fff', padding: 12, borderRadius: 10 },
  btn: { backgroundColor: '#fff', padding: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#000', fontWeight: 'bold' },
});
