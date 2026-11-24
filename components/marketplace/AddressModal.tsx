"use client";

import React, { useState, useEffect } from "react";
import { X, MapPin, Check, Loader2 } from "lucide-react";

export interface SavedAddress {
  id: string;
  label: string; // e.g. "Rumah", "Kantor", "Kos"
  recipientName: string;
  phone: string;
  provinceId: string;
  province: string;
  cityId: string;
  city: string;
  districtId: string;
  district: string;
  villageId: string;
  village: string;
  fullAddress: string;
  postalCode: string;
  isDefault: boolean;
}

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (address: SavedAddress) => void;
  initialData?: SavedAddress | null;
}

interface RegionItem {
  id: string;
  name: string;
}

export default function AddressModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: AddressModalProps) {
  const [label, setLabel] = useState<string>("Rumah");
  const [recipientName, setRecipientName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  
  // Cascade Selection States
  const [provinces, setProvinces] = useState<RegionItem[]>([]);
  const [selectedProvinceId, setSelectedProvinceId] = useState<string>("");
  const [selectedProvinceName, setSelectedProvinceName] = useState<string>("");

  const [cities, setCities] = useState<RegionItem[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string>("");
  const [selectedCityName, setSelectedCityName] = useState<string>("");

  const [districts, setDistricts] = useState<RegionItem[]>([]);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>("");
  const [selectedDistrictName, setSelectedDistrictName] = useState<string>("");

  const [villages, setVillages] = useState<RegionItem[]>([]);
  const [selectedVillageId, setSelectedVillageId] = useState<string>("");
  const [selectedVillageName, setSelectedVillageName] = useState<string>("");

  const [fullAddress, setFullAddress] = useState<string>("");
  const [postalCode, setPostalCode] = useState<string>("");
  const [isDefault, setIsDefault] = useState<boolean>(true);

  // Loading States
  const [loadingProvinces, setLoadingProvinces] = useState<boolean>(false);
  const [loadingCities, setLoadingCities] = useState<boolean>(false);
  const [loadingDistricts, setLoadingDistricts] = useState<boolean>(false);
  const [loadingVillages, setLoadingVillages] = useState<boolean>(false);

  const [errorMsg, setErrorMsg] = useState<string>("");

  // Load provinces on mount or when modal opens
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    async function fetchProvinces() {
      setLoadingProvinces(true);
      try {
        const res = await fetch("/api/regions/indonesia?type=provinces");
        const json = await res.json();
        if (isMounted && json.success && Array.isArray(json.data)) {
          setProvinces(json.data);
        }
      } catch (err) {
        console.warn("Gagal memuat provinsi:", err);
      } finally {
        if (isMounted) setLoadingProvinces(false);
      }
    }

    fetchProvinces();

    // Populate initial data if editing
    if (initialData) {
      setLabel(initialData.label || "Rumah");
      setRecipientName(initialData.recipientName || "");
      setPhone(initialData.phone || "");
      setSelectedProvinceId(initialData.provinceId || "");
      setSelectedProvinceName(initialData.province || "");
      setSelectedCityId(initialData.cityId || "");
      setSelectedCityName(initialData.city || "");
      setSelectedDistrictId(initialData.districtId || "");
      setSelectedDistrictName(initialData.district || "");
      setSelectedVillageId(initialData.villageId || "");
      setSelectedVillageName(initialData.village || "");
      setFullAddress(initialData.fullAddress || "");
      setPostalCode(initialData.postalCode || "");
      setIsDefault(initialData.isDefault ?? false);

      // Pre-fetch cities if province exists
      if (initialData.provinceId) {
        fetch(`/api/regions/indonesia?type=regencies&province_id=${initialData.provinceId}`)
          .then((r) => r.json())
          .then((d) => d.success && setCities(d.data));
      }
      if (initialData.cityId) {
        fetch(`/api/regions/indonesia?type=districts&regency_id=${initialData.cityId}`)
          .then((r) => r.json())
          .then((d) => d.success && setDistricts(d.data));
      }
      if (initialData.districtId) {
        fetch(`/api/regions/indonesia?type=villages&district_id=${initialData.districtId}`)
          .then((r) => r.json())
          .then((d) => d.success && setVillages(d.data));
      }
    } else {
      // Reset form
      setLabel("Rumah");
      setRecipientName("");
      setPhone("");
      setSelectedProvinceId("");
      setSelectedProvinceName("");
      setSelectedCityId("");
      setSelectedCityName("");
      setSelectedDistrictId("");
      setSelectedDistrictName("");
      setSelectedVillageId("");
      setSelectedVillageName("");
      setFullAddress("");
      setPostalCode("");
      setIsDefault(true);
      setErrorMsg("");
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, initialData]);

  // When province changes -> fetch cities
  const handleProvinceChange = async (provId: string) => {
    setSelectedProvinceId(provId);
    const p = provinces.find((item) => item.id === provId);
    setSelectedProvinceName(p ? p.name : "");

    // Reset dependent levels
    setSelectedCityId("");
    setSelectedCityName("");
    setCities([]);
    setSelectedDistrictId("");
    setSelectedDistrictName("");
    setDistricts([]);
    setSelectedVillageId("");
    setSelectedVillageName("");
    setVillages([]);

    if (!provId) return;

    setLoadingCities(true);
    try {
      const res = await fetch(`/api/regions/indonesia?type=regencies&province_id=${provId}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setCities(json.data);
      }
    } catch (e) {
      console.warn("Gagal memuat kota/kabupaten:", e);
    } finally {
      setLoadingCities(false);
    }
  };

  // When city changes -> fetch districts
  const handleCityChange = async (cityId: string) => {
    setSelectedCityId(cityId);
    const c = cities.find((item) => item.id === cityId);
    setSelectedCityName(c ? c.name : "");

    // Reset dependent levels
    setSelectedDistrictId("");
    setSelectedDistrictName("");
    setDistricts([]);
    setSelectedVillageId("");
    setSelectedVillageName("");
    setVillages([]);

    if (!cityId) return;

    setLoadingDistricts(true);
    try {
      const res = await fetch(`/api/regions/indonesia?type=districts&regency_id=${cityId}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setDistricts(json.data);
      }
    } catch (e) {
      console.warn("Gagal memuat kecamatan:", e);
    } finally {
      setLoadingDistricts(false);
    }
  };

  // When district changes -> fetch villages
  const handleDistrictChange = async (distId: string) => {
    setSelectedDistrictId(distId);
    const d = districts.find((item) => item.id === distId);
    setSelectedDistrictName(d ? d.name : "");

    // Reset village
    setSelectedVillageId("");
    setSelectedVillageName("");
    setVillages([]);

    if (!distId) return;

    setLoadingVillages(true);
    try {
      const res = await fetch(`/api/regions/indonesia?type=villages&district_id=${distId}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setVillages(json.data);
      }
    } catch (e) {
      console.warn("Gagal memuat kelurahan:", e);
    } finally {
      setLoadingVillages(false);
    }
  };

  const handleVillageChange = (villId: string) => {
    setSelectedVillageId(villId);
    const v = villages.find((item) => item.id === villId);
    setSelectedVillageName(v ? v.name : "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!recipientName.trim()) {
      setErrorMsg("Nama penerima wajib diisi.");
      return;
    }
    if (!phone.trim()) {
      setErrorMsg("Nomor telepon wajib diisi.");
      return;
    }
    if (!selectedProvinceName.trim()) {
      setErrorMsg("Provinsi wajib dipilih.");
      return;
    }
    if (!selectedCityName.trim()) {
      setErrorMsg("Kota/Kabupaten wajib dipilih.");
      return;
    }
    if (!selectedDistrictName.trim()) {
      setErrorMsg("Kecamatan wajib dipilih.");
      return;
    }
    if (!fullAddress.trim()) {
      setErrorMsg("Alamat lengkap jalan & nomor rumah wajib diisi.");
      return;
    }

    const saved: SavedAddress = {
      id: initialData?.id || `addr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      label: label.trim() || "Rumah",
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      provinceId: selectedProvinceId,
      province: selectedProvinceName,
      cityId: selectedCityId,
      city: selectedCityName,
      districtId: selectedDistrictId,
      district: selectedDistrictName,
      villageId: selectedVillageId,
      village: selectedVillageName,
      fullAddress: fullAddress.trim(),
      postalCode: postalCode.trim(),
      isDefault,
    };

    onSave(saved);
    onClose();
  };

  // Lock body scroll and prevent touch bounce when modal is open
  useEffect(() => {
    if (isOpen) {
      const origOverflow = document.body.style.overflow;
      const origTouchAction = document.body.style.touchAction;
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
      return () => {
        document.body.style.overflow = origOverflow;
        document.body.style.touchAction = origTouchAction;
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-x-hidden overflow-y-auto overscroll-contain touch-pan-y">
      <div
        className="relative w-full max-w-lg max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-stone-200 overflow-hidden touch-pan-y"
        role="dialog"
        aria-modal="true"
      >
        {/* Header matching Screenshot 1 */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 border-b border-stone-100 shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-stone-900">
              {initialData ? "Edit Alamat" : "Alamat Baru"}
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Tambahkan alamat untuk pengiriman Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto overflow-x-hidden p-5 sm:p-6 space-y-4 admin-scrollbar">
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          {/* Label Alamat */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Label Alamat
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {["Rumah", "Kantor", "Kos", "Toko"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setLabel(item)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all active:scale-95 touch-manipulation cursor-pointer ${
                    label === item
                      ? "bg-[#104735] text-white shadow-xs"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {item}
                </button>
              ))}
              <input
                type="text"
                placeholder="Lainnya..."
                value={["Rumah", "Kantor", "Kos", "Toko"].includes(label) ? "" : label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-24 sm:w-28 rounded-xl border border-stone-200 px-3 py-1.5 text-xs text-stone-800 focus:outline-hidden focus:border-[#104735]"
              />
            </div>
          </div>

          {/* Recipient Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Nama Penerima <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Nama Lengkap"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#104735] focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Nomor Telepon <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="08xx..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#104735] focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Cascading Region: Provinsi & Kota */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Provinsi <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={selectedProvinceId}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-stone-900 focus:border-[#104735] focus:outline-none transition-all appearance-none cursor-pointer pr-8"
                >
                  <option value="">-- Pilih Provinsi --</option>
                  {provinces.map((prov) => (
                    <option key={prov.id} value={prov.id}>
                      {prov.name}
                    </option>
                  ))}
                </select>
                {loadingProvinces && (
                  <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-stone-400" />
                )}
                {!loadingProvinces && (
                  <span className="pointer-events-none absolute right-3 top-3 text-stone-400 text-xs">▼</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Kota/Kabupaten <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  disabled={!selectedProvinceId || loadingCities}
                  value={selectedCityId}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-stone-900 focus:border-[#104735] focus:outline-none transition-all appearance-none cursor-pointer disabled:bg-stone-50 disabled:text-stone-400 pr-8"
                >
                  <option value="">
                    {loadingCities ? "Memuat Kota..." : "-- Pilih Kota/Kabupaten --"}
                  </option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
                {loadingCities && (
                  <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-stone-400" />
                )}
                {!loadingCities && (
                  <span className="pointer-events-none absolute right-3 top-3 text-stone-400 text-xs">▼</span>
                )}
              </div>
            </div>
          </div>

          {/* Cascading Region: Kecamatan & Kelurahan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Kecamatan <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  disabled={!selectedCityId || loadingDistricts}
                  value={selectedDistrictId}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-stone-900 focus:border-[#104735] focus:outline-none transition-all appearance-none cursor-pointer disabled:bg-stone-50 disabled:text-stone-400 pr-8"
                >
                  <option value="">
                    {loadingDistricts ? "Memuat Kecamatan..." : "-- Pilih Kecamatan --"}
                  </option>
                  {districts.map((dist) => (
                    <option key={dist.id} value={dist.id}>
                      {dist.name}
                    </option>
                  ))}
                </select>
                {loadingDistricts && (
                  <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-stone-400" />
                )}
                {!loadingDistricts && (
                  <span className="pointer-events-none absolute right-3 top-3 text-stone-400 text-xs">▼</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Kelurahan / Desa
              </label>
              <div className="relative">
                <select
                  disabled={!selectedDistrictId || loadingVillages}
                  value={selectedVillageId}
                  onChange={(e) => handleVillageChange(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-stone-900 focus:border-[#104735] focus:outline-none transition-all appearance-none cursor-pointer disabled:bg-stone-50 disabled:text-stone-400 pr-8"
                >
                  <option value="">
                    {loadingVillages ? "Memuat Kelurahan..." : "-- Pilih Kelurahan (Opsional) --"}
                  </option>
                  {villages.map((vill) => (
                    <option key={vill.id} value={vill.id}>
                      {vill.name}
                    </option>
                  ))}
                </select>
                {loadingVillages && (
                  <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-stone-400" />
                )}
                {!loadingVillages && (
                  <span className="pointer-events-none absolute right-3 top-3 text-stone-400 text-xs">▼</span>
                )}
              </div>
            </div>
          </div>

          {/* Full Address Detail */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Alamat Lengkap &amp; Patokan <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              placeholder="Nama jalan, nomor rumah, RT/RW, gang, blok, patokan..."
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#104735] focus:outline-none transition-all"
            />
          </div>

          {/* Kode Pos */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Kode Pos (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: 53181"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#104735] focus:outline-none transition-all"
            />
          </div>

          {/* Checkbox Jadikan Alamat Default */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isDefaultCheckbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-[#104735] focus:ring-[#104735] cursor-pointer"
            />
            <label htmlFor="isDefaultCheckbox" className="text-xs font-medium text-stone-700 cursor-pointer">
              Jadikan alamat default
            </label>
          </div>

          {/* Action Buttons matching Screenshot 1 */}
          <div className="pt-3 space-y-2">
            <button
              type="submit"
              className="w-full rounded-xl bg-black hover:bg-stone-800 text-white py-3 text-xs sm:text-sm font-bold shadow-md transition-all active:scale-[0.99] cursor-pointer"
            >
              Simpan Alamat
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 py-3 text-xs sm:text-sm font-bold transition-all active:scale-[0.99] cursor-pointer"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
