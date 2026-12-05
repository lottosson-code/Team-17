export interface PlayerStats {
  maxHitpoints: number;
}

export const DEFAULT_PLAYER_STATS: Readonly<PlayerStats> = {
  maxHitpoints: 100,
};

export const PLAYER_STATS_STORAGE_KEY = 'team17_math_rpg_player_stats_v1';

export class PlayerStatsStore {
  private static instance: PlayerStatsStore | null = null;
  private stats: PlayerStats;
  private memoryFallback: string | null = null;

  constructor() {
    this.stats = this.load();
  }

  public static getInstance(): PlayerStatsStore {
    if (!PlayerStatsStore.instance) {
      PlayerStatsStore.instance = new PlayerStatsStore();
    }
    return PlayerStatsStore.instance;
  }

  public static resetInstance(): void {
    PlayerStatsStore.instance = null;
  }

  public getStats(): PlayerStats {
    return { ...this.stats };
  }

  public setMaxHitpoints(maxHitpoints: number): PlayerStats {
    this.stats = {
      maxHitpoints: Math.max(DEFAULT_PLAYER_STATS.maxHitpoints, Math.floor(maxHitpoints)),
    };
    this.save();
    return this.getStats();
  }

  public reset(): PlayerStats {
    this.stats = { ...DEFAULT_PLAYER_STATS };
    this.save();
    return this.getStats();
  }

  private getStorage(): Storage | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
      if (
        typeof globalThis !== 'undefined' &&
        (globalThis as unknown as { localStorage?: Storage }).localStorage
      ) {
        return (globalThis as unknown as { localStorage: Storage }).localStorage;
      }
    } catch {
      return null;
    }
    return null;
  }

  private load(): PlayerStats {
    try {
      const storage = this.getStorage();
      const raw = storage ? storage.getItem(PLAYER_STATS_STORAGE_KEY) : this.memoryFallback;
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PlayerStats>;
        if (typeof parsed.maxHitpoints === 'number' && parsed.maxHitpoints >= DEFAULT_PLAYER_STATS.maxHitpoints) {
          return { maxHitpoints: parsed.maxHitpoints };
        }
      }
    } catch {
      // Fall back to default stats if storage is unavailable or malformed
    }
    return { ...DEFAULT_PLAYER_STATS };
  }

  private save(): void {
    const json = JSON.stringify(this.stats);
    try {
      const storage = this.getStorage();
      if (storage) {
        storage.setItem(PLAYER_STATS_STORAGE_KEY, json);
      } else {
        this.memoryFallback = json;
      }
    } catch {
      this.memoryFallback = json;
    }
  }
}

export const playerStatsStore = PlayerStatsStore.getInstance();