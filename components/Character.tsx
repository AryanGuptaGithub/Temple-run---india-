import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

interface CharacterProps {
  isJumping: boolean;
  isSliding: boolean;
  animationSpeed: number;
}

export default function Character({ isJumping, isSliding, animationSpeed }: CharacterProps) {
  const runCycleRef = useRef(new Animated.Value(0));
  const gamchaFloatRef = useRef(new Animated.Value(0));
  const bodyBounceRef = useRef(new Animated.Value(0));
  
  const runCycle = runCycleRef.current;
  const gamchaFloat = gamchaFloatRef.current;
  const bodyBounce = bodyBounceRef.current;

  useEffect(() => {
    if (!isJumping && !isSliding) {
      const runSpeed = 400 - (animationSpeed * 10);
      
      Animated.loop(
        Animated.sequence([
          Animated.timing(runCycle, {
            toValue: 1,
            duration: runSpeed,
            useNativeDriver: true,
          }),
          Animated.timing(runCycle, {
            toValue: 0,
            duration: runSpeed,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(bodyBounce, {
            toValue: -3,
            duration: runSpeed / 2,
            useNativeDriver: true,
          }),
          Animated.timing(bodyBounce, {
            toValue: 0,
            duration: runSpeed / 2,
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(gamchaFloat, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(gamchaFloat, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [isJumping, isSliding, animationSpeed, runCycle, bodyBounce, gamchaFloat]);

  const leftArmRotation = runCycle.interpolate({
    inputRange: [0, 1],
    outputRange: ["-30deg", "30deg"],
  });

  const rightArmRotation = runCycle.interpolate({
    inputRange: [0, 1],
    outputRange: ["30deg", "-30deg"],
  });

  const leftLegRotation = runCycle.interpolate({
    inputRange: [0, 1],
    outputRange: ["25deg", "-25deg"],
  });

  const rightLegRotation = runCycle.interpolate({
    inputRange: [0, 1],
    outputRange: ["-25deg", "25deg"],
  });

  const gamchaRotation = gamchaFloat.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "15deg"],
  });

  const gamchaTranslateY = gamchaFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4],
  });

  const jumpArmRotation = isJumping ? "90deg" : "0deg";
  const jumpLegRotation = isJumping ? "-40deg" : "0deg";
  const slideBodyRotation = isSliding ? "80deg" : "0deg";

  return (
    <Animated.View
      style={[
        styles.characterContainer,
        {
          transform: [
            { translateY: bodyBounce },
            { rotate: slideBodyRotation },
          ],
        },
      ]}
    >
      <View style={styles.character}>
        <View style={styles.head}>
          <View style={styles.hair} />
          <View style={styles.face}>
            <View style={styles.tilak} />
            <View style={styles.eyesContainer}>
              <View style={styles.eye} />
              <View style={styles.eye} />
            </View>
          </View>
          <View style={styles.mala} />
        </View>

        <View style={styles.torso}>
          <View style={styles.chest} />
          <View style={styles.waistband} />
          
          <Animated.View
            style={[
              styles.gamcha,
              {
                transform: [
                  { rotate: isJumping ? "25deg" : gamchaRotation },
                  { translateY: gamchaTranslateY },
                ],
              },
            ]}
          />

          <Animated.View
            style={[
              styles.armLeft,
              {
                transform: [
                  { rotate: isJumping ? jumpArmRotation : isSliding ? "-45deg" : leftArmRotation },
                ],
              },
            ]}
          >
            <View style={styles.forearm} />
            <View style={styles.hand} />
          </Animated.View>

          <Animated.View
            style={[
              styles.armRight,
              {
                transform: [
                  { rotate: isJumping ? jumpArmRotation : isSliding ? "120deg" : rightArmRotation },
                ],
              },
            ]}
          >
            <View style={styles.forearm} />
            <View style={styles.hand} />
            <View style={styles.kada} />
          </Animated.View>
        </View>

        <View style={styles.lowerBody}>
          <View style={styles.dhoti} />

          <Animated.View
            style={[
              styles.legLeft,
              {
                transform: [
                  { rotate: isJumping ? jumpLegRotation : isSliding ? "-30deg" : leftLegRotation },
                ],
              },
            ]}
          >
            <View style={styles.shin} />
            <View style={styles.foot} />
          </Animated.View>

          <Animated.View
            style={[
              styles.legRight,
              {
                transform: [
                  { rotate: isJumping ? jumpLegRotation : isSliding ? "70deg" : rightLegRotation },
                ],
              },
            ]}
          >
            <View style={styles.shin} />
            <View style={styles.foot} />
          </Animated.View>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  characterContainer: {
    width: 70,
    height: 70,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  character: {
    width: 70,
    height: 70,
    position: "relative" as const,
  },

  head: {
    position: "absolute" as const,
    top: 0,
    left: 22,
    width: 26,
    height: 26,
    zIndex: 10,
  },
  hair: {
    position: "absolute" as const,
    top: 0,
    left: 2,
    width: 22,
    height: 14,
    backgroundColor: "#1A1A1A",
    borderTopLeftRadius: 11,
    borderTopRightRadius: 11,
    zIndex: 1,
  },
  face: {
    position: "absolute" as const,
    top: 6,
    left: 3,
    width: 20,
    height: 20,
    backgroundColor: "#8B6F47",
    borderRadius: 10,
    zIndex: 2,
    borderWidth: 1,
    borderColor: "#654321",
  },
  tilak: {
    position: "absolute" as const,
    top: 2,
    left: 8,
    width: 3,
    height: 10,
    backgroundColor: "#DC143C",
    borderRadius: 2,
  },
  eyesContainer: {
    position: "absolute" as const,
    top: 8,
    left: 4,
    flexDirection: "row" as const,
    gap: 6,
  },
  eye: {
    width: 3,
    height: 3,
    backgroundColor: "#000000",
    borderRadius: 2,
  },
  mala: {
    position: "absolute" as const,
    top: 23,
    left: 5,
    width: 16,
    height: 8,
    borderWidth: 2,
    borderColor: "#8B4513",
    borderTopWidth: 0,
    borderRadius: 8,
    zIndex: 3,
  },

  torso: {
    position: "absolute" as const,
    top: 24,
    left: 20,
    width: 30,
    height: 26,
    zIndex: 5,
  },
  chest: {
    width: 30,
    height: 26,
    backgroundColor: "#8B6F47",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#654321",
  },
  waistband: {
    position: "absolute" as const,
    bottom: 0,
    left: 0,
    width: 30,
    height: 6,
    backgroundColor: "#FF8C00",
    borderRadius: 3,
  },
  gamcha: {
    position: "absolute" as const,
    top: 4,
    left: -8,
    width: 12,
    height: 28,
    backgroundColor: "#DC143C",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#8B0000",
    zIndex: -1,
  },

  armLeft: {
    position: "absolute" as const,
    top: 2,
    left: -10,
    width: 10,
    height: 20,
    transformOrigin: "top center" as const,
    zIndex: 4,
  },
  armRight: {
    position: "absolute" as const,
    top: 2,
    right: -10,
    width: 10,
    height: 20,
    transformOrigin: "top center" as const,
    zIndex: 4,
  },
  forearm: {
    width: 8,
    height: 16,
    backgroundColor: "#8B6F47",
    borderRadius: 4,
    marginLeft: 1,
  },
  hand: {
    width: 6,
    height: 6,
    backgroundColor: "#A0826D",
    borderRadius: 3,
    marginTop: 1,
    marginLeft: 2,
  },
  kada: {
    position: "absolute" as const,
    top: 12,
    left: 2,
    width: 6,
    height: 4,
    backgroundColor: "#FFD700",
    borderRadius: 2,
    borderWidth: 1,
    borderColor: "#DAA520",
  },

  lowerBody: {
    position: "absolute" as const,
    top: 48,
    left: 18,
    width: 34,
    height: 22,
    zIndex: 3,
  },
  dhoti: {
    position: "absolute" as const,
    top: 0,
    left: 6,
    width: 22,
    height: 12,
    backgroundColor: "#FFF8DC",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#F5DEB3",
  },

  legLeft: {
    position: "absolute" as const,
    top: 6,
    left: 4,
    width: 10,
    height: 16,
    transformOrigin: "top center" as const,
  },
  legRight: {
    position: "absolute" as const,
    top: 6,
    right: 4,
    width: 10,
    height: 16,
    transformOrigin: "top center" as const,
  },
  shin: {
    width: 8,
    height: 12,
    backgroundColor: "#8B6F47",
    borderRadius: 4,
    marginLeft: 1,
  },
  foot: {
    width: 10,
    height: 4,
    backgroundColor: "#A0826D",
    borderRadius: 2,
    marginTop: 1,
  },
});
