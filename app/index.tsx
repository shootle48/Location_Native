import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import MapView, {
  Marker,
  PROVIDER_DEFAULT,
  Region,
  MapPressEvent,
} from "react-native-maps";
import * as Location from "expo-location";

type SavedPlace = {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
};

export default function App() {
  const [region, setRegion] = useState<Region>({
    latitude: 17.803266,
    longitude: 102.747888,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const [placeName, setPlaceName] = useState("");
  const [placeDesc, setPlaceDesc] = useState("");

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Permission to access location was denied");
        return;
      }
    })();
  }, []);

  // กดค้างบนแผนที่เพื่อเลือกตำแหน่ง
  const handleMapLongPress = (event: MapPressEvent) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSelectedLocation({ latitude, longitude });
  };

  // บันทึกสถานที่
  const savePlace = () => {
    if (!selectedLocation) {
      alert("กรุณากดค้างเพื่อปักหมุดก่อน");
      return;
    }
    if (!placeName.trim()) {
      alert("กรุณาใส่ชื่อสถานที่");
      return;
    }

    const newPlace: SavedPlace = {
      id: Date.now().toString(),
      name: placeName,
      description: placeDesc,
      latitude: selectedLocation.latitude,
      longitude: selectedLocation.longitude,
    };

    setSavedPlaces([...savedPlaces, newPlace]);
    setPlaceName("");
    setPlaceDesc("");
    setModalVisible(false);
  };

  // กดรายการที่บันทึก
  const goToPlace = (place: SavedPlace) => {
    setRegion({
      latitude: place.latitude,
      longitude: place.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  // ลบสถานที่
  const deletePlace = (id: string) => {
    Alert.alert("ลบสถานที่", "คุณต้องการลบสถานที่นี้หรือไม่?", [
      { text: "ยกเลิก" },
      {
        text: "ลบ",
        onPress: () => {
          setSavedPlaces(savedPlaces.filter((p) => p.id !== id));
        },
        style: "destructive",
      },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <MapView
        provider={PROVIDER_DEFAULT}
        region={region}
        style={{ flex: 1 }}
        showsUserLocation={true}
        onLongPress={handleMapLongPress}
      >
        {selectedLocation && (
          <Marker
            coordinate={selectedLocation}
            title="Selected Location"
            pinColor="red"
          />
        )}

        {savedPlaces.map((place) => (
          <Marker
            key={place.id}
            coordinate={{
              latitude: place.latitude,
              longitude: place.longitude,
            }}
            title={place.name}
            description={place.description}
            pinColor="blue"
          />
        ))}
      </MapView>

      {/* กล่องข้อความบอกผู้ใช้ */}
      <View style={styles.hintBox}>
        <Text style={styles.hintText}>กดค้างบนแผนที่เพื่อปักหมุด</Text>
      </View>

      {/* รายการสถานที่ */}
      <View style={styles.placeList}>
        {/* ปุ่มบันทึกสถานที่ */}
        <View style={styles.saveBtnContainer}>
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={() => setModalVisible(true)}
          >
            <View style={styles.innerCircle}>
              <Text style={styles.btnText}>ปักหมุด</Text>
            </View>
          </TouchableOpacity>
        </View>
        <Text style={styles.listTitle}>📌 สถานที่ที่บันทึกไว้</Text>
        <FlatList
          data={savedPlaces}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.placeRow}>
              <TouchableOpacity
                style={styles.placeItem}
                onPress={() => goToPlace(item)}
              >
                <Text style={styles.placeName}>{item.name}</Text>
                <Text style={styles.placeDesc}>{item.description}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => deletePlace(item.id)}
              >
                <Text style={{ color: "white" }}>ลบ </Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </View>

      {/* Modal ฟอร์มบันทึก */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>บันทึกสถานที่</Text>
            <TextInput
              placeholder="ชื่อสถานที่"
              value={placeName}
              onChangeText={setPlaceName}
              style={styles.input}
            />
            <TextInput
              placeholder="คำบรรยาย"
              value={placeDesc}
              onChangeText={setPlaceDesc}
              style={styles.input}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalBtn} onPress={savePlace}>
                <Text>บันทึก </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#ddd" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text>ยกเลิก </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  hintBox: {
    position: "absolute",
    top: 40,
    left: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 10,
    borderRadius: 8,
  },
  hintText: { color: "white", fontWeight: "bold" },
  saveBtnContainer: {
    position: "absolute",
    top: -100,
    width: "100%",
    alignItems: "center",
  },
  saveBtnWrapper: {
    alignItems: "center",
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: "#4caf50",
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  innerCircle: {
    backgroundColor: "#66bb6a",
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },

  placeList: {
    position: "absolute",
    bottom: 0,
    backgroundColor: "white",
    width: "100%",
    maxHeight: "30%",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    padding: 10,
  },
  listTitle: { fontWeight: "bold", marginBottom: 5 },
  placeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  placeItem: {
    flex: 1,
    paddingVertical: 8,
  },
  placeName: { fontWeight: "bold" },
  placeDesc: { color: "gray" },
  deleteBtn: {
    backgroundColor: "red",
    padding: 8,
    borderRadius: 6,
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBox: {
    backgroundColor: "white",
    margin: 20,
    borderRadius: 8,
    padding: 20,
  },
  modalTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
  },
  modalBtns: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalBtn: {
    flex: 1,
    alignItems: "center",
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 6,
    backgroundColor: "#90ee90",
  },
});
