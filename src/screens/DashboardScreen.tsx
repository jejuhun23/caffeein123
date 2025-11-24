import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Coffee,
  Sparkles,
  Plus,
  TrendingUp,
  Clock,
  Shield,
  AlertTriangle,
  AlertCircle,
  X,
  Trash2,
  CheckSquare,
  Square,
} from "lucide-react";
import { motion } from "motion/react";
import { CaffeineHalfLifeCurve } from "@/features/caffeine/CaffeineHalfLifeCurve";
import { useCaffeine } from "@/contexts/CaffeineContext";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface DashboardScreenProps {
  onNavigate: (screen: string) => void;
}

export function DashboardScreen({ onNavigate }: DashboardScreenProps) {
  const {
    currentIntake,
    dailyLimit,
    getCaffeineStatus,
    remainingCaffeine,
    entries,
    addCaffeine,
    removeCaffeine,
    removeMultipleCaffeine,
  } = useCaffeine();
  const percentage = (currentIntake / dailyLimit) * 100;
  const status = getCaffeineStatus();

  // 사용자 정보 가져오기
  const [userName, setUserName] = useState("홍길동");
  const [currentDate, setCurrentDate] = useState("");
  
  // 선택 모드 상태
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    // localStorage에서 사용자 정보 가져오기
    const userProfile = localStorage.getItem("user_profile");
    if (userProfile) {
      try {
        const profile = JSON.parse(userProfile);
        setUserName(profile.name || "홍길동");
      } catch (error) {
        console.error("Failed to parse user profile:", error);
      }
    }

    // 현재 날짜 형식화
    const now = new Date();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const days = [
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일",
    ];
    const dayName = days[now.getDay()];
    setCurrentDate(`${month}월 ${date}일 ${dayName}`);
  }, []);

  // 일일 권장량 초과 시 알림 표시
  useEffect(() => {
    if (currentIntake > dailyLimit) {
      const exceededAmount = currentIntake - dailyLimit;
      const percentage = Math.round((currentIntake / dailyLimit) * 100);
      
      toast.error("⚠️ 일일 권장량 초과!", {
        description: `현재 ${currentIntake.toFixed(0)}mg으로 권장량의 ${percentage}%입니다. (${exceededAmount.toFixed(0)}mg 초과)`,
        duration: 6000,
      });
    } else if (currentIntake >= dailyLimit * 0.75) {
      toast.warning("카페인 섭취 주의", {
        description: "일일 권장량에 근접했습니다. 섭취를 모니터링 해주세요.",
        duration: 5000,
      });
    }
  }, [currentIntake, dailyLimit]);

  const statusConfig = {
    safe: {
      icon: Shield,
      label: "안전",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/20",
    },
    caution: {
      icon: AlertTriangle,
      label: "주의",
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
      borderColor: "border-yellow-500/20",
    },
    high: {
      icon: AlertCircle,
      label: "높음",
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/20",
    },
  };

  const currentStatus = statusConfig[status];
  const StatusIcon = currentStatus.icon;

  // 특정 음료(예: 컴포즈 에스프레소)의 최근 활동 아이콘 이미지 매핑
  const recentDrinkImages: Record<string, string> = {
    // 컴포즈 커피
    "컴포즈-에스프레소":
      "https://composecoffee.com/files/thumbnails/208/1515x2083.crop.jpg?t=1733792158",
    "컴포즈-아메리카노":
      "https://img.danawa.com/prod_img/500000/312/718/img/13718312_1.jpg?_v=20240103134302",
    "컴포즈-카페라떼":
      "https://composecoffee.com/files/attach/images/152/459/038/bee8306016d78d10e673d14a6d8e30d8.jpg",
    "컴포즈-콜드브루":
      "https://composecoffee.com/files/thumbnails/627/038/1515x2083.crop.jpg?t=1761948671",

    // 메가커피
    "메가-아메리카노":
      "https://img.79plus.co.kr/megahp/manager/upload/menu/20250320000925_1742396965069_ekSqAIVc1L.jpg",
    "메가-카페라떼":
      "https://img.79plus.co.kr/megahp/manager/upload/menu/20250320004527_1742399127150_aZXw3Wbf4H.jpg",
    "메가-에스프레소":
      "https://img.79plus.co.kr/megahp/manager/upload/menu/20250320002019_1742397619030_g5iEBTRsp7.jpg",

    // 스타벅스
    "스타벅스-아메리카노":
      "https://img1.kakaocdn.net/thumb/C305x305@2x.fwebp.q82/?fname=https%3A%2F%2Fst.kakaocdn.net%2Fproduct%2Fgift%2Fproduct%2F20231010111814_9a667f9eccc943648797925498bdd8a3.jpg",
    "스타벅스-카페라떼":
      "https://img.danawa.com/prod_img/500000/445/034/img/3034445_1.jpg?_v=20251112132218",
    "스타벅스-에스프레소":
      "https://www.nespresso.com/shared_res/agility/global/coffees/vl/sku-main-info-product/starbucks-espresso-roast_2x.png?impolicy=medium&imwidth=824&imdensity=1",
  };

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm z-10 px-6 pt-6 pb-4 border-b border-border/50">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-[24px]">오늘의 섭취량</h1>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => onNavigate("profile")}
          >
            <motion.div
              className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-primary-foreground text-sm">
                {userName}
              </span>
            </motion.div>
          </Button>
        </div>
        <p className="text-muted-foreground text-sm">{currentDate}</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-6 py-6 space-y-6">
        {/* Caffeine Progress Circle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/10 border-primary/10">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative w-48 h-48">
                {/* Background Circle */}
                <svg className="w-48 h-48 transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-muted/30"
                  />
                  <motion.circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 88}`}
                    className="text-primary"
                    strokeLinecap="round"
                    initial={{ strokeDashoffset: 2 * Math.PI * 88 }}
                    animate={{
                      strokeDashoffset:
                        2 * Math.PI * 88 * (1 - percentage / 100),
                    }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                </svg>

                {/* Center Content */}
                <motion.div
                  className="absolute inset-0 flex flex-col items-center justify-center"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                >
                  <Coffee className="w-8 h-8 text-primary mb-2" />
                  <motion.div
                    className="text-[36px] leading-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.8 }}
                  >
                    {currentIntake.toFixed(0)}
                  </motion.div>
                  <div className="text-sm text-muted-foreground">mg 카페인</div>
                </motion.div>
              </div>

              <div className="text-center space-y-2">
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${currentStatus.bgColor} border ${currentStatus.borderColor}`}
                >
                  <StatusIcon className={`w-4 h-4 ${currentStatus.color}`} />
                  <span className={`text-sm ${currentStatus.color}`}>
                    {currentStatus.label}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm">
                  일일 권장량의{" "}
                  <span className="text-primary">
                    {Math.round(percentage)}%
                  </span>{" "}
                  섭취했어요
                </p>
                <p className="text-muted-foreground text-sm">
                  <span className="text-foreground">
                    {remainingCaffeine.toFixed(0)}mg
                  </span>{" "}
                  남음
                </p>
              </div>

              {/* Half-life Curve */}
              <div className="w-full mt-4 pt-4 border-t border-border/30">
                <CaffeineHalfLifeCurve currentAmount={currentIntake} />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          className="grid grid-cols-2 gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Card className="p-4 bg-card hover:bg-secondary/20 transition-colors">
              <div className="flex items-center space-x-3">
                <div className="bg-primary/10 rounded-xl p-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">
                    오늘 마신 음료
                  </div>
                  <div className="text-[20px]">{entries.length}</div>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Card className="p-4 bg-card hover:bg-secondary/20 transition-colors">
              <div className="flex items-center space-x-3">
                <div className="bg-accent/20 rounded-xl p-2">
                  <Clock className="w-5 h-5 text-accent-foreground" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">
                    마지막 음료
                  </div>
                  <div className="text-[20px]">
                    {entries.length > 0
                      ? (() => {
                          const lastEntry = entries[entries.length - 1];
                          const now = new Date();
                          const diff =
                            now.getTime() -
                            new Date(lastEntry.timestamp).getTime();
                          const hours = Math.floor(diff / (1000 * 60 * 60));
                          const minutes = Math.floor(
                            (diff % (1000 * 60 * 60)) / (1000 * 60),
                          );
                          if (hours > 0) return `${hours}시간 전`;
                          if (minutes > 0) return `${minutes}분 전`;
                          return "방금";
                        })()
                      : "-"}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[18px]">최근 활동</h3>
            {entries.length > 0 && (
              <div className="flex items-center gap-2">
                {isSelectionMode ? (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const visibleEntries = entries.slice().reverse().slice(0, 5);
                        if (selectedIds.length === visibleEntries.length) {
                          setSelectedIds([]);
                        } else {
                          setSelectedIds(visibleEntries.map(e => e.id));
                        }
                      }}
                      className="text-xs"
                    >
                      {selectedIds.length === entries.slice().reverse().slice(0, 5).length ? "전체 해제" : "전체 선택"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setIsSelectionMode(false);
                        setSelectedIds([]);
                      }}
                      className="text-xs"
                    >
                      취소
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (selectedIds.length > 0) {
                          removeMultipleCaffeine(selectedIds);
                          setSelectedIds([]);
                          setIsSelectionMode(false);
                        }
                      }}
                      disabled={selectedIds.length === 0}
                      className="text-xs"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      삭제 ({selectedIds.length})
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsSelectionMode(true)}
                    className="text-xs"
                  >
                    선택
                  </Button>
                )}
              </div>
            )}
          </div>
          {entries.length > 0 ? (
            <div className="space-y-2">
              {entries
                .slice()
                .reverse()
                .slice(0, 5)
                .map((entry, index) => (
                  <motion.div
                    key={entry.id}
                    whileHover={{ x: 4 }}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ type: "spring", stiffness: 300, delay: index * 0.05 }}
                  >
                    <Card
                      className={`p-4 bg-card ${isSelectionMode ? "cursor-pointer" : ""}`}
                      onClick={() => {
                        if (isSelectionMode) {
                          if (selectedIds.includes(entry.id)) {
                            setSelectedIds(selectedIds.filter(id => id !== entry.id));
                          } else {
                            setSelectedIds([...selectedIds, entry.id]);
                          }
                        } else {
                          addCaffeine({
                            brand: entry.brand,
                            drink: entry.drink,
                            caffeine: entry.caffeine,
                          });
                        }
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 flex-1">
                          {isSelectionMode && (
                            <div 
                              className="flex items-center justify-center"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (selectedIds.includes(entry.id)) {
                                  setSelectedIds(selectedIds.filter(id => id !== entry.id));
                                } else {
                                  setSelectedIds([...selectedIds, entry.id]);
                                }
                              }}
                            >
                              {selectedIds.includes(entry.id) ? (
                                <CheckSquare className="w-5 h-5 text-primary" />
                              ) : (
                                <Square className="w-5 h-5 text-muted-foreground" />
                              )}
                            </div>
                          )}
                          <div className="bg-primary/10 rounded-xl p-2 flex items-center justify-center">
                            {(() => {
                              const key = `${entry.brand}-${entry.drink}`;
                              const imgSrc = recentDrinkImages[key];
                              return imgSrc ? (
                                <img
                                  src={imgSrc}
                                  alt={entry.drink}
                                  className="w-6 h-6 rounded object-cover"
                                />
                              ) : (
                                <Coffee className="w-5 h-5 text-primary" />
                              );
                            })()}
                          </div>
                          <div className="flex-1">
                            <p>{entry.drink}</p>
                            <p className="text-xs text-muted-foreground">
                              {entry.brand} • {entry.caffeine}mg
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {new Date(entry.timestamp).toLocaleTimeString(
                              "ko-KR",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </span>
                          {!isSelectionMode && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full hover:bg-destructive/10 hover:text-destructive"
                              onClick={(e: React.MouseEvent) => {
                                e.stopPropagation();
                                removeCaffeine(entry.id);
                              }}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
            </div>
          ) : (
            <Card className="p-6 bg-card text-center">
              <Coffee className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground text-sm">
                아직 추가된 음료가 없습니다
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                음료를 추가해보세요!
              </p>
            </Card>
          )}
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          className="grid grid-cols-2 gap-3 pb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button
              className="h-14 rounded-2xl bg-primary hover:bg-primary/90 flex items-center gap-2 w-full"
              onClick={() => onNavigate("tracking")}
            >
              <Plus className="w-5 h-5" />
              음료 추가
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button
              variant="outline"
              className="h-14 rounded-2xl border-2 border-primary/20 bg-card hover:bg-secondary/30 flex items-center gap-2 w-full"
              onClick={() => onNavigate("aichat")}
            >
              <Sparkles className="w-5 h-5" />
              AI 추천
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* AI Coach Badge */}
      <motion.div
        className="fixed bottom-24 right-6 bg-primary text-primary-foreground rounded-full p-4 shadow-lg cursor-pointer"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => onNavigate("aichat")}
        animate={{
          y: [0, -8, 0],
        }}
        transition={{
          y: {
            repeat: Infinity,
            duration: 2,
            ease: "easeInOut",
          },
        }}
      >
        <Sparkles className="w-6 h-6" />
      </motion.div>
    </div>
  );
}
