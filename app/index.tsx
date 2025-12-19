import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Trophy, Settings as SettingsIcon, Volume2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGame } from "@/contexts/GameContext";



export default function MainMenuScreen() {
  const { coins, highScore, isLoading } = useGame();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.9));
  const [titleAnim] = useState(new Animated.Value(-50));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(titleAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim, titleAnim]);

  const handlePlayPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/game" as any);
  };

  const handleSettingsPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/settings" as any);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FF6B35", "#F7931E", "#FDC830"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
              },
            ]}
          >
            <Animated.View
              style={[
                styles.titleContainer,
                {
                  transform: [{ translateY: titleAnim }],
                },
              ]}
            >
              <View style={styles.titleWrapper}>
                <Text style={styles.titleHindi}>मंदिर धावक</Text>
                <Text style={styles.title}>TEMPLE RUNNER</Text>
                <Text style={styles.subtitle}>Ancient India Adventure</Text>
              </View>

              <View style={styles.ornamentTop} />
              <View style={styles.ornamentBottom} />
            </Animated.View>

            <Animated.View
              style={[
                styles.statsContainer,
                {
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <View style={styles.statBox}>
                <Trophy color="#FFD700" size={28} />
                <Text style={styles.statValue}>{highScore}</Text>
                <Text style={styles.statLabel}>High Score</Text>
              </View>

              <View style={styles.statBox}>
                <View style={styles.coinIcon}>
                  <Text style={styles.coinText}>₹</Text>
                </View>
                <Text style={styles.statValue}>{coins}</Text>
                <Text style={styles.statLabel}>Coins</Text>
              </View>
            </Animated.View>

            <Animated.View
              style={[
                styles.buttonsContainer,
                {
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <TouchableOpacity
                style={styles.playButton}
                onPress={handlePlayPress}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={["#8B0000", "#DC143C", "#8B0000"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.playButtonGradient}
                >
                  <Text style={styles.playButtonText}>PLAY</Text>
                  <Text style={styles.playButtonHindi}>खेलें</Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.secondaryButtons}>
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={handleSettingsPress}
                  activeOpacity={0.7}
                >
                  <SettingsIcon color="#FFFFFF" size={24} />
                  <Text style={styles.secondaryButtonText}>Settings</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryButton}
                  activeOpacity={0.7}
                  disabled
                >
                  <Volume2 color="#FFFFFF" size={24} />
                  <Text style={styles.secondaryButtonText}>Music</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>

            <View style={styles.decorativeElements}>
              <View style={styles.lotus} />
              <View style={[styles.lotus, styles.lotusRight]} />
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1 as const,
  },
  gradient: {
    flex: 1 as const,
  },
  safeArea: {
    flex: 1 as const,
  },
  content: {
    flex: 1 as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1 as const,
    justifyContent: "center" as const,
    alignItems: "center" as const,
    backgroundColor: "#FF6B35",
  },
  loadingText: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#FFFFFF",
  },
  titleContainer: {
    alignItems: "center" as const,
    marginTop: 20,
  },
  titleWrapper: {
    alignItems: "center" as const,
    zIndex: 1,
  },
  titleHindi: {
    fontSize: 32,
    fontWeight: "bold" as const,
    color: "#8B0000",
    textShadowColor: "rgba(255, 255, 255, 0.5)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 8,
  },
  title: {
    fontSize: 48,
    fontWeight: "900" as const,
    color: "#FFFFFF",
    textShadowColor: "rgba(139, 0, 0, 0.8)",
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 6,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFF8DC",
    marginTop: 8,
    letterSpacing: 3,
    textTransform: "uppercase" as const,
  },
  ornamentTop: {
    position: "absolute" as const,
    top: -20,
    width: 80,
    height: 4,
    backgroundColor: "#8B0000",
    borderRadius: 2,
  },
  ornamentBottom: {
    position: "absolute" as const,
    bottom: -20,
    width: 120,
    height: 4,
    backgroundColor: "#8B0000",
    borderRadius: 2,
  },
  statsContainer: {
    flexDirection: "row" as const,
    justifyContent: "space-around" as const,
    width: "100%",
    marginTop: 40,
  },
  statBox: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 20,
    padding: 20,
    alignItems: "center" as const,
    minWidth: 140,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.4)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  coinIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFD700",
    justifyContent: "center" as const,
    alignItems: "center" as const,
    borderWidth: 2,
    borderColor: "#FFA500",
  },
  coinText: {
    fontSize: 20,
    fontWeight: "bold" as const,
    color: "#8B4513",
  },
  statValue: {
    fontSize: 32,
    fontWeight: "bold" as const,
    color: "#FFFFFF",
    marginTop: 12,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#FFF8DC",
    marginTop: 4,
    letterSpacing: 1,
  },
  buttonsContainer: {
    width: "100%",
    alignItems: "center" as const,
    gap: 20,
  },
  playButton: {
    width: "80%",
    height: 80,
    borderRadius: 40,
    overflow: "hidden" as const,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  playButtonGradient: {
    flex: 1 as const,
    justifyContent: "center" as const,
    alignItems: "center" as const,
    borderWidth: 3,
    borderColor: "#FFD700",
    borderRadius: 40,
  },
  playButtonText: {
    fontSize: 36,
    fontWeight: "900" as const,
    color: "#FFFFFF",
    letterSpacing: 4,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  playButtonHindi: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#FFD700",
    marginTop: 4,
  },
  secondaryButtons: {
    flexDirection: "row" as const,
    gap: 15,
    width: "80%",
    justifyContent: "space-around" as const,
  },
  secondaryButton: {
    backgroundColor: "rgba(139, 0, 0, 0.6)",
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 25,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 10,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
    flex: 1 as const,
    justifyContent: "center" as const,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  decorativeElements: {
    position: "absolute" as const,
    bottom: 100,
    width: "100%",
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    paddingHorizontal: 20,
  },
  lotus: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 192, 203, 0.4)",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  lotusRight: {
    alignSelf: "flex-end" as const,
  },
});
