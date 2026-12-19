"use client";

import React, { useState } from "react";
import {
  Users,
  PawPrint,
  Pill,
  ShieldCheck,
  FileText,
  Car,
  Plane,
  CloudSun,
  BookOpen,
  Dumbbell,
  Newspaper,
  Plus,
  Trash2,
  CheckCircle2,
  Droplets,
  AlertTriangle,
} from "lucide-react";
import { useWassel } from "@/components/providers/WasselProvider";
import { todayDateKey } from "@/lib/db/id";
import { getWeatherPreview } from "@/lib/providers";
import type { DocumentRecord, FamilyRelation, PetProfile } from "@/types/wassel";
import {
  EmeraldCard,
  EmeraldSelectableRow,
  PrimaryButton,
  TrustBadge,
} from "@/components/ui/EmeraldPrimitives";

export function FamilyScreen() {
  const { workspace, addFamilyMember, removeFamilyMember } = useWassel();
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<FamilyRelation>("child");
  const [birthDate, setBirthDate] = useState("");

  if (!workspace) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await addFamilyMember({
      name: name.trim(),
      relation,
      birthDate: birthDate || undefined,
    });
    setName("");
    setBirthDate("");
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Users className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Family & Social Profiles
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Manage spouse, children, parents, birthdays, and family commitments.
        </p>
      </header>

      <EmeraldCard>
        <form onSubmit={handleAdd} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="First name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value as FamilyRelation)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            >
              <option value="spouse">Spouse / Partner</option>
              <option value="child">Child</option>
              <option value="parent">Parent</option>
              <option value="grandparent">Grandparent</option>
              <option value="sibling">Sibling</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      <div className="space-y-2">
        {workspace.familyMembers.map((m) => (
          <EmeraldCard key={m.id} className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-bold">{m.name}</p>
              <p className="text-xs capitalize text-[var(--text-secondary)]">
                {m.relation}
                {m.birthDate ? ` • Born ${m.birthDate}` : ""}
                {m.schoolSchedule ? ` • ${m.schoolSchedule}` : ""}
              </p>
              {m.notes && <p className="mt-1 text-xs text-[#48E5B4]">{m.notes}</p>}
            </div>
            <button
              type="button"
              aria-label={`Remove ${m.name}`}
              onClick={() => removeFamilyMember(m.id)}
              className="touch-target flex items-center justify-center text-[#EF4444]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </EmeraldCard>
        ))}
      </div>
    </div>
  );
}

