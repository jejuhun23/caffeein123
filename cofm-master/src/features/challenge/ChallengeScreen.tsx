import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ChevronLeft,
  Target,
  Clock,
  TrendingDown,
  Coffee,
  CheckCircle2,
  Trophy,
  Calendar,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { challengeAPI } from "@/lib/api";
import { useTranslation } from "react-i18next";

interface ChallengeScreenProps {
  onBack: () => void;
}

interface Challenge {
  challenge_id: number;
  challenge_code?: number;
  title: string;
  goal: string;
  description: string;
  icon: string;
  status: "not started" | "in progress" | "claimable" | "completed";
  progress?: number;
  daysLeft?: number;
  reward?: string;
}

export function ChallengeScreen({ onBack }: ChallengeScreenProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<"ongoing" | "completed">("ongoing");
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(
    null,
  );
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchChallenges = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const data = await challengeAPI.getChallenges();

        if (!isMounted) return;

        const mapped: Challenge[] = data.map((item) => ({
          challenge_id: item.challenge_id,
          challenge_code: item.challenge_code,
          title: item.title,
          goal: item.goal ?? "",
          description: item.description,
          icon: item.icon || "",
          status: item.status,
          progress: item.progress,
          daysLeft: item.daysLeft,
          reward: item.reward,
        }));

        setChallenges(mapped);
      } catch (err) {
        if (!isMounted) return;
        setError("챌린지 목록을 불러오지 못했습니다.");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchChallenges();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredChallenges = challenges.filter((challenge) => {
    if (filter === "ongoing") {
      return (
        challenge.status === "in progress" ||
        challenge.status === "not started" ||
        challenge.status === "claimable"
      );
    }
    return challenge.status === "completed";
  });

  const handleClaimChallenge = async (challenge: Challenge) => {
    if (!challenge.challenge_code) return;

    try {
      await challengeAPI.claimChallenge(challenge.challenge_code);

      // 완료 처리 후 상태 업데이트
      setChallenges((prev) =>
        prev.map((c) =>
          c.challenge_id === challenge.challenge_id
            ? { ...c, status: "completed" as const }
            : c,
        ),
      );
      setSelectedChallenge(null);
    } catch (error) {
      console.error("Challenge claim error:", error);
      alert(t("challenge.claimFailed"));
    }
  };

  const getStatusColor = (status: Challenge["status"]) => {
    switch (status) {
      case "in progress":
        return "bg-blue-500";
      case "claimable":
        return "bg-green-500";
      case "completed":
        return "bg-green-500";
      default:
        return "bg-gray-400";
    }
  };

  const getStatusText = (status: Challenge["status"]) => {
    switch (status) {
      case "in progress":
        return t("challenge.inProgress");
      case "claimable":
        return t("challenge.claimable");
      case "completed":
        return t("challenge.completed");
      default:
        return t("challenge.notStarted");
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm z-10 px-6 pt-6 pb-4 border-b border-border/50">
        <div className="flex items-center justify-between mb-4">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={onBack}
            >
              <ChevronLeft className="w-6 h-6" />
            </Button>
          </motion.div>

          <h1 className="text-[24px]">{t("challenge.title")}</h1>

          <div className="w-10" />
        </div>

        {/* Filter Buttons */}
        <div className="flex space-x-2">
          <Button
            variant={filter === "ongoing" ? "default" : "outline"}
            size="sm"
            className="flex-1 rounded-full"
            onClick={() => setFilter("ongoing")}
          >
            <Trophy className="w-4 h-4 mr-1" />
            {t("challenge.inProgress")}
          </Button>
          <Button
            variant={filter === "completed" ? "default" : "outline"}
            size="sm"
            className="flex-1 rounded-full"
            onClick={() => setFilter("completed")}
          >
            <CheckCircle2 className="w-4 h-4 mr-1" />
            {t("challenge.completed")}
          </Button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="px-6 py-4">
        <Card className="p-4 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <div className="flex items-center justify-around">
            <div className="text-center">
              <div className="text-[28px] text-primary">
                {challenges.filter((c) => c.status === "in progress").length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{t("challenge.inProgress")}</p>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <div className="text-[28px] text-green-600">
                {challenges.filter((c) => c.status === "completed").length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{t("challenge.completed")}</p>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <div className="text-[28px]">{challenges.length}</div>
              <p className="text-xs text-muted-foreground mt-1">{t("common.all", { defaultValue: "전체" })}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Challenge List */}
      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-3">
        {isLoading && (
          <div className="text-center py-8 text-sm text-muted-foreground">
            {t("common.loading")}
          </div>
        )}
        {error && !isLoading && (
          <div className="text-center py-4 text-sm text-red-500">{error}</div>
        )}
        <AnimatePresence mode="wait">
          {!isLoading && !error && filteredChallenges.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-12"
            >
              <Trophy className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                {filter === "completed"
                  ? t("challenge.noCompleted", { defaultValue: "아직 완료한 챌린지가 없습니다" })
                  : t("challenge.noInProgress", { defaultValue: "진행중인 챌린지가 없습니다" })}
              </p>
            </motion.div>
          ) : (
            filteredChallenges.map((challenge, index) => (
              <motion.div
                key={challenge.challenge_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <motion.div
                  whileHover={{ scale: 1.01, x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedChallenge(challenge)}
                >
                  <Card className="p-4 bg-card hover:bg-secondary/20 transition-colors cursor-pointer">
                    <div className="flex items-start space-x-4">
                      {/* Icon */}
                      <div className="text-[32px] flex-shrink-0">
                        {challenge.icon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 pr-2">
                            <h3 className="text-[16px] mb-1">
                              {challenge.title}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {challenge.goal}
                            </p>
                          </div>
                          <Badge
                            className={`${getStatusColor(challenge.status)} text-white border-0 text-xs px-2 py-0.5 flex-shrink-0`}
                          >
                            {getStatusText(challenge.status)}
                          </Badge>
                        </div>

                        {/* Progress Bar (for in progress challenges) */}
                        {challenge.status === "in progress" &&
                          challenge.progress !== undefined && (
                            <div className="mt-3 space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground">
                                  진행률
                                </span>
                                <span className="text-primary">
                                  {challenge.progress}%
                                </span>
                              </div>
                              <Progress
                                value={challenge.progress}
                                className="h-2"
                              />
                              {challenge.daysLeft && (
                                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                                  <Calendar className="w-3 h-3" />
                                  <span>{challenge.daysLeft}일 남음</span>
                                </div>
                              )}
                            </div>
                          )}

                        {/* Completed Badge */}
                        {challenge.status === "completed" && (
                          <div className="mt-3 flex items-center space-x-2">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            <span className="text-sm text-green-600">
                              획득: {challenge.reward}
                            </span>
                          </div>
                        )}

                        {/* Claimable Button */}
                        {challenge.status === "claimable" && (
                          <div className="mt-3">
                            <Button
                              size="sm"
                              className="w-full rounded-full"
                              style={{
                                backgroundColor: "#059669",
                                color: "white",
                                fontWeight: "600",
                              }}
                              onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
                                e.currentTarget.style.backgroundColor = "#047857";
                              }}
                              onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
                                e.currentTarget.style.backgroundColor = "#059669";
                              }}
                              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                                e.stopPropagation();
                                handleClaimChallenge(challenge);
                              }}
                            >
                              완료하기
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Challenge Detail Modal */}
      <Dialog
        open={!!selectedChallenge}
        onOpenChange={() => setSelectedChallenge(null)}
      >
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-xl">
          <DialogHeader>
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-[40px]">{selectedChallenge?.icon}</span>
              <div className="flex-1">
                <DialogTitle className="text-[20px]">
                  {selectedChallenge?.title}
                </DialogTitle>
                <Badge
                  className={`${getStatusColor(selectedChallenge?.status || "not started")} text-white border-0 text-xs mt-1`}
                >
                  {getStatusText(selectedChallenge?.status || "not started")}
                </Badge>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Goal */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-primary" />
                <h4 className="text-sm">목표</h4>
              </div>
              <p className="text-sm text-muted-foreground pl-6">
                {selectedChallenge?.goal}
              </p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Coffee className="w-4 h-4 text-primary" />
                <h4 className="text-sm">설명</h4>
              </div>
              <p className="text-sm text-muted-foreground pl-6">
                {selectedChallenge?.description}
              </p>
            </div>

            {/* Reward */}
            {selectedChallenge?.reward && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Trophy className="w-4 h-4 text-primary" />
                  <h4 className="text-sm">보상</h4>
                </div>
                <p className="text-sm text-muted-foreground pl-6">
                  {selectedChallenge.reward}
                </p>
              </div>
            )}

            {/* Progress (if in progress) */}
            {selectedChallenge?.status === "in progress" &&
              selectedChallenge.progress !== undefined && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>현재 진행률</span>
                    <span className="text-primary">
                      {selectedChallenge.progress}%
                    </span>
                  </div>
                  <Progress
                    value={selectedChallenge.progress}
                    className="h-2"
                  />
                  {selectedChallenge.daysLeft && (
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span>남은 기간: {selectedChallenge.daysLeft}일</span>
                    </div>
                  )}
                </div>
              )}
          </div>

          <DialogFooter>
            {selectedChallenge?.status === "claimable" && (
              <Button
                className="w-full rounded-full"
                style={{
                  backgroundColor: "#059669",
                  color: "white",
                  fontWeight: "600",
                }}
                onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.currentTarget.style.backgroundColor = "#047857";
                }}
                onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.currentTarget.style.backgroundColor = "#059669";
                }}
                onClick={() =>
                  selectedChallenge && handleClaimChallenge(selectedChallenge)
                }
              >
                <Trophy className="w-4 h-4 mr-2" />
                완료하기
              </Button>
            )}
            {(selectedChallenge?.status === "in progress" ||
              selectedChallenge?.status === "not started") && (
              <Button
                variant="outline"
                className="w-full rounded-full"
                onClick={() => setSelectedChallenge(null)}
              >
                닫기
              </Button>
            )}
            {selectedChallenge?.status === "completed" && (
              <Button
                variant="outline"
                className="w-full rounded-full"
                onClick={() => setSelectedChallenge(null)}
              >
                닫기
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
