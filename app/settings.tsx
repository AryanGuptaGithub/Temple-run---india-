import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Volume2, VolumeX, Music, MicOff, X } from "lucide-react-native";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useGame } from "@/contexts/GameContext";

export default function SettingsScreen() {
  const { settings, updateSettings } = useGame();
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    updateSettings(localSettings);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const handleCancel = () => {
    router.back();
  };

  const toggleMusic = () => {
    setLocalSettings((prev) => ({
      ...prev,
      musicEnabled: !prev.musicEnabled,
    }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const toggleSFX = () => {
    setLocalSettings((prev) => ({
      ...prev,
      sfxEnabled: !prev.sfxEnabled,
    }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const adjustMusicVolume = (delta: number) => {
    setLocalSettings((prev) => ({
      ...prev,
      musicVolume: Math.max(0, Math.min(100, prev.musicVolume + delta)),
    }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const adjustSFXVolume = (delta: number) => {
    setLocalSettings((prev) => ({
      ...prev,
      sfxVolume: Math.max(0, Math.min(100, prev.sfxVolume + delta)),
    }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={true}
      onRequestClose={handleCancel}
    >
      <Pressable style={styles.overlay} onPress={handleCancel}>
        <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
          <LinearGradient
            colors={["#FF6B35", "#F7931E", "#FDC830"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
          >
            <View style={styles.header}>
              <Text style={styles.title}>Settings</Text>
              <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
                <X color="#FFFFFF" size={28} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Audio</Text>

                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    {localSettings.musicEnabled ? (
                      <Music color="#8B0000" size={24} />
                    ) : (
                      <MicOff color="#8B0000" size={24} />
                    )}
                    <Text style={styles.settingLabel}>Background Music</Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.toggle,
                      localSettings.musicEnabled && styles.toggleActive,
                    ]}
                    onPress={toggleMusic}
                  >
                    <View
                      style={[
                        styles.toggleThumb,
                        localSettings.musicEnabled && styles.toggleThumbActive,
                      ]}
                    />
                  </TouchableOpacity>
                </View>

                {localSettings.musicEnabled && (
                  <View style={styles.volumeControl}>
                    <Text style={styles.volumeLabel}>Volume: {localSettings.musicVolume}%</Text>
                    <View style={styles.volumeButtons}>
                      <TouchableOpacity
                        style={styles.volumeButton}
                        onPress={() => adjustMusicVolume(-10)}
                      >
                        <Text style={styles.volumeButtonText}>-</Text>
                      </TouchableOpacity>
                      <View style={styles.volumeBar}>
                        <View
                          style={[
                            styles.volumeBarFill,
                            { width: `${localSettings.musicVolume}%` },
                          ]}
                        />
                      </View>
                      <TouchableOpacity
                        style={styles.volumeButton}
                        onPress={() => adjustMusicVolume(10)}
                      >
                        <Text style={styles.volumeButtonText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    {localSettings.sfxEnabled ? (
                      <Volume2 color="#8B0000" size={24} />
                    ) : (
                      <VolumeX color="#8B0000" size={24} />
                    )}
                    <Text style={styles.settingLabel}>Sound Effects</Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.toggle,
                      localSettings.sfxEnabled && styles.toggleActive,
                    ]}
                    onPress={toggleSFX}
                  >
                    <View
                      style={[
                        styles.toggleThumb,
                        localSettings.sfxEnabled && styles.toggleThumbActive,
                      ]}
                    />
                  </TouchableOpacity>
                </View>

                {localSettings.sfxEnabled && (
                  <View style={styles.volumeControl}>
                    <Text style={styles.volumeLabel}>Volume: {localSettings.sfxVolume}%</Text>
                    <View style={styles.volumeButtons}>
                      <TouchableOpacity
                        style={styles.volumeButton}
                        onPress={() => adjustSFXVolume(-10)}
                      >
                        <Text style={styles.volumeButtonText}>-</Text>
                      </TouchableOpacity>
                      <View style={styles.volumeBar}>
                        <View
                          style={[
                            styles.volumeBarFill,
                            { width: `${localSettings.sfxVolume}%` },
                          ]}
                        />
                      </View>
                      <TouchableOpacity
                        style={styles.volumeButton}
                        onPress={() => adjustSFXVolume(10)}
                      >
                        <Text style={styles.volumeButtonText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            </ScrollView>

            <View style={styles.footer}>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save Settings</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1 as const,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end" as const,
  },
  modalContent: {
    height: "80%",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: "hidden" as const,
  },
  gradient: {
    flex: 1 as const,
  },
  header: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    paddingHorizontal: 20,
    paddingVertical: 25,
    borderBottomWidth: 2,
    borderBottomColor: "rgba(255, 255, 255, 0.3)",
  },
  title: {
    fontSize: 32,
    fontWeight: "900" as const,
    color: "#FFFFFF",
    textShadowColor: "rgba(139, 0, 0, 0.5)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  closeButton: {
    backgroundColor: "rgba(139, 0, 0, 0.5)",
    padding: 8,
    borderRadius: 20,
  },
  scrollView: {
    flex: 1 as const,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#8B0000",
    marginBottom: 15,
    textShadowColor: "rgba(255, 255, 255, 0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  settingRow: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
  },
  settingInfo: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 15,
  },
  settingLabel: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#8B0000",
  },
  toggle: {
    width: 60,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#CCCCCC",
    justifyContent: "center" as const,
    padding: 3,
  },
  toggleActive: {
    backgroundColor: "#4CAF50",
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  toggleThumbActive: {
    alignSelf: "flex-end" as const,
  },
  volumeControl: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },
  volumeLabel: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#8B4513",
    marginBottom: 10,
    textAlign: "center" as const,
  },
  volumeButtons: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 10,
  },
  volumeButton: {
    width: 40,
    height: 40,
    backgroundColor: "#8B0000",
    borderRadius: 20,
    justifyContent: "center" as const,
    alignItems: "center" as const,
  },
  volumeButtonText: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#FFFFFF",
  },
  volumeBar: {
    flex: 1 as const,
    height: 10,
    backgroundColor: "#E0E0E0",
    borderRadius: 5,
    overflow: "hidden" as const,
  },
  volumeBarFill: {
    height: "100%",
    backgroundColor: "#8B0000",
    borderRadius: 5,
  },
  footer: {
    padding: 20,
    borderTopWidth: 2,
    borderTopColor: "rgba(255, 255, 255, 0.3)",
  },
  saveButton: {
    backgroundColor: "#8B0000",
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: "center" as const,
    borderWidth: 3,
    borderColor: "#FFD700",
  },
  saveButtonText: {
    fontSize: 20,
    fontWeight: "800" as const,
    color: "#FFFFFF",
    letterSpacing: 1,
  },
});