export function PetsScreen() {
  const { workspace, addPet, removePet } = useWassel();
  const [name, setName] = useState("");
  const [species, setSpecies] = useState<PetProfile["species"]>("cat");
  const [vet, setVet] = useState("");
  const [feeding, setFeeding] = useState("08:00 & 13:00");
  const [error, setError] = useState("");

  if (!workspace) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Pet name is required.");
      return;
    }
    setError("");
    await addPet({
      name: name.trim(),
      species,
      veterinarian: vet.trim() || undefined,
      feedingSchedule: feeding.trim() || undefined,
    });
    setName("");
    setVet("");
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <PawPrint className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Pet Care
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Always asks for your pet&apos;s name. Track feeding, vet visits, and food stock.
        </p>
      </header>

      <EmeraldCard>
        <form onSubmit={handleAdd} className="space-y-2.5">
          {error && <p className="text-xs text-[#EF4444]">{error}</p>}
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Pet's name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <select
              value={species}
              onChange={(e) => setSpecies(e.target.value as PetProfile["species"])}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            >
              <option value="cat">Cat</option>
              <option value="dog">Dog</option>
              <option value="bird">Bird</option>
              <option value="fish">Fish</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Veterinarian"
              value={vet}
              onChange={(e) => setVet(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Feeding times"
              value={feeding}
              onChange={(e) => setFeeding(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit">Add</PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      <div className="space-y-2">
        {workspace.pets.map((p) => (
          <EmeraldCard key={p.id} className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-bold">{p.name}</p>
              <p className="text-xs capitalize text-[var(--text-secondary)]">
                {p.species} {p.feedingSchedule ? `• Feeding: ${p.feedingSchedule}` : ""}
                {p.veterinarian ? ` • Vet: ${p.veterinarian}` : ""}
              </p>
            </div>
            <button
              type="button"
              aria-label={`Remove ${p.name}`}
              onClick={() => removePet(p.id)}
              className="touch-target flex items-center justify-center text-[#EF4444]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </EmeraldCard>
        ))}
      </div>
    </div>
  );
}

export function MedicationsScreen() {
  const { workspace, addMedication, confirmMedicationDose } = useWassel();
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("09:00");
  const [stock, setStock] = useState("10");

  if (!workspace) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim()) return;
    await addMedication({
      name: name.trim(),
      dosage: dosage.trim(),
      scheduleTimes: [time],
      stockUnits: Number(stock) || 10,
      lowStockThreshold: 5,
    });
    setName("");
    setDosage("");
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Pill className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Health & Medications
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          WASSEL AI never modifies prescribed treatment or medication dosage automatically.
        </p>
      </header>

      <EmeraldCard>
        <form onSubmit={handleAdd} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder="Medication name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Prescribed dosage"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <input
              type="number"
              min="0"
              placeholder="Stock"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="touch-target w-24 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit" className="flex-1">
              Add Medication
            </PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      <div className="space-y-2.5">
        {workspace.medications.map((med) => {
          const lowStock = med.stockUnits <= med.lowStockThreshold;
          return (
            <EmeraldCard key={med.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold">{med.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {med.dosage} • Scheduled: {med.scheduleTimes.join(", ")}
                  </p>
                  <p className={`mt-1 text-xs ${lowStock ? "text-[#FBBF24]" : "text-[#48E5B4]"}`}>
                    Remaining stock: {med.stockUnits} units
                    {lowStock ? " (Low stock — contact pharmacy or prescriber)" : ""}
                  </p>
                </div>
                <PrimaryButton
                  variant="secondary"
                  className="px-3 py-2 text-xs"
                  onClick={() => confirmMedicationDose(med.id)}
                >
                  <CheckCircle2 className="h-4 w-4 text-[#48E5B4]" aria-hidden="true" />
                  Take Dose
                </PrimaryButton>
              </div>
            </EmeraldCard>
          );
        })}
      </div>
    </div>
  );
}

export function HomeSafetyScreen() {
  const [checks, setChecks] = useState([
    { id: "gas", label: "Gas valve & stove burners checked off", confirmed: false },
    { id: "doors", label: "Main entrance & balcony doors locked", confirmed: false },
    { id: "windows", label: "Windows closed (rain / night security)", confirmed: false },
    { id: "appliances", label: "Heaters, iron & kitchen appliances unplugged", confirmed: false },
    { id: "phone", label: "Phone & essential emergency devices charging", confirmed: false },
  ]);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <ShieldCheck className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Home Safety Checklist
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          WASSEL AI never claims a physical appliance is safe without your explicit confirmation or
          verified sensor data.
        </p>
      </header>

      <div className="space-y-2.5">
        {checks.map((item) => (
          <EmeraldSelectableRow
            key={item.id}
            selected={item.confirmed}
            onToggle={() =>
              setChecks((prev) =>
                prev.map((c) => (c.id === item.id ? { ...c, confirmed: !c.confirmed } : c))
              )
            }
            title={item.label}
            stateLabel={item.confirmed ? "User Confirmed" : "Unverified"}
          />
        ))}
      </div>
    </div>
  );
}

export function DocumentsScreen() {
  const { workspace, addDocument } = useWassel();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocumentRecord["category"]>("id");
  const [expiresAt, setExpiresAt] = useState("");

  if (!workspace) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addDocument({
      title: title.trim(),
      category,
      expiresAt: expiresAt || undefined,
      summary: "Stored locally in personal vault",
      version: 1,
      tags: [category],
    });
    setTitle("");
    setExpiresAt("");
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <FileText className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Documents & Administration
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Track IDs, passports, licenses, expirations, and renewal versions offline.
        </p>
      </header>

      <EmeraldCard>
        <form onSubmit={handleAdd} className="space-y-2.5">
          <input
            type="text"
            required
            placeholder="Document title (e.g., Passport, CNIE, Insurance)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentRecord["category"])}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            >
              <option value="id">ID Card</option>
              <option value="passport">Passport</option>
              <option value="license">License</option>
              <option value="insurance">Insurance</option>
              <option value="medical">Medical</option>
              <option value="contract">Contract</option>
            </select>
            <input
              type="date"
              aria-label="Expiration date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit">Save</PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      <div className="space-y-2">
        {workspace.documents.map((doc) => (
          <EmeraldCard key={doc.id} className="space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">{doc.title}</p>
              <span className="rounded-full bg-[#103C32] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#48E5B4]">
                v{doc.version} • {doc.category}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {doc.summary}
              {doc.expiresAt ? ` • Expires: ${doc.expiresAt}` : ""}
            </p>
          </EmeraldCard>
        ))}
      </div>
    </div>
  );
}

