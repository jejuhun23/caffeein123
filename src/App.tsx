import { useState, useEffect } from "react";
import { OnboardingScreen } from "@/screens/OnboardingScreen";
import { DashboardScreen } from "@/screens/DashboardScreen";
import { AIChatbotScreen } from "@/features/ai-chatbot/AIChatbotScreen";
import { TrackingScreen } from "@/features/tracking/TrackingScreen";
import { FriendsScreen } from "@/features/social/FriendsScreen";
import { ChatScreen } from "@/features/social/ChatScreen";
import { ChallengeScreen } from "@/features/challenge/ChallengeScreen";
import { ProfileScreen } from "@/features/profile/ProfileScreen";
import { BottomNavigation } from "@/components/common/BottomNavigation";
import { CaffeineProvider } from "@/contexts/CaffeineContext";
import { Toaster } from "@/components/ui/sonner";
import type { Friend, Nullable } from "@/types";
import { getToken } from "@/lib/api";

export default function App() {
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [activeScreen, setActiveScreen] = useState("home");
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 초기 로드 시 로그인 상태 확인
  useEffect(() => {
    const token = getToken();
    const isGuest = localStorage.getItem("is_guest") === "true";
    
    if (token || isGuest) {
      setHasOnboarded(true);
    }
    
    setIsLoading(false);
  }, []);

  const handleGetStarted = () => {
    setHasOnboarded(true);
  };

  const handleNavigate = (screen: string) => {
    setActiveScreen(screen);
  };

  const handleBackToHome = () => {
    setActiveScreen("home");
  };

  const handleBackToFriends = () => {
    setActiveScreen("friends");
    setSelectedFriend(null);
  };

  const handleFriendClick = (friend: Friend) => {
    setSelectedFriend(friend);
    setActiveScreen("chat");
  };

  const handleLogout = () => {
    setHasOnboarded(false);
    setActiveScreen("home");
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user_profile");
    localStorage.removeItem("is_guest");
  };

  // 로딩 중일 때는 빈 화면 표시
  if (isLoading) {
    return (
      <div className="h-screen max-w-md mx-auto bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (!hasOnboarded) {
    return (
      <div className="h-screen max-w-md mx-auto bg-background">
        <OnboardingScreen onGetStarted={handleGetStarted} />
      </div>
    );
  }

  return (
    <CaffeineProvider>
      <div className="h-screen max-w-md mx-auto bg-background flex flex-col">
        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden pb-20">
          {activeScreen === "home" && (
            <DashboardScreen onNavigate={handleNavigate} />
          )}
          {activeScreen === "aichat" && (
            <AIChatbotScreen onBack={handleBackToHome} />
          )}
          {activeScreen === "tracking" && (
            <TrackingScreen onBack={handleBackToHome} />
          )}
          {activeScreen === "friends" && (
            <FriendsScreen
              onBack={handleBackToHome}
              onFriendClick={handleFriendClick}
            />
          )}
          {activeScreen === "chat" && selectedFriend && (
            <ChatScreen friend={selectedFriend} onBack={handleBackToFriends} />
          )}
          {activeScreen === "challenge" && (
            <ChallengeScreen onBack={handleBackToHome} />
          )}
          {activeScreen === "profile" && (
            <ProfileScreen onBack={handleBackToHome} onLogout={handleLogout} />
          )}
        </div>

        {/* Bottom Navigation */}
        <BottomNavigation
          activeTab={activeScreen}
          onNavigate={handleNavigate}
        />

        {/* Toast Notifications */}
        <Toaster position="top-center" />
      </div>
    </CaffeineProvider>
  );
}
