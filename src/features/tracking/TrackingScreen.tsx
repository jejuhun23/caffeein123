import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, TrendingDown } from "lucide-react";
import { useCaffeine } from "@/contexts/CaffeineContext";
import { menuAPI } from "@/lib/api";
import { toast } from "sonner";
import { getBrandLogo, getMenuImage } from "@/constants/images";

interface TrackingScreenProps {
  onBack: () => void;
}

export function TrackingScreen({ onBack }: TrackingScreenProps) {
  const { currentIntake, remainingCaffeine, addCaffeine } = useCaffeine();
  const [brands, setBrands] = useState<
    Array<{ brand_id: number; brand_name: string }>
  >([]);
  const [menus, setMenus] = useState<Array<any>>([]);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedMenu, setSelectedMenu] = useState<any>(null);
  const [caffeineAmount, setCaffeineAmount] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBrands = async () => {
      try {
        const data = await menuAPI.getBrands();
        setBrands(data);
      } catch (error) {
        console.error("Failed to load brands:", error);
        toast.error("브랜드 목록을 불러올 수 없습니다.");
      } finally {
        setLoading(false);
      }
    };
    loadBrands();
  }, []);

  useEffect(() => {
    if (!selectedBrand) {
      setMenus([]);
      return;
    }

    const loadMenus = async () => {
      try {
        const data = await menuAPI.getMenusByBrand(parseInt(selectedBrand));
        const seen = new Set<string>();
        const uniqueMenus = data.filter((menu: any) => {
          const key = `${menu.menu_name}-${menu.size}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
        setMenus(uniqueMenus);
      } catch (error) {
        console.error("Failed to load menus:", error);
        toast.error("메뉴 목록을 불러올 수 없습니다.");
      }
    };
    loadMenus();
  }, [selectedBrand]);

  const handleMenuSelect = (menuId: string) => {
    const menu = menus.find((m) => m.menu_id.toString() === menuId);
    if (menu) {
      setSelectedMenu(menu);
      setCaffeineAmount(menu.caffeine_mg.toString());
    }
  };

  const handleAddCaffeine = () => {
    if (!caffeineAmount || !selectedBrand) return;

    const amount = parseInt(caffeineAmount);
    if (Number.isNaN(amount) || amount <= 0) return;

    const brandName = brands.find((b) => b.brand_id.toString() === selectedBrand)?.brand_name || "Unknown";
    const menuName = selectedMenu?.menu_name || "Custom Drink";

    addCaffeine({ brand: brandName, drink: menuName, caffeine: amount });

    setSelectedMenu(null);
    setCaffeineAmount("");
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm z-10 px-6 pt-6 pb-4 border-b border-border/50">
        <div className="flex items-center justify-between mb-2">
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

          <h1 className="text-[24px]">음료 추가</h1>

          <div className="w-10" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {/* Remaining Limit Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="p-4 bg-gradient-to-br from-accent/10 to-primary/5 border-primary/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  남은 일일 권장량
                </p>
                <div className="flex items-baseline space-x-2">
                  <motion.span
                    className="text-[32px] text-primary leading-none"
                    key={remainingCaffeine}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    {remainingCaffeine.toFixed(0)}
                  </motion.span>
                  <span className="text-muted-foreground">mg</span>
                </div>
              </div>
              <div className="bg-primary/10 rounded-full p-3">
                <TrendingDown className="w-8 h-8 text-primary" />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Input Form */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="space-y-2">
            <Label htmlFor="brand">브랜드 선택</Label>
            <div className="flex items-center gap-3">
              <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                <SelectTrigger id="brand" className="h-12 rounded-xl bg-card">
                  <SelectValue placeholder="커피 브랜드를 선택하세요..." />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((brand) => (
                    <SelectItem
                      key={brand.brand_id}
                      value={brand.brand_id.toString()}
                    >
                      <span>{brand.brand_name}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedBrand && (() => {
                const brand = brands.find((b) => b.brand_id.toString() === selectedBrand);
                const logoSrc = brand ? getBrandLogo(brand.brand_name) : undefined;
                return logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={`${brand?.brand_name} 로고`}
                    className="w-8 h-8 rounded-md object-contain bg-white"
                  />
                ) : null;
              })()}
            </div>
          </div>

          {selectedBrand && menus.length > 0 && (
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3 }}
            >
              <Label htmlFor="menu">음료 선택</Label>
              <Select
                value={selectedMenu?.menu_id.toString() || ""}
                onValueChange={handleMenuSelect}
              >
                <SelectTrigger id="menu" className="h-12 rounded-xl bg-card">
                  <SelectValue placeholder="음료를 선택하세요..." />
                </SelectTrigger>
                <SelectContent>
                  {menus.map((menu) => (
                    <SelectItem
                      key={menu.menu_id}
                      value={menu.menu_id.toString()}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span>
                          {menu.menu_name} ({menu.size})
                        </span>
                        <span className="text-xs text-muted-foreground ml-4">
                          {menu.caffeine_mg}mg
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedMenu && (() => {
                const brand = brands.find((b) => b.brand_id.toString() === selectedBrand);
                const imgSrc = brand ? getMenuImage(brand.brand_name, selectedMenu.menu_name, selectedMenu.size) : undefined;
                
                return imgSrc ? (
                  <motion.div 
                    className="mt-3 flex justify-center"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <img
                      src={imgSrc}
                      alt={`${brand?.brand_name} ${selectedMenu.menu_name}`}
                      className="w-32 h-32 rounded-xl object-cover bg-white shadow-sm cursor-pointer hover:shadow-lg transition-shadow"
                      onClick={handleAddCaffeine}
                    />
                  </motion.div>
                ) : null;
              })()}
            </motion.div>
          )}
        </motion.div>

        <div className="h-6" />
      </div>
    </div>
  );
}