export function GarageScreen() {
  const { workspace, addVehicle } = useWassel();
  const [name, setName] = useState("");
  const [mileage, setMileage] = useState("50000");
  const [mechanic, setMechanic] = useState("");

  if (!workspace) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await addVehicle({
      name: name.trim(),
      type: "car",
      mileageKm: Number(mileage) || 0,
      mechanicName: mechanic.trim() || undefined,
      repairStatus: mechanic.trim() ? "at_mechanic" : "none",
      depositDate: mechanic.trim() ? todayDateKey() : undefined,
    });
    setName("");
    setMechanic("");
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Car className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Mobility & Garage
        </h1>
      </header>

      <EmeraldCard>
        <form onSubmit={handleAdd} className="space-y-2.5">
          <input
            type="text"
            required
            placeholder="Vehicle name (e.g., Family Sedan)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Mileage (km)"
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
              className="touch-target w-32 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Mechanic (if deposited)"
              value={mechanic}
              onChange={(e) => setMechanic(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit">Add</PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      {workspace.vehicles.map((v) => (
        <EmeraldCard key={v.id} className="space-y-1">
          <p className="text-sm font-bold">{v.name}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {v.mileageKm.toLocaleString()} km • Status: {v.repairStatus ?? "normal"}
            {v.mechanicName ? ` • ${v.mechanicName}` : ""}
          </p>
          {v.repairQuoteAmount && (
            <p className="text-xs text-[#FBBF24]">
              Quote: {v.repairQuoteAmount} {workspace.user.currency} (Advance:{" "}
              {v.repairAdvancePaid ?? 0})
            </p>
          )}
        </EmeraldCard>
      ))}
    </div>
  );
}

export function TravelScreen() {
  const { workspace, addTrip, toggleTripChecklistItem } = useWassel();
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState(todayDateKey());

  if (!workspace) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !destination.trim()) return;
    await addTrip({
      title: title.trim(),
      origin: workspace.user.city,
      destination: destination.trim(),
      startDate: date,
      endDate: date,
      budgetAmount: 0,
      currency: workspace.user.currency,
      transportMode: "flight",
      checklist: [
        { id: "c1", label: "Verify passport / ID validity", done: false },
        { id: "c2", label: "Check destination weather & packing", done: false },
      ],
    });
    setTitle("");
    setDestination("");
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Plane className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Travel & Tourism
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Authorized booking links only. WASSEL AI never fabricates flight prices or reservations.
        </p>
      </header>

      <EmeraldCard>
        <form onSubmit={handleAdd} className="space-y-2.5">
          <input
            type="text"
            required
            placeholder="Trip title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="text"
              required
              placeholder="Destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="touch-target rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit">Add</PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      {workspace.trips.map((trip) => (
        <EmeraldCard key={trip.id} className="space-y-2.5">
          <div>
            <p className="text-sm font-bold">{trip.title}</p>
            <p className="text-xs text-[var(--text-secondary)]">
              {trip.origin} → {trip.destination} • {trip.startDate}
            </p>
          </div>
          <div className="space-y-2">
            {trip.checklist.map((item) => (
              <EmeraldSelectableRow
                key={item.id}
                selected={item.done}
                onToggle={() => toggleTripChecklistItem(trip.id, item.id)}
                title={item.label}
                stateLabel={item.done ? "Ready" : "Pending"}
              />
            ))}
          </div>
        </EmeraldCard>
      ))}
    </div>
  );
}

