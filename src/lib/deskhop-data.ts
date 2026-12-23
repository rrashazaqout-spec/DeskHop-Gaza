export type Lang = 'en' | 'ar';
export type Region = 'nuseirat' | 'deir' | 'gaza' | 'khan';
export type Usage = 'phone' | 'laptop';
export interface Venue {
  id: string; name: string; nameAr: string; region: Region; type: 'workspace' | 'cafe' | 'candidate';
  verified: boolean; address: string; addressAr: string; description: string; descriptionAr: string;
  facilities: string[]; laptop: 'own' | 'unknown'; prices: Partial<Record<Usage, number>>;
  capacity: number | null; open: number | null; close: number | null; adminDemo: boolean;
}
export const regions: Record<Region, { en: string; ar: string }> = {
  nuseirat: { en: 'Nuseirat', ar: 'النصيرات' }, deir: { en: 'Deir al-Balah', ar: 'دير البلح' },
  gaza: { en: 'Gaza City', ar: 'مدينة غزة' }, khan: { en: 'Khan Younis', ar: 'خانيونس' },
};
function candidate(id: string, name: string, nameAr: string, region: Region, address = '', addressAr = ''): Venue {
  return { id, name, nameAr, region, type: 'candidate', verified: false, address, addressAr,
    description: 'A study or coworking space candidate. Suitability, operational details, and availability require verification.',
    descriptionAr: 'مكان مرشح للدراسة أو العمل. ملاءمته وتفاصيل التشغيل والتوفر تحتاج إلى التحقق.',
    facilities: [], laptop: 'unknown', prices: {}, capacity: null, open: null, close: null, adminDemo: false };
}
export const initialVenues: Venue[] = [
  { id: 'z2h-nuseirat', name: 'Zero to Hero', nameAr: 'زيرو تو هيرو', region: 'nuseirat', type: 'workspace', verified: true,
    address: 'Saq Allah Street, opposite Hamada Ice Cream, Nuseirat', addressAr: 'النصيرات، شارع ساق الله، مقابل بوظة حمادة.',
    description: 'Work and study spaces at the Nuseirat branch. Bring your own phone or laptop; hourly use includes internet and electricity.',
    descriptionAr: 'مساحات للعمل والدراسة في فرع النصيرات. أحضر هاتفك أو حاسوبك المحمول؛ الاستخدام بالساعة يشمل الإنترنت والكهرباء.',
    facilities: ['wifi', 'power', 'study'], laptop: 'own', prices: { phone: 3, laptop: 4 }, capacity: 10, open: 9, close: 17, adminDemo: false },
  candidate('coma', 'COMA', 'كوما', 'nuseirat'), candidate('shaghaf', 'Shaghaf', 'شغف', 'nuseirat'),
  candidate('elevate', 'Elevate Hub', 'إليفيت هب', 'nuseirat', 'Published location: near Al-Zuhur intersection', 'الموقع المنشور: قرب مفترق الزهور'),
  candidate('talent', 'Talent Space & Cafe', 'تالنت سبيس وكافيه', 'nuseirat', 'Published location: Al-Zuhur intersection, Wehbe Building, first floor', 'الموقع المنشور: مفترق الزهور، عمارة وهبة، الطابق الأول'),
  candidate('white', 'White Cafe', 'وايت كافيه', 'deir'), candidate('space-plus', 'Space Plus', 'سبيس بلس', 'gaza'),
  candidate('lego', 'LegoSpaces', 'ليغو سبيسز', 'gaza'), candidate('eleven', 'Eleven Hub', 'إليفن هب', 'gaza'),
  candidate('act', 'ACT Hub', 'إيه سي تي هب', 'gaza'), candidate('picti', 'PICTI / BitHub', 'بيكتي / بت هب', 'gaza'),
  candidate('bani', 'BaniSquare', 'بني سكوير', 'khan'), candidate('awtar', 'Awtar Hub', 'أوتار هب', 'khan'),
];
export const venueName = (v: Venue, lang: Lang) => lang === 'ar' ? v.nameAr : v.name;
export const regionName = (r: Region, lang: Lang) => regions[r][lang];
export function canBook(v: Venue): boolean {
  return v.verified && v.capacity !== null && v.capacity > 0 && v.open !== null && v.close !== null && v.close > v.open && Object.values(v.prices).some(p => typeof p === 'number' && p > 0);
}
export function enforceBranch(v: Venue): Venue {
  return v.id === 'z2h-nuseirat' ? { ...v, verified: true, capacity: v.capacity ?? 10, open: v.open ?? 9, close: v.close ?? 17, laptop: 'own', prices: { phone: 3, laptop: 4 }, facilities: ['wifi', 'power', 'study'] } : v;
}
