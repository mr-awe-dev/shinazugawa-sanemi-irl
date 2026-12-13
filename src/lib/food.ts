// Katalog makanan offline + makanan custom (localStorage).
// Nilai gizi umum per 100 gram. Tanpa internet/API.

export type FoodEntry = {
  id: string
  nama: string
  gram: number
  proteinPer100g: number
  kaloriPer100g: number
  /** Gram per 1 porsi/butir. Opsional: entri lama tanpa ini dianggap 100 g. */
  porsiGram?: number
}

export type FoodCatalogItem = {
  nama: string
  proteinPer100g: number
  kaloriPer100g: number
  /** Gram default untuk 1 porsi/butir (opsional). */
  porsiGram?: number
  porsiLabel?: string
}

const KEY = 'sanemi-fooddb-v1'

// Sumber: tabel komposisi pangan umum (nilai pendekatan, bukan label presisi).
export const FOOD_CATALOG: FoodCatalogItem[] = [
  { nama: 'Telur ayam', proteinPer100g: 13, kaloriPer100g: 154, porsiGram: 55, porsiLabel: '1 butir' },
  { nama: 'Putih telur', proteinPer100g: 11, kaloriPer100g: 52, porsiGram: 33, porsiLabel: '1 putih' },
  { nama: 'Tempe', proteinPer100g: 19, kaloriPer100g: 193, porsiGram: 100, porsiLabel: '1 potong' },
  { nama: 'Tahu putih', proteinPer100g: 8, kaloriPer100g: 76, porsiGram: 100, porsiLabel: '1 potong' },
  { nama: 'Oncom', proteinPer100g: 13, kaloriPer100g: 187, porsiGram: 100, porsiLabel: '1 potong' },
  { nama: 'Dada ayam', proteinPer100g: 31, kaloriPer100g: 165, porsiGram: 150, porsiLabel: '1 potong' },
  { nama: 'Paha ayam', proteinPer100g: 26, kaloriPer100g: 220, porsiGram: 120, porsiLabel: '1 potong' },
  { nama: 'Hati ayam', proteinPer100g: 19, kaloriPer100g: 167, porsiGram: 80, porsiLabel: '1 potong' },
  { nama: 'Ikan kembung', proteinPer100g: 21, kaloriPer100g: 145, porsiGram: 100, porsiLabel: '1 ekor' },
  { nama: 'Ikan tongkol', proteinPer100g: 24, kaloriPer100g: 130, porsiGram: 100, porsiLabel: '1 potong' },
  { nama: 'Salmon', proteinPer100g: 20, kaloriPer100g: 208, porsiGram: 120, porsiLabel: '1 fillet' },
  { nama: 'Ikan teri kering', proteinPer100g: 33, kaloriPer100g: 170, porsiGram: 20, porsiLabel: '1 genggam' },
  { nama: 'Sarden kaleng', proteinPer100g: 25, kaloriPer100g: 200, porsiGram: 100, porsiLabel: '1 porsi' },
  { nama: 'Tuna kaleng', proteinPer100g: 25, kaloriPer100g: 116, porsiGram: 100, porsiLabel: '1 porsi' },
  { nama: 'Udang', proteinPer100g: 24, kaloriPer100g: 99, porsiGram: 100, porsiLabel: '1 porsi' },
  { nama: 'Daging sapi', proteinPer100g: 26, kaloriPer100g: 250, porsiGram: 100, porsiLabel: '1 potong' },
  { nama: 'Daging kambing', proteinPer100g: 24, kaloriPer100g: 258, porsiGram: 100, porsiLabel: '1 potong' },
  { nama: 'Bakso sapi', proteinPer100g: 12, kaloriPer100g: 200, porsiGram: 20, porsiLabel: '1 butir' },
  { nama: 'Whey protein', proteinPer100g: 75, kaloriPer100g: 380, porsiGram: 30, porsiLabel: '1 scoop' },
  { nama: 'Susu UHT', proteinPer100g: 3.2, kaloriPer100g: 65, porsiGram: 250, porsiLabel: '1 gelas' },
  { nama: 'Susu kedelai', proteinPer100g: 3.3, kaloriPer100g: 54, porsiGram: 250, porsiLabel: '1 gelas' },
  { nama: 'Greek yogurt', proteinPer100g: 10, kaloriPer100g: 59, porsiGram: 150, porsiLabel: '1 cup' },
  { nama: 'Keju cheddar', proteinPer100g: 25, kaloriPer100g: 403, porsiGram: 20, porsiLabel: '1 slice' },
  { nama: 'Kacang tanah', proteinPer100g: 26, kaloriPer100g: 567, porsiGram: 30, porsiLabel: '1 genggam' },
  { nama: 'Kacang almond', proteinPer100g: 21, kaloriPer100g: 579, porsiGram: 30, porsiLabel: '1 genggam' },
  { nama: 'Nasi putih', proteinPer100g: 2.6, kaloriPer100g: 130, porsiGram: 100, porsiLabel: '1 centong' },
  { nama: 'Nasi merah', proteinPer100g: 2.6, kaloriPer100g: 111, porsiGram: 100, porsiLabel: '1 centong' },
  { nama: 'Kentang rebus', proteinPer100g: 2, kaloriPer100g: 87, porsiGram: 150, porsiLabel: '1 buah' },
  { nama: 'Ubi jalar', proteinPer100g: 1.6, kaloriPer100g: 86, porsiGram: 150, porsiLabel: '1 buah' },
  { nama: 'Oatmeal', proteinPer100g: 13, kaloriPer100g: 389, porsiGram: 40, porsiLabel: '1 porsi' },
  { nama: 'Roti gandum', proteinPer100g: 12, kaloriPer100g: 250, porsiGram: 30, porsiLabel: '1 lembar' },
  { nama: 'Mie instan', proteinPer100g: 9, kaloriPer100g: 450, porsiGram: 85, porsiLabel: '1 bungkus' },
  // Kebab: per 100 g diturunkan dari rentang data vendor per porsi.
  // Besar 250 g ≈ 29 g protein / 550 kkal (rentang 20–38 g / 450–650 kkal).
  { nama: 'Kebab besar', proteinPer100g: 11.6, kaloriPer100g: 220, porsiGram: 250, porsiLabel: '1 besar' },
  // XL 350 g ≈ 40 g protein / 775 kkal (rentang 30–50 g / 650–900+ kkal).
  { nama: 'Kebab XL', proteinPer100g: 11.4, kaloriPer100g: 221, porsiGram: 350, porsiLabel: '1 XL' },
  { nama: 'Pisang', proteinPer100g: 1.1, kaloriPer100g: 89, porsiGram: 120, porsiLabel: '1 buah' },
  { nama: 'Bayam', proteinPer100g: 2.9, kaloriPer100g: 23, porsiGram: 100, porsiLabel: '1 mangkuk' },
  { nama: 'Brokoli', proteinPer100g: 2.8, kaloriPer100g: 34, porsiGram: 100, porsiLabel: '1 mangkuk' },
  { nama: 'Buncis', proteinPer100g: 1.8, kaloriPer100g: 31, porsiGram: 100, porsiLabel: '1 mangkuk' },
  { nama: 'Edamame', proteinPer100g: 11, kaloriPer100g: 121, porsiGram: 100, porsiLabel: '1 mangkuk' },
  { nama: 'Jagung manis', proteinPer100g: 3.3, kaloriPer100g: 86, porsiGram: 150, porsiLabel: '1 bonggol' },
  { nama: 'Alpukat', proteinPer100g: 2, kaloriPer100g: 160, porsiGram: 100, porsiLabel: '½ buah' },
]