export function WeatherScreen() {
  const { workspace } = useWassel();
  if (!workspace) return null;
  const preview = getWeatherPreview(workspace.user.city);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <CloudSun className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Weather & Safety
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Clearly separates forecasts, observed weather, and official alerts. Never predicts
          earthquakes or guarantees maritime safety.
        </p>
      </header>

      <EmeraldCard className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#48E5B4]">
          {preview.city}
        </p>
        <p className="text-3xl font-bold">{preview.temperatureC}°C</p>
        <p className="text-xs text-[var(--text-secondary)]">
          Humidity: {preview.humidityPercent}% • Wind: {preview.windKmh} km/h
        </p>
        <p className="text-xs">{preview.clothingAdvice}</p>
        <TrustBadge trust={preview.trust} />
      </EmeraldCard>

      <EmeraldCard className="flex items-start gap-2.5 border-[#FBBF24]/40">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
        <p className="text-xs text-[var(--text-secondary)]">
          Emergency & marine safety: Always verify official national meteorological and port
          authority bulletins before maritime or severe-weather travel.
        </p>
      </EmeraldCard>
    </div>
  );
}

export function ReadingScreen() {
  const { workspace, addReadingRecord, updateReadingProgress } = useWassel();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pages, setPages] = useState("250");

  if (!workspace) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addReadingRecord({
      title: title.trim(),
      author: author.trim() || "Unknown",
      totalPages: Number(pages) || 200,
      currentPage: 0,
      dailyGoalMinutes: 20,
    });
    setTitle("");
    setAuthor("");
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <BookOpen className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Reading & Education
        </h1>
      </header>

      <EmeraldCard>
        <form onSubmit={handleAdd} className="space-y-2.5">
          <input
            type="text"
            required
            placeholder="Book title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="touch-target w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <input
              type="number"
              min="1"
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              className="touch-target w-24 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
            />
            <PrimaryButton type="submit">Add</PrimaryButton>
          </div>
        </form>
      </EmeraldCard>

      {workspace.readingRecords.map((book) => {
        const pct = Math.round((book.currentPage / Math.max(1, book.totalPages)) * 100);
        return (
          <EmeraldCard key={book.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold">{book.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {book.author} • {book.currentPage}/{book.totalPages} pages ({pct}%)
                </p>
              </div>
              <PrimaryButton
                variant="secondary"
                className="px-3 py-1.5 text-xs"
                onClick={() => updateReadingProgress(book.id, book.currentPage + 10)}
              >
                +10 pages
              </PrimaryButton>
            </div>
          </EmeraldCard>
        );
      })}
    </div>
  );
}

export function SportScreen() {
  const { workspace, addWorkout, logHydration } = useWassel();
  const [title, setTitle] = useState("");

  if (!workspace) return null;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addWorkout({
      title: title.trim(),
      scheduleDay: "Daily",
      durationMinutes: 30,
      hydrationLitersGoal: 2.0,
      hydrationLitersToday: 0,
      completedToday: false,
    });
    setTitle("");
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Dumbbell className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          Sport & Nutrition
        </h1>
      </header>

      <EmeraldCard>
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            required
            placeholder="New workout plan..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="touch-target flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm"
          />
          <PrimaryButton type="submit">Add</PrimaryButton>
        </form>
      </EmeraldCard>

      {workspace.workouts.map((w) => (
        <EmeraldCard key={w.id} className="space-y-2">
          <p className="text-sm font-bold">{w.title}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {w.scheduleDay} • {w.durationMinutes} min
          </p>
          <div className="flex items-center justify-between pt-1">
            <span className="flex items-center gap-1.5 text-xs text-[#48E5B4]">
              <Droplets className="h-4 w-4" aria-hidden="true" />
              Hydration: {w.hydrationLitersToday}L / {w.hydrationLitersGoal}L
            </span>
            <PrimaryButton
              variant="secondary"
              className="px-3 py-1.5 text-xs"
              onClick={() => logHydration(w.id, 0.25)}
            >
              +250ml Water
            </PrimaryButton>
          </div>
        </EmeraldCard>
      ))}
    </div>
  );
}

export function NewsAndSportsScreen() {
  return (
    <div className="space-y-4">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Newspaper className="h-5 w-5 text-[#48E5B4]" aria-hidden="true" />
          News, Science & Live Sports
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Respects publisher licenses and spoiler protection. Connect RSS or licensed feeds to see
          live headlines.
        </p>
      </header>

      <EmeraldCard className="space-y-2">
        <p className="text-sm font-semibold">Provider Adapter Status: Credentials Required</p>
        <p className="text-xs text-[var(--text-secondary)]">
          No fabricated news articles or fake live sports scores are shown. Once licensed news/sports
          providers are configured, your preferred sources and spoiler-free notifications will appear
          here.
        </p>
      </EmeraldCard>
    </div>
  );
}
