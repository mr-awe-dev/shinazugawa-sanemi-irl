import { describe, expect, it } from 'vitest'
import {
  FOOD_CATALOG,
  POPULAR_FOODS,
  allFoods,
  entryFromFood,
  entryKalori,
  entryPorsi,
  entryPorsiGram,
  entryProtein,
  findFood,
  sanitizeFoodDb,
  searchFood,
  stepEntryGram,
  totalKalori,
  totalProtein,
  type FoodEntry,
} from './food'

describe('katalog makanan', () => {
  it('POPULAR_FOODS semuanya ada di katalog (chip tambah-cepat tidak boleh kosong)', () => {
    for (const nama of POPULAR_FOODS) {
      expect(findFood(nama), nama).toBeDefined()
    }
  })

  it('findFood tidak peka huruf besar/kecil dan spasi', () => {
    expect(findFood('  TEMPE ')?.proteinPer100g).toBe(19)
    expect(findFood('makanan tidak ada')).toBeUndefined()
    expect(findFood('')).toBeUndefined()
  })

  it('allFoods menggabungkan custom tanpa duplikasi nama', () => {
    const custom = [
      { nama: 'Tempe', proteinPer100g: 99, kaloriPer100g: 99 },
      { nama: 'Bubur ayam', proteinPer100g: 6, kaloriPer100g: 90 },
    ]
    const pool = allFoods(custom)
    expect(pool.filter((f) => f.nama === 'Tempe')).toHaveLength(1)
    expect(pool.some((f) => f.nama === 'Bubur ayam')).toBe(true)
    // katalog bawaan menang atas custom dengan nama sama
    expect(findFood('Tempe', custom)?.proteinPer100g).toBe(19)
  })

  it('searchFood mengutamakan awalan lalu substring', () => {
    const r = searchFood('ayam')
    expect(r.length).toBeGreaterThan(0)
    for (const f of r) expect(f.nama.toLowerCase()).toContain('ayam')
  })

  it('searchFood kosong mengembalikan potongan katalog', () => {
    expect(searchFood('', [], 5)).toHaveLength(5)
  })

  it('sanitizeFoodDb membuang entri rusak dan menormalkan nama', () => {
    const cleaned = sanitizeFoodDb([
      { nama: '  Bubur ayam ', proteinPer100g: 6, kaloriPer100g: 90 },
      { nama: '', proteinPer100g: 1, kaloriPer100g: 1 },
      { nama: 'Rusak', proteinPer100g: 'x', kaloriPer100g: 1 },
      'bukan objek',
    ])
    expect(cleaned).toEqual([{ nama: 'Bubur ayam', proteinPer100g: 6, kaloriPer100g: 90 }])
    expect(sanitizeFoodDb(null)).toEqual([])
  })

  it('setiap item katalog punya angka wajar', () => {
    for (const f of FOOD_CATALOG) {
      expect(f.proteinPer100g).toBeGreaterThanOrEqual(0)
      expect(f.proteinPer100g).toBeLessThanOrEqual(100)
      expect(f.kaloriPer100g).toBeGreaterThanOrEqual(0)
      expect(f.nama.trim()).toBe(f.nama)
    }
  })

  it('kebab besar & XL masuk rentang data vendor per porsi', () => {
    // Rentang user: besar 450–650 kkal / 20–38 g protein; XL 650–900+ kkal / 30–50 g.
    const besar = entryFromFood(findFood('Kebab besar')!)
    expect(entryKalori(besar)).toBeGreaterThanOrEqual(450)
    expect(entryKalori(besar)).toBeLessThanOrEqual(650)
    expect(entryProtein(besar)).toBeGreaterThanOrEqual(20)
    expect(entryProtein(besar)).toBeLessThanOrEqual(38)

    const xl = entryFromFood(findFood('Kebab XL')!)
    expect(entryKalori(xl)).toBeGreaterThanOrEqual(650)
    expect(entryProtein(xl)).toBeGreaterThanOrEqual(30)
    expect(entryProtein(xl)).toBeLessThanOrEqual(50)
  })
})

describe('perhitungan entri', () => {
  const telur = entryFromFood(findFood('Telur ayam')!)
  const ayam = entryFromFood(findFood('Dada ayam')!)

  it('entryFromFood memakai gram porsi default', () => {
    expect(telur.gram).toBe(55)
    expect(ayam.gram).toBe(150)
  })

  it('protein & kalori proporsional terhadap gram', () => {
    expect(entryProtein(telur)).toBeCloseTo(55 * 13 / 100, 5)
    expect(entryKalori(ayam)).toBeCloseTo(150 * 165 / 100, 5)
  })

  it('gram bisa dioverride', () => {
    expect(entryFromFood(findFood('Tempe')!, 200).gram).toBe(200)
  })

  it('entryFromFood menyimpan porsiGram dari katalog', () => {
    expect(entryFromFood(findFood('Telur ayam')!).porsiGram).toBe(55)
    expect(entryFromFood(findFood('Mie instan')!).porsiGram).toBe(85)
    expect(entryFromFood(findFood('Tempe')!).porsiGram).toBe(100)
  })

  it('entryPorsi menghitung jumlah porsi', () => {
    expect(entryPorsi(entryFromFood(findFood('Telur ayam')!, 220))).toBe(4)
    expect(entryPorsi(entryFromFood(findFood('Mie instan')!, 170))).toBe(2)
  })

  it('stepEntryGram menambah/mengurangi per porsi dan tidak pernah < 1 g', () => {
    const telur = entryFromFood(findFood('Telur ayam')!)
    expect(stepEntryGram(telur, 1)).toBe(110)
    expect(stepEntryGram(telur, -1)).toBe(1) // 55 - 55 = 0 -> dijepit ke 1
    expect(stepEntryGram({ ...telur, gram: 220 }, -1)).toBe(165)
  })

  it('entri lama tanpa porsiGram dianggap 100 g', () => {
    const lama: FoodEntry = { id: 'x', nama: 'Lama', gram: 150, proteinPer100g: 10, kaloriPer100g: 50 }
    expect(entryPorsiGram(lama)).toBe(100)
    expect(entryPorsi(lama)).toBe(1.5)
    expect(stepEntryGram(lama, 1)).toBe(250)
  })

  it('total dibulatkan', () => {
    const entries: FoodEntry[] = [telur, ayam]
    expect(totalProtein(entries)).toBe(Math.round(entryProtein(telur) + entryProtein(ayam)))
    expect(totalKalori(entries)).toBe(Math.round(entryKalori(telur) + entryKalori(ayam)))
    expect(totalProtein([])).toBe(0)
    expect(totalKalori([])).toBe(0)
  })
})