/** Chip tambah-cepat di kartu makanan (harus ada di katalog). */
export const POPULAR_FOODS = ['Telur ayam', 'Tempe', 'Dada ayam', 'Whey protein']

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function isCatalogItem(v: unknown): v is FoodCatalogItem {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  return (
    typeof o.nama === 'string' &&
    o.nama.trim().length > 0 &&
    typeof o.proteinPer100g === 'number' &&
    Number.isFinite(o.proteinPer100g) &&
    typeof o.kaloriPer100g === 'number' &&
    Number.isFinite(o.kaloriPer100g)
  )
}

export function sanitizeFoodDb(v: unknown): FoodCatalogItem[] {
  if (!Array.isArray(v)) return []
  return v.filter(isCatalogItem).map((f) => ({
    nama: f.nama.trim(),
    proteinPer100g: f.proteinPer100g,
    kaloriPer100g: f.kaloriPer100g,
    ...(typeof f.porsiGram === 'number' ? { porsiGram: f.porsiGram } : {}),
    ...(typeof f.porsiLabel === 'string' ? { porsiLabel: f.porsiLabel } : {}),
  }))
}

export function loadFoodDb(): FoodCatalogItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    return sanitizeFoodDb(JSON.parse(raw))
  } catch {
    return []
  }
}

