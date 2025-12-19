import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { ArrowLeft, Pause } from "lucide-react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useGame } from "@/contexts/GameContext";
import Character from "@/components/Character";

const { width, height } = Dimensions.get("window");
const LANE_WIDTH = width / 3;
const PLAYER_SIZE = 60;
const BASE_SPEED = 5;
const SPEED_INCREASE = 0.5;
const OBSTACLE_HEIGHT = 60;
const COIN_SIZE = 30;

type ObstacleType = "pillar" | "gap" | "fire";
type Lane = 0 | 1 | 2;

interface Obstacle {
  id: string;
  type: ObstacleType;
  lane: Lane;
  y: number;
}

interface Coin {
  id: string;
  lane: Lane;
  y: number;
  collected: boolean;
}

type GameState = "countdown" | "playing" | "paused" | "gameover";

export default function GameScreen() {
  const { addCoins, updateHighScore, updateStats, stats, settings } = useGame();
  
  const [gameState, setGameState] = useState<GameState>("countdown");
  const [countdown, setCountdown] = useState<number>(3);
  const [currentLane, setCurrentLane] = useState<Lane>(1);
  const [isJumping, setIsJumping] = useState<boolean>(false);
  const [isSliding, setIsSliding] = useState<boolean>(false);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [coins, setCoins] = useState<Coin[]>([]);
  const [score, setScore] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [coinsCollected, setCoinsCollected] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(BASE_SPEED);
  const [gameOver, setGameOver] = useState<boolean>(false);

  const lanePosition = useRef(new Animated.Value(1)).current;
  const jumpPosition = useRef(new Animated.Value(0)).current;
  const obstacleIdCounter = useRef(0);
  const coinIdCounter = useRef(0);
  const gameLoopRef = useRef<number | null>(null);

  useEffect(() => {
    if (gameState === "countdown") {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setGameState("playing");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState]);

  const spawnObstacle = useCallback(() => {
    const types: ObstacleType[] = ["pillar", "gap", "fire"];
    const type = types[Math.floor(Math.random() * types.length)];
    const lane: Lane = Math.floor(Math.random() * 3) as Lane;

    setObstacles((prev) => [
      ...prev,
      {
        id: `obs-${obstacleIdCounter.current++}`,
        type,
        lane,
        y: -OBSTACLE_HEIGHT,
      },
    ]);
  }, []);

  const spawnCoin = useCallback(() => {
    const lane: Lane = Math.floor(Math.random() * 3) as Lane;
    setCoins((prev) => [
      ...prev,
      {
        id: `coin-${coinIdCounter.current++}`,
        lane,
        y: -COIN_SIZE,
        collected: false,
      },
    ]);
  }, []);

  const handleGameOver = useCallback(() => {
    if (gameOver) return;
    setGameOver(true);
    setGameState("gameover");

    if (settings.sfxEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }

    addCoins(coinsCollected);
    updateHighScore(score);
    updateStats({
      gamesPlayed: stats.gamesPlayed + 1,
      totalDistance: stats.totalDistance + Math.floor(distance),
    });
  }, [gameOver, settings.sfxEnabled, addCoins, coinsCollected, updateHighScore, score, updateStats, stats.gamesPlayed, stats.totalDistance, distance]);

  const checkCollisions = useCallback(() => {
    const playerY = height - 200;
    const playerLane = currentLane;

    obstacles.forEach((obs) => {
      if (
        obs.lane === playerLane &&
        Math.abs(obs.y - playerY) < OBSTACLE_HEIGHT &&
        !isJumping &&
        (obs.type !== "fire" || !isSliding)
      ) {
        handleGameOver();
      }
    });

    setCoins((prev) =>
      prev.map((coin) => {
        if (
          !coin.collected &&
          coin.lane === playerLane &&
          Math.abs(coin.y - playerY) < COIN_SIZE + 20
        ) {
          if (settings.sfxEnabled) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          setCoinsCollected((c) => c + 1);
          setScore((s) => s + 10);
          return { ...coin, collected: true };
        }
        return coin;
      })
    );
  }, [currentLane, obstacles, isJumping, isSliding, handleGameOver, settings.sfxEnabled]);

  const updateGame = useCallback((deltaTime: number) => {
    setDistance((prev) => {
      const newDistance = prev + speed * deltaTime * 10;
      const newSpeed = BASE_SPEED + Math.floor(newDistance / 500) * SPEED_INCREASE;
      setSpeed(Math.min(newSpeed, 25));
      setScore(Math.floor(newDistance));
      return newDistance;
    });

    setObstacles((prev) =>
      prev
        .map((obs) => ({ ...obs, y: obs.y + speed }))
        .filter((obs) => obs.y < height + 100)
    );

    setCoins((prev) =>
      prev
        .map((coin) => ({ ...coin, y: coin.y + speed }))
        .filter((coin) => coin.y < height + 100)
    );

    if (Math.random() < 0.02) {
      spawnObstacle();
    }

    if (Math.random() < 0.03) {
      spawnCoin();
    }

    checkCollisions();
  }, [speed, spawnObstacle, spawnCoin, checkCollisions]);

  const stopGameLoop = useCallback(() => {
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current);
      gameLoopRef.current = null;
    }
  }, []);

  const startGameLoop = useCallback(() => {
    let lastTime = Date.now();
    const loop = () => {
      const now = Date.now();
      const deltaTime = (now - lastTime) / 1000;
      lastTime = now;

      updateGame(deltaTime);
      gameLoopRef.current = requestAnimationFrame(loop);
    };
    gameLoopRef.current = requestAnimationFrame(loop);
  }, [updateGame]);

  useEffect(() => {
    if (gameState === "playing") {
      startGameLoop();
    } else {
      stopGameLoop();
    }
    return () => stopGameLoop();
  }, [gameState, startGameLoop, stopGameLoop]);

  const handleSwipe = useCallback(
    (direction: "up" | "down" | "left" | "right") => {
      if (gameState !== "playing") return;

      if (direction === "up" && !isJumping) {
        setIsJumping(true);
        Animated.sequence([
          Animated.timing(jumpPosition, {
            toValue: -120,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(jumpPosition, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => setIsJumping(false));
      } else if (direction === "down" && !isSliding) {
        setIsSliding(true);
        setTimeout(() => setIsSliding(false), 600);
      } else if (direction === "left" && currentLane > 0) {
        const newLane = (currentLane - 1) as Lane;
        setCurrentLane(newLane);
        Animated.spring(lanePosition, {
          toValue: newLane,
          friction: 8,
          useNativeDriver: true,
        }).start();
      } else if (direction === "right" && currentLane < 2) {
        const newLane = (currentLane + 1) as Lane;
        setCurrentLane(newLane);
        Animated.spring(lanePosition, {
          toValue: newLane,
          friction: 8,
          useNativeDriver: true,
        }).start();
      }
    },
    [gameState, currentLane, isJumping, isSliding, jumpPosition, lanePosition]
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderRelease: (_, gestureState) => {
        const { dx, dy } = gestureState;
        const threshold = 30;

        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > threshold) {
          handleSwipe(dx > 0 ? "right" : "left");
        } else if (Math.abs(dy) > threshold) {
          handleSwipe(dy > 0 ? "down" : "up");
        }
      },
    })
  ).current;

  const handlePause = () => {
    if (gameState === "playing") {
      setGameState("paused");
    } else if (gameState === "paused") {
      setGameState("playing");
    }
  };

  const handleRestart = () => {
    setGameState("countdown");
    setCountdown(3);
    setCurrentLane(1);
    setIsJumping(false);
    setIsSliding(false);
    setObstacles([]);
    setCoins([]);
    setScore(0);
    setDistance(0);
    setCoinsCollected(0);
    setSpeed(BASE_SPEED);
    setGameOver(false);
    lanePosition.setValue(1);
    jumpPosition.setValue(0);
  };

  const handleMainMenu = () => {
    router.back();
  };

  const translateX = lanePosition.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, LANE_WIDTH, LANE_WIDTH * 2],
  });

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <LinearGradient
        colors={["#FFA500", "#FF8C00", "#FF6347"]}
        style={styles.gradient}
      >
        {gameState === "countdown" && countdown > 0 && (
          <View style={styles.countdownContainer}>
            <Text style={styles.countdownText}>{countdown}</Text>
          </View>
        )}

        {gameState === "playing" && (
          <>
            <View style={styles.hud}>
              <View style={styles.hudLeft}>
                <Text style={styles.scoreText}>{score}</Text>
                <Text style={styles.hudLabel}>Score</Text>
              </View>
              <TouchableOpacity onPress={handlePause} style={styles.pauseButton}>
                <Pause color="#FFFFFF" size={28} />
              </TouchableOpacity>
              <View style={styles.hudRight}>
                <Text style={styles.coinsText}>{coinsCollected}</Text>
                <Text style={styles.hudLabel}>Coins</Text>
              </View>
            </View>

            <View style={styles.lanes}>
              <View style={[styles.lane, styles.laneBorder]} />
              <View style={[styles.lane, styles.laneBorder]} />
              <View style={styles.lane} />
            </View>

            {obstacles.map((obs) => (
              <View
                key={obs.id}
                style={[
                  styles.obstacle,
                  {
                    left: obs.lane * LANE_WIDTH + (LANE_WIDTH - OBSTACLE_HEIGHT) / 2,
                    top: obs.y,
                    backgroundColor:
                      obs.type === "fire"
                        ? "#FF4500"
                        : obs.type === "gap"
                        ? "#654321"
                        : "#8B4513",
                  },
                ]}
              />
            ))}

            {coins
              .filter((c) => !c.collected)
              .map((coin) => (
                <View
                  key={coin.id}
                  style={[
                    styles.coin,
                    {
                      left: coin.lane * LANE_WIDTH + (LANE_WIDTH - COIN_SIZE) / 2,
                      top: coin.y,
                    },
                  ]}
                >
                  <Text style={styles.coinSymbol}>₹</Text>
                </View>
              ))}

            <Animated.View
              style={[
                styles.player,
                {
                  transform: [
                    { translateX },
                    { translateY: jumpPosition },
                  ],
                },
              ]}
            >
              <Character
                isJumping={isJumping}
                isSliding={isSliding}
                animationSpeed={speed}
              />
            </Animated.View>
          </>
        )}

        {gameState === "paused" && (
          <View style={styles.overlayContainer}>
            <View style={styles.pauseMenu}>
              <Text style={styles.pauseTitle}>PAUSED</Text>
              <TouchableOpacity style={styles.menuButton} onPress={handlePause}>
                <Text style={styles.menuButtonText}>Resume</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuButton} onPress={handleRestart}>
                <Text style={styles.menuButtonText}>Restart</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuButton, styles.menuButtonSecondary]}
                onPress={handleMainMenu}
              >
                <Text style={styles.menuButtonText}>Main Menu</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {gameState === "gameover" && (
          <View style={styles.overlayContainer}>
            <View style={styles.gameOverMenu}>
              <Text style={styles.gameOverTitle}>GAME OVER</Text>
              <View style={styles.finalStats}>
                <View style={styles.statRow}>
                  <Text style={styles.statRowLabel}>Score:</Text>
                  <Text style={styles.statRowValue}>{score}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statRowLabel}>Distance:</Text>
                  <Text style={styles.statRowValue}>{Math.floor(distance)}m</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statRowLabel}>Coins:</Text>
                  <Text style={styles.statRowValue}>{coinsCollected}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.menuButton} onPress={handleRestart}>
                <Text style={styles.menuButtonText}>Play Again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuButton, styles.menuButtonSecondary]}
                onPress={handleMainMenu}
              >
                <Text style={styles.menuButtonText}>Main Menu</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <TouchableOpacity style={styles.backButton} onPress={handleMainMenu}>
          <ArrowLeft color="#FFFFFF" size={24} />
        </TouchableOpacity>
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
  hud: {
    position: "absolute" as const,
    top: 50,
    left: 0,
    right: 0,
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  hudLeft: {
    alignItems: "center" as const,
  },
  hudRight: {
    alignItems: "center" as const,
  },
  scoreText: {
    fontSize: 32,
    fontWeight: "bold" as const,
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  coinsText: {
    fontSize: 28,
    fontWeight: "bold" as const,
    color: "#FFD700",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  hudLabel: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#FFFFFF",
    marginTop: 4,
  },
  pauseButton: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    padding: 12,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  lanes: {
    position: "absolute" as const,
    top: 0,
    left: 0,
    right: 0,
    height: "100%",
    flexDirection: "row" as const,
  },
  lane: {
    flex: 1 as const,
  },
  laneBorder: {
    borderRightWidth: 2,
    borderRightColor: "rgba(255, 255, 255, 0.3)",
  },
  player: {
    position: "absolute" as const,
    bottom: 150,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    justifyContent: "center" as const,
    alignItems: "center" as const,
  },
  obstacle: {
    position: "absolute" as const,
    width: OBSTACLE_HEIGHT,
    height: OBSTACLE_HEIGHT,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000000",
  },
  coin: {
    position: "absolute" as const,
    width: COIN_SIZE,
    height: COIN_SIZE,
    backgroundColor: "#FFD700",
    borderRadius: COIN_SIZE / 2,
    borderWidth: 2,
    borderColor: "#FFA500",
    justifyContent: "center" as const,
    alignItems: "center" as const,
  },
  coinSymbol: {
    fontSize: 18,
    fontWeight: "bold" as const,
    color: "#8B4513",
  },
  countdownContainer: {
    flex: 1 as const,
    justifyContent: "center" as const,
    alignItems: "center" as const,
  },
  countdownText: {
    fontSize: 120,
    fontWeight: "900" as const,
    color: "#FFFFFF",
    textShadowColor: "rgba(139, 0, 0, 0.8)",
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 8,
  },
  overlayContainer: {
    position: "absolute" as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center" as const,
    alignItems: "center" as const,
    zIndex: 20,
  },
  pauseMenu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 30,
    alignItems: "center" as const,
    minWidth: 300,
  },
  pauseTitle: {
    fontSize: 36,
    fontWeight: "900" as const,
    color: "#8B0000",
    marginBottom: 30,
  },
  gameOverMenu: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 30,
    alignItems: "center" as const,
    minWidth: 320,
  },
  gameOverTitle: {
    fontSize: 42,
    fontWeight: "900" as const,
    color: "#8B0000",
    marginBottom: 20,
  },
  finalStats: {
    width: "100%",
    marginBottom: 30,
    backgroundColor: "#FFF8DC",
    borderRadius: 10,
    padding: 20,
  },
  statRow: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    marginVertical: 8,
  },
  statRowLabel: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#8B4513",
  },
  statRowValue: {
    fontSize: 20,
    fontWeight: "bold" as const,
    color: "#8B0000",
  },
  menuButton: {
    backgroundColor: "#8B0000",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginVertical: 8,
    width: "100%",
  },
  menuButtonSecondary: {
    backgroundColor: "#FF6347",
  },
  menuButtonText: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    textAlign: "center" as const,
  },
  backButton: {
    position: "absolute" as const,
    top: 50,
    left: 20,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    padding: 10,
    borderRadius: 25,
    zIndex: 5,
  },
});
