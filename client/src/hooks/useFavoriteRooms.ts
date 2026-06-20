import { useCallback, useEffect, useState } from "react";

const FAVORITE_ROOMS_KEY = "kh-hotel-favorite-rooms";

function readFavoriteRoomIds() {
  if (typeof window === "undefined") {
    return [] as number[];
  }

  try {
    const raw = window.localStorage.getItem(FAVORITE_ROOMS_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((value): value is number => Number.isInteger(value));
  } catch {
    return [];
  }
}

function writeFavoriteRoomIds(roomIds: number[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FAVORITE_ROOMS_KEY, JSON.stringify(roomIds));
}

export function useFavoriteRooms() {
  const [favoriteRoomIds, setFavoriteRoomIds] = useState<number[]>(() =>
    readFavoriteRoomIds()
  );

  useEffect(() => {
    const syncFavorites = () => {
      setFavoriteRoomIds(readFavoriteRoomIds());
    };

    window.addEventListener("storage", syncFavorites);
    window.addEventListener("focus", syncFavorites);

    return () => {
      window.removeEventListener("storage", syncFavorites);
      window.removeEventListener("focus", syncFavorites);
    };
  }, []);

  const toggleFavorite = useCallback((roomId: number) => {
    setFavoriteRoomIds(current => {
      const exists = current.includes(roomId);
      const next = exists
        ? current.filter(id => id !== roomId)
        : [...current, roomId];

      writeFavoriteRoomIds(next);
      return next;
    });
  }, []);

  return {
    favoriteRoomIds,
    isFavorite: (roomId: number) => favoriteRoomIds.includes(roomId),
    toggleFavorite,
  };
}
