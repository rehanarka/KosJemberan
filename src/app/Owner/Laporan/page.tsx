"use client";

import { GetOwnerLaporan, OwnerReportItem, TandaiPembayaranSudahBayar } from "@/app/services/kos";
import OwnerSidebar from "@/components/ownerSidebar";
import { CalendarClock, CircleDollarSign, Clock3, ReceiptText } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

function formatTanggal(value: string | null) {
  if (!value) return "Belum ada konfirmasi bayar";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal belum valid";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatRupiah(value: number | null) {
  if (value === null) return "Belum ada tagihan";
  return `Rp ${value.toLocaleString("id-ID")}`;
}

function getTipePembayaran(value: string | null) {
  if (!value) return "Belum diatur";
  return value;
}

function getSelangHari(value: number | null) {
  if (value === null) return "Belum ada data";
  if (value < 0) return `${Math.abs(value)} hari lewat`;
  if (value === 0) return "Jatuh tempo hari ini";
  return `${value} hari lagi`;
}

function getStatusPembayaran(item: OwnerReportItem) {
  const today = new Date();
  const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dueDate = item.tanggal_jatuh_tempo ? new Date(item.tanggal_jatuh_tempo) : null;

  if (!dueDate || Number.isNaN(dueDate.getTime())) {
    return item.status_pembayaran ?? "Belum dibayar pemilik";
  }

  const normalizedDueDate = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());

  if (item.status_pembayaran === "Sudah bayar") {
    if (normalizedToday < normalizedDueDate) return "Sudah bayar";
    if (normalizedToday.getTime() === normalizedDueDate.getTime()) return "Belum dibayar pemilik";
    return "Terlambat";
  }

  if (normalizedToday > normalizedDueDate) return "Terlambat";
  return "Belum dibayar pemilik";
}

function getStatusClass(status: string) {
  if (status === "Belum dibayar pemilik" || status === "Belum bayar") return "bg-amber-50 text-amber-700";
  if (status === "Terlambat") return "bg-red-50 text-red-600";
  return "bg-emerald-50 text-[#00885D]";
}

