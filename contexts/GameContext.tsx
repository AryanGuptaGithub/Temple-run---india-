import AsyncStorage from "@react-native-async-storage/async-storage";
import createContextHook from "@nkzw/create-context-hook";
import { useEffect, useState } from "react";

export type Character = "arjun" | "meera" | "hanuman";

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

export interface GameStats {
  highScore: number;
  totalCoins: number;
  totalDistance: number;
  gamesPlayed: number;
  unlockedCharacters: Character[];
}

interface GameState {
  coins: number;
  highScore: number;
  currentCharacter: Character;
  settings: GameSettings;
  stats: GameStats;
  isLoading: boolean;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  updateHighScore: (score: number) => void;
  selectCharacter: (character: Character) => void;
  unlockCharacter: (character: Character) => boolean;
  updateSettings: (settings: Partial<GameSettings>) => void;
  updateStats: (stats: Partial<GameStats>) => void;
}

const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 70,
  sfxVolume: 80,
  musicEnabled: true,
  sfxEnabled: true,
};

const DEFAULT_STATS: GameStats = {
  highScore: 0,
  totalCoins: 0,
  totalDistance: 0,
  gamesPlayed: 0,
  unlockedCharacters: ["arjun"],
};

export const [GameProvider, useGame] = createContextHook((): GameState => {
  const [coins, setCoins] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [currentCharacter, setCurrentCharacter] = useState<Character>("arjun");
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState<GameStats>(DEFAULT_STATS);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadGameData();
  }, []);

  useEffect(() => {
    const save = async () => {
      if (!isLoading) {
        try {
          const data = {
            coins,
            highScore,
            currentCharacter,
            settings,
            stats,
          };
          await AsyncStorage.setItem("temple_runner_data", JSON.stringify(data));
        } catch (error) {
          console.error("Error saving game data:", error);
        }
      }
    };
    save();
  }, [coins, highScore, currentCharacter, settings, stats, isLoading]);

  const loadGameData = async () => {
    try {
      const savedData = await AsyncStorage.getItem("temple_runner_data");
      if (savedData) {
        const data = JSON.parse(savedData);
        setCoins(data.coins || 0);
        setHighScore(data.highScore || 0);
        setCurrentCharacter(data.currentCharacter || "arjun");
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
        setStats({ ...DEFAULT_STATS, ...data.stats });
      }
    } catch (error) {
      console.error("Error loading game data:", error);
    } finally {
      setIsLoading(false);
    }
  };



  const addCoins = (amount: number) => {
    setCoins((prev) => prev + amount);
    setStats((prev) => ({
      ...prev,
      totalCoins: prev.totalCoins + amount,
    }));
  };

  const spendCoins = (amount: number): boolean => {
    if (coins >= amount) {
      setCoins((prev) => prev - amount);
      return true;
    }
    return false;
  };

  const updateHighScore = (score: number) => {
    if (score > highScore) {
      setHighScore(score);
      setStats((prev) => ({
        ...prev,
        highScore: score,
      }));
    }
  };

  const selectCharacter = (character: Character) => {
    if (stats.unlockedCharacters.includes(character)) {
      setCurrentCharacter(character);
    }
  };

  const unlockCharacter = (character: Character): boolean => {
    if (!stats.unlockedCharacters.includes(character)) {
      const cost = character === "meera" ? 5000 : 10000;
      if (spendCoins(cost)) {
        setStats((prev) => ({
          ...prev,
          unlockedCharacters: [...prev.unlockedCharacters, character],
        }));
        return true;
      }
      return false;
    }
    return true;
  };

  const updateSettings = (newSettings: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const updateStats = (newStats: Partial<GameStats>) => {
    setStats((prev) => ({ ...prev, ...newStats }));
  };

  return {
    coins,
    highScore,
    currentCharacter,
    settings,
    stats,
    isLoading,
    addCoins,
    spendCoins,
    updateHighScore,
    selectCharacter,
    unlockCharacter,
    updateSettings,
    updateStats,
  };
});
