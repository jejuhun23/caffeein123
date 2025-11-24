// 브랜드 로고 이미지
export const BRAND_LOGOS: Record<string, string> = {
  메가: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzR0wjnOUmM_UAQUxykbmyBHAhxUCxAkIZUw&s",
  스타벅스: "https://i.namu.wiki/i/9p8OVxJTce_f2HnuZF1QOU6qMSHqXBHdkcx3q_hlGxvhcyaOXKxBVyoDkeg-Cb4Nx2p60W0AUh6RzjAH59vHwQ.svg",
  컴포즈: "https://logo-resources.thevc.kr/organizations/200x200/790852d50c38093de194f6812c293d68d3bf1ab8b40ef405a391f2add378072b_1719894440052977.jpg",
};

// 메뉴 이미지 (브랜드-메뉴명-사이즈 형식)
export const MENU_IMAGES: Record<string, string> = {
  // 메가커피
  "메가-아메리카노-": "https://img.79plus.co.kr/megahp/manager/upload/menu/20250320000925_1742396965069_ekSqAIVc1L.jpg",
  "메가-아메리카노-large": "https://img.79plus.co.kr/megahp/manager/upload/menu/20250320002658_1742398018940_tQcZf5VEmt.jpg",
  "메가-에스프레소-": "https://img.79plus.co.kr/megahp/manager/upload/menu/20240610110159_1717984919074_jg4RYBdr_J.jpg",
  "메가-카페라떼-": "https://img.79plus.co.kr/megahp/manager/upload/menu/20240610132005_1717993205762_9xKCxaSb9P.jpg",
  
  // 스타벅스
  "스타벅스-아메리카노-": "https://image.istarbucks.co.kr/upload/store/skuimg/2025/06/[110563]_20250626094354080.jpg",
  "스타벅스-에스프레소-small": "https://image.istarbucks.co.kr/upload/store/skuimg/2021/04/[20]_20210415144112850.jpg",
  "스타벅스-카페라떼-small": "https://image.istarbucks.co.kr/upload/store/skuimg/2024/09/[9200000005520]_20240919155241398.jpg",
  "스타벅스-카페라떼-regular": "https://image.istarbucks.co.kr/upload/store/skuimg/2024/09/[9200000005520]_20240919155241398.jpg",
  "스타벅스-카페라떼-large": "https://image.istarbucks.co.kr/upload/store/skuimg/2025/10/[9200000006346]_20251029141800251.jpg",
  
  // 컴포즈커피
  "컴포즈-아메리카노-regular": "https://composecoffee.com/files/thumbnails/451/038/1515x2083.crop.jpg?t=1733792262",
  "컴포즈-아메리카노-large": "https://composecoffee.com/files/thumbnails/253/097/1515x2083.crop.jpg?t=1761948108",
  "컴포즈-에스프레소-regular": "https://composecoffee.com/files/thumbnails/208/1515x2083.crop.jpg?t=1733792158",
  "컴포즈-카페라떼-regular": "https://composecoffee.com/files/thumbnails/459/038/1515x2083.crop.jpg?t=1733792331",
  "컴포즈-콜드브루-regular": "https://composecoffee.com/files/thumbnails/769/038/1515x2083.crop.jpg?t=1761948953",
};

/**
 * 메뉴 이미지 URL 가져오기
 * @param brandName 브랜드명
 * @param menuName 메뉴명
 * @param size 사이즈 (optional)
 * @returns 이미지 URL 또는 undefined
 */
export function getMenuImage(brandName: string, menuName: string, size?: string): string | undefined {
  const keyWithSize = `${brandName}-${menuName}-${size || ""}`;
  const keyWithoutSize = `${brandName}-${menuName}-`;
  
  return MENU_IMAGES[keyWithSize] || MENU_IMAGES[keyWithoutSize];
}

/**
 * 브랜드 로고 URL 가져오기
 * @param brandName 브랜드명
 * @returns 로고 URL 또는 undefined
 */
export function getBrandLogo(brandName: string): string | undefined {
  return BRAND_LOGOS[brandName];
}
