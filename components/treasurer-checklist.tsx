"use client"

import { useState, useEffect } from "react"
import { Check, RotateCcw } from "lucide-react"

interface ChecklistItem {
  id: number
  label: string
  completed: boolean
  notes: string
}

const INITIAL_ITEMS: Omit<ChecklistItem, "completed" | "notes">[] = [
  { id: 1, label: "Rekonsiliasi rekening bank" },
  { id: 2, label: "Input semua transaksi pemasukan & pengeluaran ke sistem (Odoo)" },
  { id: 3, label: "Verifikasi saldo kas & bank sesuai catatan" },
  { id: 4, label: "Cek dan update status piutang/hutang" },
  { id: 5, label: "Generate laporan keuangan bulanan (Neraca, Laporan Aktivitas)" },
  { id: 6, label: "Kirim laporan ke pengurus inti" },
  { id: 7, label: "Backup data keuangan (Odoo & dokumen pendukung)" },
  { id: 8, label: "Review realisasi anggaran vs aktual" },
  { id: 9, label: "Perbarui daftar aset & inventaris (jika ada)" },
  { id: 10, label: "Catatan tambahan / kendala bulan ini" },
]

export default function TreasurerChecklist() {
  const [items, setItems] = useState<ChecklistItem[]>([])
  const [generalNotes, setGeneralNotes] = useState("")
  const [mounted, setMounted] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("treasurerChecklist")
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setItems(parsed.items || [])
        setGeneralNotes(parsed.generalNotes || "")
      } catch {
        initializeItems()
      }
    } else {
      initializeItems()
    }
    setMounted(true)
  }, [])

  // Save to localStorage whenever items or notes change
  useEffect(() => {
    if (mounted) {
      localStorage.setItem("treasurerChecklist", JSON.stringify({ items, generalNotes }))
    }
  }, [items, generalNotes, mounted])

  const initializeItems = () => {
    const newItems = INITIAL_ITEMS.map((item) => ({
      ...item,
      completed: false,
      notes: "",
    }))
    setItems(newItems)
  }

  const toggleItem = (id: number) => {
    setItems(items.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item)))
  }

  const updateNotes = (id: number, notes: string) => {
    setItems(items.map((item) => (item.id === id ? { ...item, notes } : item)))
  }

  const markAllComplete = () => {
    setItems(items.map((item) => ({ ...item, completed: true })))
  }

  const resetMonth = () => {
    initializeItems()
    setGeneralNotes("")
  }

  const completedCount = items.filter((item) => item.completed).length
  const totalCount = items.length
  const progressPercentage = Math.round((completedCount / totalCount) * 100)

  if (!mounted) return null

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "#155dfc" }}>
          Checklist Bendahara Bulanan
        </h1>
        <p className="text-gray-600">MTs. KH A Wahab Muhsin - Alumni</p>
      </div>

      {/* Progress Section */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">Progres Penyelesaian</span>
          <span className="text-lg font-bold text-black">
            {completedCount}/{totalCount} tugas selesai
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className="h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%`, backgroundColor: "#155dfc" }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">{progressPercentage}% selesai</p>
      </div>

      {/* Checklist Items */}
      <div className="space-y-3 mb-6">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            {/* Checkbox and Label */}
            <div className="flex items-start gap-3 mb-3">
              <button
                onClick={() => toggleItem(item.id)}
                className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-all mt-0.5 ${
                  item.completed ? "border-gray-300 hover:border-gray-400" : "border-gray-300 hover:border-gray-400"
                }`}
                style={item.completed ? { backgroundColor: "#155dfc", borderColor: "#155dfc" } : {}}
                aria-label={`Toggle ${item.label}`}
              >
                {item.completed && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
              </button>
              <label
                className={`flex-1 text-sm font-medium cursor-pointer transition-all ${
                  item.completed ? "text-gray-500 line-through" : "text-black"
                }`}
                onClick={() => toggleItem(item.id)}
              >
                {item.label}
              </label>
            </div>

            {/* Notes Input - Only for items 1-9 */}
            {index < 9 && (
              <input
                type="text"
                placeholder="Catatan (opsional)"
                value={item.notes}
                onChange={(e) => updateNotes(item.id, e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded bg-gray-50 text-black placeholder-gray-400 focus:outline-none focus:border-transparent transition-all"
                style={{
                  boxShadow: "0 0 0 0 rgba(0, 0, 0, 0)",
                }}
                onFocus={(e) => {
                  e.target.style.boxShadow = "0 0 0 2px #155dfc"
                }}
                onBlur={(e) => {
                  e.target.style.boxShadow = "0 0 0 0 rgba(0, 0, 0, 0)"
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* General Notes Textarea - Item 10 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <label className="block text-sm font-medium text-black mb-3">Catatan Tambahan / Kendala Bulan Ini</label>
        <textarea
          value={generalNotes}
          onChange={(e) => setGeneralNotes(e.target.value)}
          placeholder="Tuliskan catatan atau kendala yang dihadapi bulan ini..."
          rows={4}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded bg-gray-50 text-black placeholder-gray-400 focus:outline-none focus:border-transparent transition-all resize-none"
          style={{
            boxShadow: "0 0 0 0 rgba(0, 0, 0, 0)",
          }}
          onFocus={(e) => {
            e.target.style.boxShadow = "0 0 0 2px #155dfc"
          }}
          onBlur={(e) => {
            e.target.style.boxShadow = "0 0 0 0 rgba(0, 0, 0, 0)"
          }}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={markAllComplete}
          className="flex-1 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
          style={{ backgroundColor: "#155dfc" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#0d47a1"
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#155dfc"
          }}
        >
          <Check className="w-4 h-4" />
          Tandai Semua Selesai
        </button>
        <button
          onClick={resetMonth}
          className="flex-1 bg-gray-200 hover:bg-gray-300 text-black font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Bulan Ini
        </button>
      </div>
    </div>
  )
}
