import React, { useState, useEffect, useMemo } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import "./App.css";

const STORAGE_KEY = "sono-fly:entries";
const GOAL_HOURS = 8;

const QUALITY_OPTIONS = [
  { value: 1, label: "Péssima", glyph: "○" },
  { value: 2, label: "Ruim", glyph: "◔" },
  { value: 3, label: "Ok", glyph: "◑" },
  { value: 4, label: "Boa", glyph: "◕" },
  { value: 5, label: "Ótima", glyph: "●" },
];

function toMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function calcDuration(bedtime, wake) {
  let b = toMinutes(bedtime);
  let w = toMinutes(wake);
  if (w <= b) w += 24 * 60;
  return (w - b) / 60;
}

function calcScore(hours, quality) {
  const durationScore = Math.max(0, 100 - Math.abs(hours - GOAL_HOURS) * 14);
  const qualityScore = quality * 20;
  return Math.round(durationScore * 0.55 + qualityScore * 0.45);
}

function scoreColor(score) {
  if (score >= 80) return "var(--moon)";
  if (score >= 55) return "var(--lavender)";
  return "var(--rose)";
}

function formatDateLabel(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
}

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveEntries(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (e) {
    console.error("Falha ao salvar", e);
  }
}

export default function App() {
  const [entries, setEntries] = useState([]);
  const [bedtime, setBedtime] = useState("23:00");
  const [wake, setWake] = useState("07:00");
  const [quality, setQuality] = useState(4);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setEntries(loadEntries());
  }, []);

  const persist = (next) => {
    setEntries(next);
    saveEntries(next);
  };

  const handleSave = () => {
    setSaving(true);
    const hours = Math.round(calcDuration(bedtime, wake) * 10) / 10;
    const score = calcScore(hours, quality);
    const entry = {
      id: `${todayISO()}-${Date.now()}`,
      date: todayISO(),
      bedtime,
      wake,
      hours,
      quality,
      score,
      notes: notes.trim(),
    };
    const next = [entry, ...entries].sort((a, b) => (a.date < b.date ? 1 : -1));
    persist(next);
    setNotes("");
    setSaving(false);
    setToast("Noite registrada");
    setTimeout(() => setToast(""), 2200);
  };

  const handleDelete = (id) => {
    const next = entries.filter((e) => e.id !== id);
    persist(next);
  };

  const last7 = useMemo(() => entries.slice(0, 7).reverse(), [entries]);

  const chartData = last7.map((e) => ({
    label: formatDateLabel(e.date),
    horas: e.hours,
    qualidade: e.quality,
  }));

  const avgHours = last7.length
    ? Math.round((last7.reduce((s, e) => s + e.hours, 0) / last7.length) * 10) / 10
    : 0;
  const avgQuality = last7.length
    ? Math.round((last7.reduce((s, e) => s + e.quality, 0) / last7.length) * 10) / 10
    : 0;
  const sleepDebt = last7.length
    ? Math.round(last7.reduce((s, e) => s + Math.max(0, GOAL_HOURS - e.hours), 0) * 10) / 10
    : 0;
  const lastScore = entries.length ? entries[0].score : null;

  const tip = useMemo(() => {
    if (!last7.length) return "Registre sua primeira noite para começar a ver padrões.";
    if (sleepDebt >= 4)
      return "Sua dívida de sono está alta. Tente antecipar o horário de dormir em 30 min nos próximos dias.";
    if (avgQuality < 3)
      return "A qualidade média está baixa. Evite telas e cafeína nas 2h antes de dormir.";
    if (avgHours < 6.5)
      return "Você está dormindo pouco. O ideal é entre 7 e 9 horas por noite.";
    if (avgHours >= 7 && avgQuality >= 4)
      return "Ótimo ritmo! Mantenha o horário consistente, mesmo nos fins de semana.";
    return "Seu sono está equilibrado. Pequenos ajustes no horário podem melhorar ainda mais.";
  }, [last7, sleepDebt, avgQuality, avgHours]);

  return (
    <div className="sf-root">
      {toast && <div className="sf-toast">{toast}</div>}

      <div className="sf-scroll">
        <div className="sf-header">
          <div>
            <div className="sf-brand">Sono Fly</div>
            <div className="sf-date">
              {new Date().toLocaleDateString("pt-BR", {
                weekday: "long",
                day: "2-digit",
                month: "long",
              })}
            </div>
          </div>
          <div className="sf-moonicon" />
        </div>

        <div className="sf-hero">
          <div className="sf-hero-top">
            <div>
              <div className="sf-hero-label">Última noite</div>
              <div
                className="sf-score"
                style={{ color: lastScore != null ? scoreColor(lastScore) : "var(--text-muted)" }}
              >
                {lastScore != null ? lastScore : "—"}
              </div>
              <div className="sf-score-sub">
                {entries.length
                  ? `${entries[0].hours}h de sono · qualidade ${entries[0].quality}/5`
                  : "sem registros ainda"}
              </div>
            </div>
          </div>
          <svg className="sf-wave" viewBox="0 0 300 46" preserveAspectRatio="none">
            <defs>
              <linearGradient id="waveGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#8e97f2" />
                <stop offset="50%" stopColor="#f4c95d" />
                <stop offset="100%" stopColor="#8e97f2" />
              </linearGradient>
            </defs>
            <path d="M0 23 C 20 5, 40 5, 60 23 S 100 41, 120 23 S 160 5, 180 23 S 220 41, 240 23 S 280 5, 300 23" />
          </svg>
        </div>

        <div className="sf-card">
          <div className="sf-card-title">Registrar noite</div>
          <div className="sf-row">
            <div className="sf-field">
              <label>Dormi às</label>
              <input type="time" value={bedtime} onChange={(e) => setBedtime(e.target.value)} />
            </div>
            <div className="sf-field">
              <label>Acordei às</label>
              <input type="time" value={wake} onChange={(e) => setWake(e.target.value)} />
            </div>
          </div>

          <div className="sf-field" style={{ marginBottom: 12 }}>
            <label>Qualidade do sono</label>
          </div>
          <div className="sf-quality-row">
            {QUALITY_OPTIONS.map((q) => (
              <div
                key={q.value}
                className={`sf-quality-btn ${quality === q.value ? "active" : ""}`}
                onClick={() => setQuality(q.value)}
              >
                <span className="glyph">{q.glyph}</span>
                <span className="txt">{q.label}</span>
              </div>
            ))}
          </div>

          <div className="sf-field" style={{ marginBottom: 14 }}>
            <label>Notas (opcional)</label>
            <textarea
              placeholder="Acordei durante a noite, sonhos, cafeína tarde..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button className="sf-save-btn" onClick={handleSave} disabled={saving}>
            {saving ? "Salvando..." : "Salvar noite"}
          </button>
        </div>

        <div className="sf-stats-grid">
          <div className="sf-stat">
            <div className="val">{avgHours || "—"}h</div>
            <div className="lbl">Média 7d</div>
          </div>
          <div className="sf-stat">
            <div className="val">{avgQuality || "—"}</div>
            <div className="lbl">Qualidade</div>
          </div>
          <div className="sf-stat">
            <div className="val" style={{ color: sleepDebt > 3 ? "var(--rose)" : "var(--text)" }}>
              {sleepDebt}h
            </div>
            <div className="lbl">Dívida sono</div>
          </div>
        </div>

        {chartData.length > 0 && (
          <div className="sf-card">
            <div className="sf-card-title">Últimos 7 dias</div>
            <ResponsiveContainer width="100%" height={180}>
              <ComposedChart data={chartData} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(142,151,242,0.1)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#8892b0", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fill: "#8892b0", fontSize: 10 }} axisLine={false} tickLine={false} width={26} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 5]} hide />
                <Tooltip
                  contentStyle={{ background: "#1c2748", border: "1px solid rgba(142,151,242,0.25)", borderRadius: 10, fontSize: 12 }}
                  labelStyle={{ color: "#edeff7" }}
                />
                <Bar yAxisId="left" dataKey="horas" fill="#8e97f2" radius={[6, 6, 0, 0]} barSize={18} name="Horas" />
                <Line yAxisId="right" type="monotone" dataKey="qualidade" stroke="#f4c95d" strokeWidth={2} dot={{ r: 3, fill: "#f4c95d" }} name="Qualidade" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="sf-tip">
          <b>Dica</b>
          {tip}
        </div>

        <div className="sf-card">
          <div className="sf-card-title">Histórico</div>
          {entries.length === 0 && <div className="sf-empty">Nenhuma noite registrada ainda.</div>}
          {entries.slice(0, 14).map((e) => (
            <div className="sf-history-item" key={e.id}>
              <div className="sf-history-left">
                <div className="sf-history-date">
                  {new Date(e.date + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} · {e.bedtime}–{e.wake}
                </div>
                {e.notes && <div className="sf-history-notes">{e.notes}</div>}
              </div>
              <div className="sf-history-right">
                <span className="sf-history-score" style={{ color: scoreColor(e.score) }}>{e.score}</span>
                <button className="sf-del" onClick={() => handleDelete(e.id)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
