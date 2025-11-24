import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { toast } from "sonner";
import type { CaffeineEntry, StatusType } from "@/types";
import { caffeineAPI, getToken } from "@/lib/api";

interface CaffeineContextType {
  currentIntake: number;
  dailyLimit: number;
  entries: CaffeineEntry[];
  addCaffeine: (entry: Omit<CaffeineEntry, "id" | "timestamp">) => void;
  removeCaffeine: (entryId: string) => void;
  removeMultipleCaffeine: (entryIds: string[]) => void;
  getCaffeineStatus: () => StatusType;
  remainingCaffeine: number;
  hasShownHighAlert: boolean;
}

const CaffeineContext = createContext<CaffeineContextType | undefined>(
  undefined,
);

const DEFAULT_DAILY_LIMIT = 400; // mg (기본값)
const STORAGE_KEY = "caffeine_tracker_data";
const ALERT_SHOWN_KEY = "caffeine_alert_shown";
const CAFFEINE_HALF_LIFE_HOURS = 5; // 카페인 반감기 (5시간 기준)

function calculateDecayedIntake(entries: CaffeineEntry[], now: Date): number {
  return entries.reduce((total, entry) => {
    const timestamp = new Date(entry.timestamp).getTime();
    const diffMs = now.getTime() - timestamp;

    if (diffMs <= 0) return total;

    const hoursElapsed = diffMs / (1000 * 60 * 60);
    const decayedAmount =
      entry.caffeine * Math.pow(0.5, hoursElapsed / CAFFEINE_HALF_LIFE_HOURS);

    return total + decayedAmount;
  }, 0);
}