export default function OwnerLaporanPage() {
  const [laporan, setLaporan] = useState<OwnerReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [payingId, setPayingId] = useState("");

  useEffect(() => {
    loadLaporan();
  }, []);

  const loadLaporan = async () => {
    const { data, error } = await GetOwnerLaporan();
    if (error) {
      setMessage(error.message || "Laporan belum bisa dimuat.");
    }
    setLaporan(data);
    setIsLoading(false);
  };

  const handleSudahBayar = async (pembayaranId: string) => {
    setPayingId(pembayaranId);
    setMessage("");

    const { error } = await TandaiPembayaranSudahBayar(pembayaranId);
    if (error) {
      setMessage(error.message || "Status pembayaran gagal diperbarui.");
      setPayingId("");
      return;
    }

    await loadLaporan();
    setPayingId("");
  };

  const monthOptions = useMemo(() => {
    const formatter = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" });
    const values = new Map<string, string>();

    laporan.forEach((item) => {
      if (!item.tanggal_jatuh_tempo) return;
      const tanggal = new Date(item.tanggal_jatuh_tempo);
      if (Number.isNaN(tanggal.getTime())) return;
      const value = `${tanggal.getFullYear()}-${String(tanggal.getMonth() + 1).padStart(2, "0")}`;
      if (!values.has(value)) {
        values.set(value, formatter.format(tanggal));
      }
    });

    return Array.from(values.entries()).map(([value, label]) => ({ value, label }));
  }, [laporan]);

  const filteredLaporan = useMemo(() => {
    if (selectedMonth === "all") return laporan;

    return laporan.filter((item) => {
      if (!item.tanggal_jatuh_tempo) return false;
      const tanggal = new Date(item.tanggal_jatuh_tempo);
      if (Number.isNaN(tanggal.getTime())) return false;
      const value = `${tanggal.getFullYear()}-${String(tanggal.getMonth() + 1).padStart(2, "0")}`;
      return value === selectedMonth;
    });
  }, [laporan, selectedMonth]);

  const ringkasan = useMemo(() => {
    const totalTahunIni = filteredLaporan.reduce((total, item) => total + (item.nominal_pembayaran ?? 0), 0);
    const bulanSekarang = new Date().getMonth();
    const tahunSekarang = new Date().getFullYear();
    const totalBulanIni = filteredLaporan.reduce((total, item) => {
      if (!item.tanggal_pembayaran) return total;
      const tanggal = new Date(item.tanggal_pembayaran);
      if (Number.isNaN(tanggal.getTime())) return total;
      if (tanggal.getMonth() === bulanSekarang && tanggal.getFullYear() === tahunSekarang) {
        return total + (item.nominal_pembayaran ?? 0);
      }
      return total;
    }, 0);
    const lewatTenggat = filteredLaporan.filter((item) => item.selang_hari !== null && item.selang_hari < 0).length;
    const h3Tenggat = filteredLaporan.filter((item) => item.selang_hari !== null && item.selang_hari >= 0 && item.selang_hari <= 3).length;

    return { totalTahunIni, totalBulanIni, lewatTenggat, h3Tenggat };
  }, [filteredLaporan]);

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="flex flex-col gap-6 px-4 py-2 lg:pl-[284px] lg:pr-6">
        <OwnerSidebar />
        <div className="flex-1 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-2xl font-bold text-slate-800">Laporan</h1>
            <p className="mt-1 text-slate-600">Ringkasan tagihan tayang dari pemilik kos ke admin. Data yang belum dibayar tetap tampil aman tanpa memaksa nilai palsu.</p>
          </div>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 text-slate-500">
                <CircleDollarSign size={18} />
                <span className="text-sm">Pendapatan Tahun Ini</span>
              </div>
              <p className="mt-3 text-xl font-bold text-slate-900">{formatRupiah(ringkasan.totalTahunIni)}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 text-slate-500">
                <ReceiptText size={18} />
                <span className="text-sm">Pendapatan Bulan Ini</span>
              </div>
              <p className="mt-3 text-xl font-bold text-slate-900">{formatRupiah(ringkasan.totalBulanIni)}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 text-slate-500">
                <Clock3 size={18} />
                <span className="text-sm">Kos Lewat Tenggat</span>
              </div>
              <p className="mt-3 text-xl font-bold text-slate-900">{ringkasan.lewatTenggat} kos</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 text-slate-500">
                <CalendarClock size={18} />
                <span className="text-sm">Kos H-3 Tenggat</span>
              </div>
              <p className="mt-3 text-xl font-bold text-slate-900">{ringkasan.h3Tenggat} kos</p>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Daftar Tagihan Listing</h2>
                  <p className="mt-1 text-sm text-slate-500">Kalau pemilik belum membayar biaya tayang, kolom terkait akan menampilkan status pengganti yang aman dibaca.</p>
                </div>
                <div className="w-full md:w-60">
                  <label className="text-sm font-medium text-slate-700">Filter Bulan</label>
                  <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#00885D] focus:ring-2 focus:ring-emerald-100">
                    <option value="all">Semua Bulan</option>
                    {monthOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-3 p-6">
                {[1, 2, 3, 4].map((item) => <div key={item} className="h-14 animate-pulse rounded-xl bg-slate-100"></div>)}
              </div>
            ) : filteredLaporan.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm text-slate-500">Belum ada data tagihan listing untuk filter bulan yang dipilih.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead className="bg-slate-50 text-sm text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-medium">Nama Kos</th>
                      <th className="px-6 py-4 font-medium">Tanggal Bayar</th>
                      <th className="px-6 py-4 font-medium">Tipe Tagihan</th>
                      <th className="px-6 py-4 font-medium">Biaya Tayang</th>
                      <th className="px-6 py-4 font-medium">Selang Hari</th>
                      <th className="px-6 py-4 font-medium">Status</th>
                      <th className="px-6 py-4 font-medium">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                    {filteredLaporan.map((item) => {
                      const status = getStatusPembayaran(item);
                      return (
                        <tr key={item.id}>
                          <td className="px-6 py-4">
                            <p className="font-semibold text-slate-900">{item.nama_kos}</p>
                            <p className="mt-1 text-xs text-slate-500">{item.kategori_kos}</p>
                          </td>
                          <td className="px-6 py-4">{formatTanggal(item.tanggal_pembayaran)}</td>
                          <td className="px-6 py-4">{getTipePembayaran(item.tipe_pembayaran)}</td>
                          <td className="px-6 py-4">{formatRupiah(item.nominal_pembayaran)}</td>
                          <td className="px-6 py-4">{getSelangHari(item.selang_hari)}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(status)}`}>{status}</span>
                          </td>
                          <td className="px-6 py-4">
                            {(status === "Belum dibayar pemilik" || status === "Terlambat") ? (
                              <button type="button" onClick={() => handleSudahBayar(item.id)} disabled={payingId === item.id} className="rounded-lg bg-[#00885D] px-3 py-2 text-xs font-semibold text-white transition hover:cursor-pointer hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
                                {payingId === item.id ? "Menyimpan..." : "Sudah bayar"}
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">Tidak ada aksi</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {message && <div className="border-t border-slate-100 bg-red-50 px-6 py-3 text-sm text-red-600">{message}</div>}
          </section>
        </div>
      </section>
    </main>
  );
}