export function saveFoodDb(items: FoodCatalogItem[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    /* abaikan */
  }
}

export function allFoods(custom: FoodCatalogItem[] = []): FoodCatalogItem[] {
  const seen = new Set<string>()
  const out: FoodCatalogItem[] = []
  for (const f of [...FOOD_CATALOG, ...custom]) {
    const k = f.nama.toLowerCase()
    if (seen.has(k)) continue
    seen.add(k)
    out.push(f)
  }
  return out
}

export function findFood(nama: string, custom: FoodCatalogItem[] = []): FoodCatalogItem | undefined {
  const q = nama.trim().toLowerCase()
  if (!q) return undefined
  return allFoods(custom).find((f) => f.nama.toLowerCase() === q)
}

export function searchFood(query: string, custom: FoodCatalogItem[] = [], limit = 8): FoodCatalogItem[] {
  const q = query.trim().toLowerCase()
  const pool = allFoods(custom)
  if (!q) return pool.slice(0, limit)
  const starts = pool.filter((f) => f.nama.toLowerCase().startsWith(q))
  const contains = pool.filter((f) => !starts.includes(f) && f.nama.toLowerCase().includes(q))
  return [...starts, ...contains].slice(0, limit)
}

export function entryFromFood(food: FoodCatalogItem, gram?: number): FoodEntry {
  return {
    id: uid(),
    nama: food.nama,
    gram: gram ?? food.porsiGram ?? 100,
    proteinPer100g: food.proteinPer100g,
    kaloriPer100g: food.kaloriPer100g,
    porsiGram: food.porsiGram ?? 100,
  }
}

/** Gram per porsi entri (entri lama tanpa porsiGram dianggap 100 g). */
export function entryPorsiGram(e: FoodEntry): number {
  return e.porsiGram && e.porsiGram > 0 ? e.porsiGram : 100
}

/** Jumlah porsi perkiraan, untuk label "≈ 2 porsi". */
export function entryPorsi(e: FoodEntry): number {
  return e.gram / entryPorsiGram(e)
}

/** Gram setelah menambah/mengurangi n porsi; tidak pernah di bawah 1 g. */
export function stepEntryGram(e: FoodEntry, deltaPorsi: number): number {
  return Math.max(1, Math.round(e.gram + deltaPorsi * entryPorsiGram(e)))
}

export function entryProtein(e: FoodEntry): number {
  return (e.gram * e.proteinPer100g) / 100
}

export function entryKalori(e: FoodEntry): number {
  return (e.gram * e.kaloriPer100g) / 100
}

export function totalProtein(entries: FoodEntry[]): number {
  return Math.round(entries.reduce((n, e) => n + entryProtein(e), 0))
}

export function totalKalori(entries: FoodEntry[]): number {
  return Math.round(entries.reduce((n, e) => n + entryKalori(e), 0))
}