export function CaffeineProvider({ children }: { children: ReactNode }) {
  const [dailyLimit, setDailyLimit] = useState(DEFAULT_DAILY_LIMIT);
  const [entries, setEntries] = useState<CaffeineEntry[]>([]);
  const [hasShownHighAlert, setHasShownHighAlert] = useState(false);
  const [lastResetDate, setLastResetDate] = useState<string>("");
  const [now, setNow] = useState<Date>(new Date());

  const currentIntake = calculateDecayedIntake(entries, now);

  // Load data from API on mount
  useEffect(() => {
    const loadCaffeineData = async () => {
      const token = getToken();
      if (!token) {
        // 로그인하지 않은 경우 로컬 데이터 사용
        const today = new Date().toDateString();
        resetDailyData(today);
        return;
      }

      try {
        // API에서 현재 카페인 정보 가져오기 (max_caffeine만 사용)
        const caffeineInfo = await caffeineAPI.getCurrentInfo();
        setDailyLimit(caffeineInfo.max_caffeine); // 사용자별 최대 카페인량 설정

        // 오늘의 섭취 이력 가져오기 (반감기 계산은 entries 기준)
        const history = await caffeineAPI.getTodayHistory();
        const todayEntries: CaffeineEntry[] = history.map((h) => ({
          id: h.history_id.toString(),
          brand: h.brand_name,
          drink: h.menu_name,
          caffeine: h.caffeine_mg,
          timestamp: new Date(h.drinked_at),
        }));
        setEntries(todayEntries);

        const today = new Date().toDateString();
        setLastResetDate(today);
      } catch (error) {
        console.error("Failed to load caffeine data:", error);
        const today = new Date().toDateString();
        resetDailyData(today);
      }
    };

    loadCaffeineData();
  }, []);

  // Auto-reset at midnight
  useEffect(() => {
    const checkMidnight = setInterval(() => {
      const today = new Date().toDateString();
      if (lastResetDate && lastResetDate !== today) {
        resetDailyData(today);
      }
    }, 60000); // Check every minute

    return () => clearInterval(checkMidnight);
  }, [lastResetDate]);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    const today = new Date().toDateString();
    const dataToSave = {
      date: today,
      currentIntake,
      entries,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  }, [currentIntake, entries]);

  // Tick "now" so that 반감기 계산이 주기적으로 갱신되도록 함
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 60_000); // 1분마다 갱신

    return () => clearInterval(timer);
  }, []);

  const resetDailyData = (date: string) => {
    setEntries([]);
    setLastResetDate(date);
    setHasShownHighAlert(false);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ date, currentIntake: 0, entries: [] }),
    );
    localStorage.setItem(
      ALERT_SHOWN_KEY,
      JSON.stringify({ date, shown: false }),
    );
  };

  const getCaffeineStatus = (): "safe" | "caution" | "high" => {
    const percentage = (currentIntake / dailyLimit) * 100;
    if (percentage >= 75) return "high"; // 75% 이상
    if (percentage >= 50) return "caution"; // 50% 이상
    return "safe";
  };

  const addCaffeine = async (
    entry: Omit<CaffeineEntry, "id" | "timestamp">,
  ) => {
    const projectedIntake = currentIntake + entry.caffeine;

    // 일일 권장량 초과 시 경고만 표시하고 등록은 허용
    if (projectedIntake > dailyLimit) {
      toast.warning("일일 권장량 초과 예정", {
        description: `이번 음료를 추가하면 일일 권장량(${dailyLimit}mg)을 초과합니다. 건강에 유의하세요.`,
        duration: 5000,
      });
    }

    const token = getToken();

    if (!token) {
      // 로그인하지 않은 경우 로컬에만 저장
      const newEntry: CaffeineEntry = {
        ...entry,
        id: Date.now().toString(),
        timestamp: new Date(),
      };
      setEntries((prev) => [...prev, newEntry]);
      
      // 즉시 화면 업데이트를 위해 now 상태 갱신
      setNow(new Date());
      
      toast.success(`${entry.drink} 추가됨`, {
        description: `+${entry.caffeine}mg 카페인`,
      });
      return;
    }

    try {
      // API를 통해 DB에 저장
      await caffeineAPI.addIntake({
        brand_name: entry.brand,
        menu_name: entry.drink,
        caffeine_mg: entry.caffeine,
      });

      // 서버에서 최신 히스토리를 가져와서 동기화
      const history = await caffeineAPI.getTodayHistory();
      const todayEntries: CaffeineEntry[] = history.map((h) => ({
        id: h.history_id.toString(),
        brand: h.brand_name,
        drink: h.menu_name,
        caffeine: h.caffeine_mg,
        timestamp: new Date(h.drinked_at),
      }));
      setEntries(todayEntries);
      
      // 즉시 화면 업데이트를 위해 now 상태 갱신
      setNow(new Date());

      // Show success toast
      toast.success(`${entry.drink} 추가됨`, {
        description: `+${entry.caffeine}mg 카페인`,
      });

      // Check if we need to show high alert (반감기 적용된 현재 섭취량 기준)
      const newIntake = calculateDecayedIntake(todayEntries, new Date());
      const percentage = (newIntake / dailyLimit) * 100;
      if (percentage >= 75 && !hasShownHighAlert) {
        setHasShownHighAlert(true);
        const today = new Date().toDateString();
        localStorage.setItem(
          ALERT_SHOWN_KEY,
          JSON.stringify({ date: today, shown: true }),
        );

        // Trigger high caffeine alert
        setTimeout(() => {
          toast.warning("카페인 섭취 주의", {
            description:
              "일일 권장량에 근접했습니다. 섭취를 모니터링 해주세요.",
            duration: 5000,
          });
        }, 500);
      } else if (newIntake >= dailyLimit) {
        // Show exceeded alert
        toast.error("일일 권장량 초과", {
          description: `카페인 일일 권장량(${dailyLimit}mg)을 초과했습니다.`,
          duration: 5000,
        });

        // 친구들에게 알림 전송 (게스트가 아닌 경우에만)
        // TODO: 서버에 /api/friends/notify-over-limit 엔드포인트 구현 후 활성화
        /*
        const isGuest = localStorage.getItem("is_guest") === "true";
        if (!isGuest && token) {
          try {
            // 사용자 이름 가져오기
            const userProfile = localStorage.getItem("user_profile");
            let userName = "친구";
            if (userProfile) {
              try {
                const profile = JSON.parse(userProfile);
                userName = profile.name || "친구";
              } catch (e) {
                console.error("Failed to parse user profile:", e);
              }
            }

            await friendAPI.notifyFriendsOverLimit({
              current_caffeine: newIntake,
              max_caffeine: dailyLimit,
            });
            console.log(`${userName}님이 친구들에게 카페인 초과 알림 전송 완료`);
          } catch (notifyError) {
            console.error("친구 알림 전송 실패:", notifyError);
            // 알림 전송 실패는 사용자에게 표시하지 않음 (주요 기능이 아니므로)
          }
        }
        */
      }
    } catch (error) {
      console.error("Failed to add caffeine:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "카페인 기록 중 오류가 발생했습니다.",
      );
    }
  };

  const removeCaffeine = async (entryId: string) => {
    const token = getToken();
    const entryToRemove = entries.find((e) => e.id === entryId);

    if (!entryToRemove) {
      toast.error("삭제할 기록을 찾을 수 없습니다.");
      return;
    }

    if (!token) {
      // 로그인하지 않은 경우 로컬에서만 삭제
      setEntries((prev) => prev.filter((e) => e.id !== entryId));
      setNow(new Date());
      toast.success(`${entryToRemove.drink} 삭제됨`, {
        description: `-${entryToRemove.caffeine}mg 카페인`,
      });
      return;
    }

    try {
      // API를 통해 DB에서 삭제
      await caffeineAPI.deleteIntake(parseInt(entryId));

      setEntries((prev) => prev.filter((e) => e.id !== entryId));
      setNow(new Date());

      toast.success(`${entryToRemove.drink} 삭제됨`, {
        description: `-${entryToRemove.caffeine}mg 카페인`,
      });
    } catch (error) {
      console.error("Failed to remove caffeine:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "카페인 기록 삭제 중 오류가 발생했습니다.",
      );
    }
  };

  const removeMultipleCaffeine = async (entryIds: string[]) => {
    if (entryIds.length === 0) {
      toast.error("삭제할 항목을 선택해주세요.");
      return;
    }

    const token = getToken();
    const entriesToRemove = entries.filter((e) => entryIds.includes(e.id));

    if (entriesToRemove.length === 0) {
      toast.error("삭제할 기록을 찾을 수 없습니다.");
      return;
    }

    if (!token) {
      // 로그인하지 않은 경우 로컬에서만 삭제
      setEntries((prev) => prev.filter((e) => !entryIds.includes(e.id)));
      setNow(new Date());
      toast.success(`${entriesToRemove.length}개 항목 삭제됨`);
      return;
    }

    try {
      // API를 통해 DB에서 삭제 (병렬 처리)
      await Promise.all(
        entryIds.map((id) => caffeineAPI.deleteIntake(parseInt(id)))
      );

      setEntries((prev) => prev.filter((e) => !entryIds.includes(e.id)));
      setNow(new Date());

      toast.success(`${entriesToRemove.length}개 항목 삭제됨`);
    } catch (error) {
      console.error("Failed to remove caffeine:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "카페인 기록 삭제 중 오류가 발생했습니다.",
      );
    }
  };

  const remainingCaffeine = Math.max(0, dailyLimit - currentIntake);

  return (
    <CaffeineContext.Provider
      value={{
        currentIntake,
        dailyLimit,
        entries,
        addCaffeine,
        removeCaffeine,
        removeMultipleCaffeine,
        getCaffeineStatus,
        remainingCaffeine,
        hasShownHighAlert,
      }}
    >
      {children}
    </CaffeineContext.Provider>
  );
}

export function useCaffeine() {
  const context = useContext(CaffeineContext);
  if (context === undefined) {
    throw new Error("useCaffeine must be used within a CaffeineProvider");
  }
  return context;
}
