import { useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import type { DailyLog } from '../lib/schema'
import { recomputeLatihanDone, sleepDuration, taskDone } from '../lib/schema'
import {
  POPULAR_FOODS,
  allFoods,
  entryFromFood,
  entryPorsi,
  entryProtein,
  findFood,
  stepEntryGram,
  totalKalori,
  totalProtein,
  type FoodCatalogItem,
  type FoodEntry,
} from '../lib/food'
import { riseChild, staggerParent } from '../lib/anim-variants'
import {
  IconActivity,
  IconCheck,
  IconDroplet,
  IconDumbbell,
  IconFlame,
  IconLeaf,
  IconMoon,
  IconNote,
  IconUser,
} from './icons'

type Props = {
  log: DailyLog
  readOnly: boolean
  onChange: (patch: Partial<DailyLog>) => void
  foodDb: FoodCatalogItem[]
  onFoodDbChange: (items: FoodCatalogItem[]) => void
}

function clampNum(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo
  return Math.max(lo, Math.min(hi, v))
}

function fmtPorsi(p: number): string {
  return Number.isInteger(p) ? String(p) : p.toFixed(1)
}

function Card({
  done,
  icon,
  title,
  target,
  children,
  wide,
}: {
  done: boolean
  icon: ReactNode
  title: string
  target: string
  children: ReactNode
  wide?: boolean
}) {
  return (
    <motion.section variants={riseChild} className={`card ${done ? 'done' : ''}${wide ? ' wide' : ''}`} aria-label={title}>
      <div className="card-head">
        <span className="field-icon">{icon}</span>
        <div>
          <div className="card-title">{title}</div>
          <div className="card-target">Target: {target}</div>
        </div>
        <span className="status-dot" role="img" aria-label={done ? 'Selesai' : 'Belum selesai'}>
          <IconCheck size={16} />
        </span>
      </div>
      {children}
    </motion.section>
  )
}

// ---------- Ransum Hashira: log makanan -> protein otomatis ----------
function FoodCard({ log, readOnly, onChange, foodDb, onFoodDbChange }: Props) {
  const [nama, setNama] = useState('')
  const [qty, setQty] = useState('1')
  const [customProtein, setCustomProtein] = useState('')
  const [customKalori, setCustomKalori] = useState('')
  const [simpan, setSimpan] = useState(true)

  const entries = log.makanan ?? []
  const total = entries.length > 0 ? totalProtein(entries) : log.protein_g
  const kcal = totalKalori(entries)
  const pct = Math.min(100, Math.round((total / 140) * 100))
  const known = findFood(nama, foodDb)
  const porsiGram = known?.porsiGram ?? 100
  const canAdd = nama.trim().length > 0 && (known !== undefined || Number(customProtein) > 0)

  // Satu sumber kebenaran: daftar entri ditulis bersama protein_g turunannya.
  const commit = (next: FoodEntry[]) => {
    if (next.length === 0) onChange({ makanan: undefined, protein_g: 0 })
    else onChange({ makanan: next, protein_g: totalProtein(next) })
  }

  const addFood = (f: FoodCatalogItem, g?: number) => commit([...entries, entryFromFood(f, g)])

  const updateGram = (id: string, g: number) =>
    commit(entries.map((e) => (e.id === id ? { ...e, gram: clampNum(g, 1, 2000) } : e)))

  const removeEntry = (id: string) => commit(entries.filter((e) => e.id !== id))

  // Makanan dari katalog: qty = jumlah porsi (× porsiGram). Makanan baru: qty = gram.
  const rawQty = Math.round(Number(qty))
  const hintGram = known ? clampNum(rawQty, 1, 20) * porsiGram : clampNum(rawQty, 1, 2000)
  const hintProtein = Math.round(
    (hintGram * (known ? known.proteinPer100g : Number(customProtein) || 0)) / 100,
  )

  const addFromForm = () => {
    if (!canAdd) return
    let f = known
    if (!f) {
      f = {
        nama: nama.trim(),
        proteinPer100g: clampNum(Number(customProtein), 0, 100),
        kaloriPer100g: clampNum(Number(customKalori), 0, 900),
      }
      if (simpan) onFoodDbChange([...foodDb, f])
    }
    addFood(f, hintGram)
    setNama('')
    setQty('1')
    setCustomProtein('')
    setCustomKalori('')
  }

  return (
    <Card done={taskDone(log, 'protein_g')} icon={<IconFlame />}
      title="Ransum Hashira (Protein)" target="140–160 g">
      <div className="food-summary">
        <strong>{total} g</strong>
        <span className="unit">protein{kcal > 0 ? ` • ${kcal} kkal` : ''}</span>
      </div>
      <div className="mini-bar food-bar">
        <span style={{ width: `${pct}%` }} />
      </div>

      <div className="chips" role="group" aria-label="Tambah cepat makanan">
        {POPULAR_FOODS.map((n) => {
          const f = findFood(n, foodDb)
          if (!f) return null
          return (
            <button key={n} type="button" className="chip" disabled={readOnly} onClick={() => addFood(f)}>
              + {f.nama} {f.porsiLabel ? `(${f.porsiLabel})` : ''}
            </button>
          )
        })}
      </div>

      {entries.length > 0 && (
        <ul className="food-list">
          {entries.map((e) => (
            <li key={e.id} className="food-row">
              <div className="food-main">
                <span className="food-name">{e.nama}</span>
                <div className="porsi-step" role="group" aria-label={`Porsi ${e.nama}`}>
                  <button type="button" className="step-btn" disabled={readOnly}
                    aria-label={`Kurangi porsi ${e.nama}`}
                    onClick={() => updateGram(e.id, stepEntryGram(e, -1))}>−</button>
                  <span className="porsi-val">{fmtPorsi(entryPorsi(e))}×</span>
                  <button type="button" className="step-btn" disabled={readOnly}
                    aria-label={`Tambah porsi ${e.nama}`}
                    onClick={() => updateGram(e.id, stepEntryGram(e, 1))}>+</button>
                </div>
                <button type="button" className="icon-btn" disabled={readOnly}
                  aria-label={`Hapus ${e.nama}`} onClick={() => removeEntry(e.id)}>×</button>
              </div>
              <div className="food-sub">
                <input
                  type="number" inputMode="numeric" className="food-gram" min={1} max={2000}
                  value={e.gram} disabled={readOnly} aria-label={`Gram ${e.nama}`}
                  onChange={(ev) => updateGram(e.id, Number(ev.target.value))}
                />
                <span className="unit">g → {Math.round(entryProtein(e))} g protein</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!readOnly && (
        <>
          <div className="food-add">
            <input
              className="text" list="food-options" placeholder="Makanan (cth: tempe)"
              value={nama} aria-label="Nama makanan"
              onChange={(e) => setNama(e.target.value)}
            />
            <datalist id="food-options">
              {allFoods(foodDb).map((f) => (
                <option key={f.nama} value={f.nama} />
              ))}
            </datalist>
            <input
              type="number" inputMode="numeric" className="food-gram" min={1}
              max={known ? 20 : 2000} value={qty}
              aria-label={known ? 'Jumlah porsi' : 'Jumlah gram'}
              onChange={(e) => setQty(e.target.value)}
            />
            <span className="unit">
              {known ? `porsi (${porsiGram} g) = ${hintGram} g` : 'gram'}
            </span>
            <button type="button" className="btn-ghost" disabled={!canAdd} onClick={addFromForm}>
              Tambah
            </button>
          </div>

          {nama.trim().length > 0 && (
            <p className="muted food-hint">
              {hintGram} g → ±{hintProtein} g protein
            </p>
          )}

          {nama.trim().length > 0 && !known && (
            <div className="food-custom">
              <input
                type="number" inputMode="decimal" min={0} max={100} placeholder="protein g/100g"
                value={customProtein} aria-label="Protein per 100 gram"
                onChange={(e) => setCustomProtein(e.target.value)}
              />
              <input
                type="number" inputMode="decimal" min={0} max={900} placeholder="kkal/100g"
                value={customKalori} aria-label="Kalori per 100 gram"
                onChange={(e) => setCustomKalori(e.target.value)}
              />
              <label className="row">
                <input type="checkbox" checked={simpan} onChange={(e) => setSimpan(e.target.checked)} />
                Simpan ke katalog
              </label>
            </div>
          )}

          {entries.length === 0 && (
            <div className="card-input">
              <input
                type="number" inputMode="decimal" min={0} max={300} step={5}
                value={log.protein_g} aria-label="Protein manual (g)"
                onChange={(e) => onChange({ protein_g: clampNum(Number(e.target.value), 0, 300) })}
              />
              <span className="unit">g — atau isi manual bila tidak mencatat makanan</span>
            </div>
          )}
        </>
      )}
    </Card>
  )
}

// ---------- Hidrasi: tombol ml ----------
function HydrationCard({ log, readOnly, onChange }: Pick<Props, 'log' | 'readOnly' | 'onChange'>) {
  const ml = typeof log.air_ml === 'number' ? log.air_ml : null
  const add = (delta: number) => {
    const base = ml ?? Math.round(log.air_L * 1000)
    const next = Math.max(0, base + delta)
    onChange({ air_ml: next, air_L: Math.round(next / 100) / 10 })
  }
  return (
    <Card done={taskDone(log, 'air_L')} icon={<IconDroplet />} title="Hidrasi" target="3–4 L">
      <div className="chips" role="group" aria-label="Tambah air cepat">
        <button type="button" className="chip" disabled={readOnly} onClick={() => add(250)}>+250 ml</button>
        <button type="button" className="chip" disabled={readOnly} onClick={() => add(600)}>+600 ml</button>
        <button type="button" className="chip" disabled={readOnly} onClick={() => add(1000)}>+1 L</button>
        <button type="button" className="chip" disabled={readOnly || !ml} onClick={() => add(-250)}>−250 ml</button>
      </div>
      <div className="card-input">
        <input
          type="number" inputMode="decimal" min={0} max={10} step={0.25}
          value={log.air_L} disabled={readOnly} aria-label="Hidrasi (liter)"
          onChange={(e) => onChange({
            air_L: clampNum(Number(e.target.value), 0, 10),
            air_ml: undefined,
          })}
        />
        <span className="unit">L{ml !== null ? ` (${ml} ml)` : ''}</span>
      </div>
    </Card>
  )
}

// ---------- Tidur: jam mulai & bangun -> durasi ----------
function SleepCard({ log, readOnly, onChange }: Pick<Props, 'log' | 'readOnly' | 'onChange'>) {
  const hasTimes = Boolean(log.tidur_mulai && log.tidur_bangun)
  const durasi = hasTimes ? sleepDuration(log.tidur_mulai as string, log.tidur_bangun as string) : 0
  return (
    <Card done={taskDone(log, 'tidur_jam')} icon={<IconMoon />} title="Tidur Pemulihan" target="7–8 jam">
      <div className="measure">
        <label>Mulai
          <input
            type="time" value={log.tidur_mulai ?? ''} disabled={readOnly}
            onChange={(e) => onChange({ tidur_mulai: e.target.value || undefined })}
          />
        </label>
        <label>Bangun
          <input
            type="time" value={log.tidur_bangun ?? ''} disabled={readOnly}
            onChange={(e) => onChange({ tidur_bangun: e.target.value || undefined })}
          />
        </label>
      </div>
      <div className="card-input">
        <input
          type="number" inputMode="decimal" min={0} max={24} step={0.5}
          value={log.tidur_jam} disabled={readOnly || hasTimes} aria-label="Tidur (jam)"
          onChange={(e) => onChange({ tidur_jam: clampNum(Number(e.target.value), 0, 24) })}
        />
        <span className="unit">jam{hasTimes ? ` (otomatis${durasi ? `: ${durasi}` : ''})` : ''}</span>
      </div>
    </Card>
  )
}

function NumField({
  icon, label, target, value, min, max, step, unit, done, readOnly, onInput,
}: {
  icon: ReactNode; label: string; target: string; value: number; min?: number; max?: number; step?: number
  unit: string; done: boolean; readOnly: boolean; onInput: (v: number) => void
}) {
  return (
    <Card done={done} icon={icon} title={label} target={target}>
      <div className="card-input">
        <input
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : 0}
          min={min}
          max={max}
          step={step}
          disabled={readOnly}
          aria-label={`${label} (${unit})`}
          onChange={(e) => onInput(Number(e.target.value))}
        />
        <span className="unit">{unit}</span>
      </div>
    </Card>
  )
}

export default function Checklist({ log, readOnly, onChange, foodDb, onFoodDbChange }: Props) {
  // Diturunkan dari aturan, bukan dari log.latihan_done yang bisa basi —
  // di hari istirahat latihan checkbox tetap ✓ walau nilai tersimpan masih false.
  const latihanDone = recomputeLatihanDone(log, log.date)
  return (
    <motion.div
      key={log.date}
      className="grid"
      variants={staggerParent}
      initial="hidden"
      animate="show"
    >
      <FoodCard log={log} readOnly={readOnly} onChange={onChange}
        foodDb={foodDb} onFoodDbChange={onFoodDbChange} />
      <HydrationCard log={log} readOnly={readOnly} onChange={onChange} />
      <NumField icon={<IconActivity />} label="NEAT (Langkah)" target="8.000–10.000" value={log.langkah}
        min={0} max={50000} step={500} unit="langkah" done={taskDone(log, 'langkah')}
        readOnly={readOnly} onInput={(v) => onChange({ langkah: Math.max(0, Math.min(50000, Math.round(v || 0))) })} />
      <SleepCard log={log} readOnly={readOnly} onChange={onChange} />

      <Card done={latihanDone} icon={<IconDumbbell />} title="Sesi Latihan" target="otomatis dari checklist tab Latihan">
        <label className="row">
          <input
            type="checkbox"
            checked={latihanDone}
            disabled
            readOnly
            aria-label="Status Sesi Latihan (otomatis)"
          />
          {latihanDone ? 'Sesi latihan tercatat selesai' : 'Belum selesai — isi checklist di tab Latihan'}
        </label>
        <input className="text" type="text" value={log.latihan_menu} disabled={readOnly}
          placeholder="cth: Hari 1: Upper Pull & Grip" aria-label="Menu latihan"
          onChange={(e) => onChange({ latihan_menu: e.target.value })} />
      </Card>

      <Card done={log.postur_done} icon={<IconUser />} title="Postur Sanemi" target="dada busung, bahu ke belakang">
        <label className="row">
          <input type="checkbox" checked={log.postur_done} disabled={readOnly}
            onChange={(e) => onChange({ postur_done: e.target.checked })} />
          Jaga postur sepanjang hari
        </label>
      </Card>

      <Card done={log.makanan_clean} icon={<IconLeaf />} title="Makan Bersih" target="defisit 300–500 kkal">
        <label className="row">
          <input type="checkbox" checked={log.makanan_clean} disabled={readOnly}
            onChange={(e) => onChange({ makanan_clean: e.target.checked })} />
          Whole foods, hindari gula/olahan
        </label>
      </Card>

      <Card done={(log.catatan ?? '').trim().length > 0} icon={<IconNote />}
        title="Catatan / Refleksi + Ukur Mingguan" target="berat & pinggang diisi Minggu pagi" wide>
        <div className="measure">
          <label>Berat (kg)
            <input type="number" inputMode="decimal" min={0} max={300} step={0.1} disabled={readOnly}
              value={log.berat_kg ?? ''} placeholder="cth 73.0"
              onChange={(e) => onChange({ berat_kg: e.target.value === '' ? undefined : Number(e.target.value) })} />
          </label>
          <label>Pinggang (cm)
            <input type="number" inputMode="decimal" min={0} max={200} step={0.5} disabled={readOnly}
              value={log.pinggang_cm ?? ''} placeholder="cth 82"
              onChange={(e) => onChange({ pinggang_cm: e.target.value === '' ? undefined : Number(e.target.value) })} />
          </label>
        </div>
        <textarea className="text" rows={3} disabled={readOnly} value={log.catatan ?? ''}
          placeholder="Kendala / pencapaian hari ini..." aria-label="Catatan harian"
          onChange={(e) => onChange({ catatan: e.target.value })} />
      </Card>
    </motion.div>
  )
}
