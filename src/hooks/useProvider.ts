import {
  ADMIN_USER_STORAGE_KEY,
  getCachedStoredUserDataSnapshot,
  onSessionCleared,
  onSessionPersisted,
  type StoredUserData,
} from "@/lib/auth/session";
import { useSyncExternalStore } from "react";

function subscribeUserData(onStoreChange: () => void): () => void {
  const unsubClear = onSessionCleared(onStoreChange);
  const unsubPersist = onSessionPersisted(onStoreChange);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === ADMIN_USER_STORAGE_KEY || event.key === null) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    unsubClear();
    unsubPersist();
    window.removeEventListener("storage", handleStorage);
  };
}

function getServerUserDataSnapshot(): StoredUserData | null {
  return null;
}

export function useUserData(): StoredUserData | null {
  return useSyncExternalStore(
    subscribeUserData,
    getCachedStoredUserDataSnapshot,
    getServerUserDataSnapshot
  );
}
