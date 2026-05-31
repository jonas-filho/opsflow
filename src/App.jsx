import { useState, useEffect, useRef, useMemo } from "react";

// ─── DADOS MOCKADOS ───────────────────────────────────────────────────────────
const USERS = [
  { id: 1, name: "Rafael Souza", role: "admin", avatar: "RS", sector: "TI", color: "#6366f1" },
  { id: 2, name: "Amanda Lima", role: "supervisor", avatar: "AL", sector: "Vendas", color: "#ec4899" },
  { id: 3, name: "Carlos Melo", role: "employee", avatar: "CM", sector: "Vendas", color: "#f59e0b" },
  { id: 4, name: "Priya Nair", role: "employee", avatar: "PN", sector: "Suporte", color: "#10b981" },
  { id: 5, name: "Bruno Alves", role: "supervisor", avatar: "BA", sector: "Operações", color: "#3b82f6" },
  { id: 6, name: "Luana Costa", role: "employee", avatar: "LC", sector: "Financeiro", color: "#8b5cf6" },
];

const TEAMS = [
  { id: 1, name: "Vendas", color: "#ec4899", leader: 2 },
  { id: 2, name: "Suporte", color: "#10b981", leader: 4 },
  { id: 3, name: "Operações", color: "#3b82f6", leader: 5 },
  { id: 4, name: "Financeiro", color: "#8b5cf6", leader: 6 },
];

const INITIAL_TASKS = [
  { id: 1, title: "Fechar proposta cliente Acme", desc: "Preparar proposta comercial completa para reunião.", priority: "alta", status: "fazendo", team: 1, assignee: 3, deadline: "2026-05-28", progress: 65, comments: ["Amanda: Precisamos revisar os preços antes de enviar."], difficulty: "Falta aprovação do gerente financeiro." },
  { id: 2, title: "Relatório mensal de vendas", desc: "Compilar dados e gerar relatório do mês.", priority: "media", status: "pendente", team: 1, assignee: 2, deadline: "2026-05-31", progress: 20, comments: [], difficulty: "" },
  { id: 3, title: "Resolver ticket #4821 — cliente insatisfeito", desc: "Cliente reportou falha no sistema de pagamento.", priority: "urgente", status: "fazendo", team: 2, assignee: 4, deadline: "2026-05-26", progress: 80, comments: ["Priya: Problema identificado no gateway."], difficulty: "Aguardando resposta da equipe técnica." },
  { id: 4, title: "Treinamento de onboarding novos colaboradores", desc: "Preparar materiais e conduzir treinamento.", priority: "baixa", status: "concluido", team: 3, assignee: 5, deadline: "2026-05-24", progress: 100, comments: ["Bruno: Concluído com sucesso, 8 colaboradores treinados."], difficulty: "" },
  { id: 5, title: "Auditoria de contratos Q2", desc: "Revisar todos os contratos do segundo trimestre.", priority: "alta", status: "atrasado", team: 4, assignee: 6, deadline: "2026-05-20", progress: 45, comments: [], difficulty: "Volume de contratos maior que o esperado." },
  { id: 6, title: "Campanha e-mail marketing maio", desc: "Criar e disparar campanha para base de clientes.", priority: "media", status: "revisao", team: 1, assignee: 3, deadline: "2026-05-27", progress: 90, comments: ["Amanda: Aguardando aprovação final do texto."], difficulty: "" },
  { id: 7, title: "Atualizar base de dados CRM", desc: "Limpar e atualizar registros desatualizados.", priority: "baixa", status: "pendente", team: 3, assignee: 5, deadline: "2026-06-05", progress: 0, comments: [], difficulty: "" },
  { id: 8, title: "Conciliação bancária semanal", desc: "Verificar lançamentos e conciliar contas.", priority: "alta", status: "fazendo", team: 4, assignee: 6, deadline: "2026-05-27", progress: 55, comments: [], difficulty: "" },
];

// Dados históricos para gráficos
const WEEKLY_DATA = [
  { day: "Seg", concluidas: 3, iniciadas: 5, atrasadas: 1 },
  { day: "Ter", concluidas: 5, iniciadas: 4, atrasadas: 2 },
  { day: "Qua", concluidas: 2, iniciadas: 6, atrasadas: 1 },
  { day: "Qui", concluidas: 7, iniciadas: 3, atrasadas: 0 },
  { day: "Sex", concluidas: 4, iniciadas: 5, atrasadas: 2 },
  { day: "Sáb", concluidas: 1, iniciadas: 2, atrasadas: 0 },
  { day: "Dom", concluidas: 0, iniciadas: 1, atrasadas: 1 },
];

const MONTHLY_DATA = [
  { month: "Jan", prod: 72 }, { month: "Fev", prod: 68 }, { month: "Mar", prod: 81 },
  { month: "Abr", prod: 75 }, { month: "Mai", prod: 88 }, { month: "Jun", prod: 0 },
];

const STATUS_CONFIG = {
  pendente: { label: "Pendente", color: "#94a3b8", bg: "#1e293b" },
  fazendo: { label: "Em Andamento", color: "#3b82f6", bg: "#1e3a5f" },
  revisao: { label: "Em Revisão", color: "#f59e0b", bg: "#2d1f00" },
  concluido: { label: "Concluído", color: "#10b981", bg: "#052e16" },
  atrasado: { label: "Atrasado", color: "#ef4444", bg: "#2d0f0f" },
};

const PRIORITY_CONFIG = {
  urgente: { label: "Urgente", color: "#ef4444" },
  alta: { label: "Alta", color: "#f97316" },
  media: { label: "Média", color: "#f59e0b" },
  baixa: { label: "Baixa", color: "#10b981" },
};

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
    tasks: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
    kanban: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="12" rx="1"/><rect x="17" y="3" width="5" height="15" rx="1"/></svg>,
    team: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
    calendar: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
    alert: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    close: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
    clock: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    trending: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
    filter: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
    msg: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>,
    sun: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
    moon: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    report: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    brain: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    zap: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
    target: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
    award: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>,
  };
  return icons[name] || null;
};

// ─── UTILS ────────────────────────────────────────────────────────────────────
const getUserById = (id) => USERS.find(u => u.id === id);
const getTeamById = (id) => TEAMS.find(t => t.id === id);
const isOverdue = (task) => task.status !== "concluido" && new Date(task.deadline) < new Date();
const daysUntil = (date) => Math.ceil((new Date(date) - new Date()) / 86400000);

// ─── COMPONENTS ───────────────────────────────────────────────────────────────
const Avatar = ({ user, size = 32 }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%",
    background: `linear-gradient(135deg, ${user?.color || "#6366f1"}, ${user?.color || "#6366f1"}88)`,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: size * 0.35, fontWeight: 700, color: "#fff",
    fontFamily: "'DM Mono', monospace", flexShrink: 0,
    border: "2px solid rgba(255,255,255,0.1)"
  }}>
    {user?.avatar || "?"}
  </div>
);

const Badge = ({ label, color, bg }) => (
  <span style={{
    padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600,
    color, background: bg || color + "22", letterSpacing: 0.3
  }}>{label}</span>
);

const ProgressBar = ({ value, color = "#6366f1" }) => (
  <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 99, height: 5, overflow: "hidden" }}>
    <div style={{
      width: `${value}%`, height: "100%", borderRadius: 99,
      background: `linear-gradient(90deg, ${color}, ${color}bb)`,
      transition: "width 0.5s ease"
    }} />
  </div>
);

const StatCard = ({ label, value, sub, color, icon }) => (
  <div style={{
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 16, padding: "20px 24px", display: "flex", flexDirection: "column", gap: 8,
    transition: "border-color 0.2s", cursor: "default"
  }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase" }}>{label}</span>
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: color + "22", display: "flex", alignItems: "center", justifyContent: "center"
      }}>
        <Icon name={icon} size={18} color={color} />
      </div>
    </div>
    <div style={{ fontSize: 32, fontWeight: 800, color: "#f1f5f9", fontFamily: "'DM Mono', monospace" }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: "#64748b" }}>{sub}</div>}
  </div>
);

// ─── TASK CARD ────────────────────────────────────────────────────────────────
const TaskCard = ({ task, onClick, draggable, onDragStart, users: localUsers, teams: localTeams }) => {
  const assignee = (localUsers || USERS).find(u => u.id === task.assignee);
  const team = (localTeams || TEAMS).find(t => t.id === task.team);
  const overdue = isOverdue(task);
  const days = daysUntil(task.deadline);
  const p = PRIORITY_CONFIG[task.priority];

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={() => onClick(task)}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${overdue ? "#ef444430" : "rgba(255,255,255,0.08)"}`,
        borderLeft: `3px solid ${p.color}`,
        borderRadius: 12, padding: "14px 16px", cursor: "pointer",
        transition: "all 0.15s", display: "flex", flexDirection: "column", gap: 10,
        marginBottom: 8
      }}
      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.07)"}
      onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9", lineHeight: 1.4, flex: 1 }}>{task.title}</span>
        <Badge label={p.label} color={p.color} />
      </div>
      {task.difficulty && (
        <div style={{ display: "flex", gap: 6, alignItems: "flex-start", background: "#ef444411", borderRadius: 6, padding: "6px 8px" }}>
          <Icon name="alert" size={12} color="#ef4444" />
          <span style={{ fontSize: 11, color: "#ef4444", lineHeight: 1.4 }}>{task.difficulty}</span>
        </div>
      )}
      <ProgressBar value={task.progress} color={STATUS_CONFIG[task.status]?.color} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Avatar user={assignee} size={22} />
          <span style={{ fontSize: 11, color: "#64748b" }}>{assignee?.name}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Icon name="clock" size={11} color={overdue ? "#ef4444" : days <= 2 ? "#f59e0b" : "#64748b"} />
          <span style={{ fontSize: 11, color: overdue ? "#ef4444" : days <= 2 ? "#f59e0b" : "#64748b" }}>
            {overdue ? `${Math.abs(days)}d atraso` : days === 0 ? "Hoje" : `${days}d`}
          </span>
        </div>
      </div>
    </div>
  );
};

// ─── TASK MODAL ───────────────────────────────────────────────────────────────
const TaskModal = ({ task, onClose, onUpdate, users: localUsers, teams: localTeams }) => {
  const [comment, setComment] = useState("");
  const [progress, setProgress] = useState(task.progress);
  const [status, setStatus] = useState(task.status);
  const allUsers = localUsers || USERS;
  const allTeams = localTeams || TEAMS;
  const assignee = allUsers.find(u => u.id === task.assignee);
  const team = allTeams.find(t => t.id === task.team);

  const addComment = () => {
    if (!comment.trim()) return;
    onUpdate({ ...task, comments: [...task.comments, `${allUsers[0]?.name}: ${comment}`], progress, status });
    setComment("");
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20
    }} onClick={onClose}>
      <div style={{
        background: "#0f172a", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 20,
        padding: 28, width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto",
        display: "flex", flexDirection: "column", gap: 20
      }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
              <Badge label={PRIORITY_CONFIG[task.priority].label} color={PRIORITY_CONFIG[task.priority].color} />
              <Badge label={STATUS_CONFIG[status].label} color={STATUS_CONFIG[status].color} />
              <Badge label={team?.name} color={team?.color} />
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9", margin: 0 }}>{task.title}</h2>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "#64748b" }}>
            <Icon name="close" size={20} />
          </button>
        </div>
        <p style={{ color: "#94a3b8", fontSize: 13, margin: 0 }}>{task.desc}</p>

        {/* Assignee & Deadline */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>Responsável</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Avatar user={assignee} size={28} />
              <span style={{ fontSize: 13, color: "#f1f5f9", fontWeight: 500 }}>{assignee?.name}</span>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>Prazo</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Icon name="calendar" size={14} color={isOverdue(task) ? "#ef4444" : "#94a3b8"} />
              <span style={{ fontSize: 13, color: isOverdue(task) ? "#ef4444" : "#f1f5f9", fontWeight: 500 }}>
                {new Date(task.deadline).toLocaleDateString("pt-BR")}
              </span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 }}>Progresso</span>
            <span style={{ fontSize: 12, color: "#f1f5f9", fontWeight: 700, fontFamily: "'DM Mono', monospace" }}>{progress}%</span>
          </div>
          <input type="range" min="0" max="100" value={progress}
            onChange={e => setProgress(+e.target.value)}
            style={{ width: "100%", accentColor: "#6366f1" }} />
        </div>

        {/* Status */}
        <div>
          <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Status</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <button key={key} onClick={() => setStatus(key)} style={{
                padding: "6px 12px", borderRadius: 8, border: `1px solid ${status === key ? cfg.color : "transparent"}`,
                background: status === key ? cfg.color + "22" : "rgba(255,255,255,0.04)",
                color: status === key ? cfg.color : "#64748b", fontSize: 12, fontWeight: 600, cursor: "pointer"
              }}>{cfg.label}</button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        {task.difficulty && (
          <div style={{ background: "#ef444411", border: "1px solid #ef444430", borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 11, color: "#ef4444", marginBottom: 4, fontWeight: 700 }}>⚠ Dificuldade Registrada</div>
            <p style={{ fontSize: 13, color: "#fca5a5", margin: 0 }}>{task.difficulty}</p>
          </div>
        )}

        {/* Comments */}
        <div>
          <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>Comentários ({task.comments.length})</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 }}>
            {task.comments.map((c, i) => (
              <div key={i} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "8px 12px", fontSize: 13, color: "#94a3b8" }}>{c}</div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input value={comment} onChange={e => setComment(e.target.value)}
              placeholder="Adicionar comentário..."
              onKeyDown={e => e.key === "Enter" && addComment()}
              style={{
                flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 13, outline: "none"
              }} />
            <button onClick={addComment} style={{
              background: "#6366f1", border: "none", borderRadius: 8, padding: "8px 14px",
              color: "#fff", cursor: "pointer", fontWeight: 600, fontSize: 13
            }}>Enviar</button>
          </div>
        </div>

        <button onClick={() => { onUpdate({ ...task, progress, status }); onClose(); }}
          style={{
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", borderRadius: 10,
            padding: "12px", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 14
          }}>
          Salvar Alterações
        </button>
      </div>
    </div>
  );
};

// ─── NEW TASK MODAL ───────────────────────────────────────────────────────────
const NewTaskModal = ({ onClose, onSave, teams, users }) => {
  const [form, setForm] = useState({ title: "", desc: "", priority: "media", status: "pendente", team: teams[0]?.id || 1, assignee: users[0]?.id || 1, deadline: "", progress: 0, comments: [], difficulty: "" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }} onClick={onClose}>
      <div style={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 20, padding: 28, width: "100%", maxWidth: 480, display: "flex", flexDirection: "column", gap: 16 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <h3 style={{ margin: 0, color: "#f1f5f9", fontSize: 18, fontWeight: 700 }}>Nova Tarefa</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}><Icon name="close" size={20} /></button>
        </div>
        {[
          { label: "Título", key: "title", type: "text", placeholder: "Título da tarefa..." },
          { label: "Descrição", key: "desc", type: "text", placeholder: "Descrição..." },
          { label: "Prazo", key: "deadline", type: "date" },
        ].map(f => (
          <div key={f.key}>
            <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{f.label}</label>
            <input type={f.type} value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder}
              style={{ width: "100%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "10px 12px", color: "#f1f5f9", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
          </div>
        ))}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Prioridade</label>
            <select value={form.priority} onChange={e => set("priority", e.target.value)}
              style={{ width: "100%", background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "10px 12px", color: "#f1f5f9", fontSize: 13, outline: "none" }}>
              {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Equipe</label>
            <select value={form.team} onChange={e => set("team", +e.target.value)}
              style={{ width: "100%", background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "10px 12px", color: "#f1f5f9", fontSize: 13, outline: "none" }}>
              {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, color: "#64748b", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Responsável</label>
          <select value={form.assignee} onChange={e => set("assignee", +e.target.value)}
            style={{ width: "100%", background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "10px 12px", color: "#f1f5f9", fontSize: 13, outline: "none" }}>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
        <button onClick={() => { onSave({ ...form, id: Date.now() }); onClose(); }}
          style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", borderRadius: 10, padding: "12px", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 14 }}>
          Criar Tarefa
        </button>
      </div>
    </div>
  );
};

// ─── VIEWS ────────────────────────────────────────────────────────────────────
const Dashboard = ({ tasks, onTaskClick, teams, users }) => {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === "concluido").length;
  const overdue = tasks.filter(t => isOverdue(t) && t.status !== "concluido").length;
  const inProgress = tasks.filter(t => t.status === "fazendo").length;
  const bottlenecks = tasks.filter(t => t.difficulty && t.status !== "concluido");

  const teamStats = teams.map(team => {
    const tt = tasks.filter(t => t.team === team.id);
    const completed = tt.filter(t => t.status === "concluido").length;
    const avgProgress = tt.length ? Math.round(tt.reduce((a, t) => a + t.progress, 0) / tt.length) : 0;
    return { ...team, total: tt.length, completed, avgProgress };
  });

  const userStats = users.map(u => {
    const ut = tasks.filter(t => t.assignee === u.id);
    const done = ut.filter(t => t.status === "concluido").length;
    const score = ut.length ? Math.round((done / ut.length) * 100) : 0;
    return { ...u, total: ut.length, done, score };
  }).sort((a, b) => b.score - a.score);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
        <StatCard label="Total de Tarefas" value={total} icon="tasks" color="#6366f1" sub={`${inProgress} em andamento`} />
        <StatCard label="Concluídas" value={done} icon="check" color="#10b981" sub={`${Math.round((done/total)*100)}% do total`} />
        <StatCard label="Atrasadas" value={overdue} icon="alert" color="#ef4444" sub="Requerem atenção" />
        <StatCard label="Gargalos" value={bottlenecks.length} icon="trending" color="#f59e0b" sub="Com dificuldades" />
      </div>

      {/* Alerts */}
      {bottlenecks.length > 0 && (
        <div>
          <h3 style={{ margin: "0 0 12px", color: "#f1f5f9", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="alert" color="#f59e0b" size={16} /> Gargalos Detectados
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {bottlenecks.map(t => (
              <div key={t.id} onClick={() => onTaskClick(t)} style={{
                background: "#f59e0b11", border: "1px solid #f59e0b30", borderRadius: 10,
                padding: "12px 16px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center"
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{t.title}</div>
                  <div style={{ fontSize: 12, color: "#f59e0b", marginTop: 2 }}>{t.difficulty}</div>
                </div>
                <Badge label={STATUS_CONFIG[t.status]?.label} color={STATUS_CONFIG[t.status]?.color} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Teams */}
        <div>
          <h3 style={{ margin: "0 0 12px", color: "#f1f5f9", fontSize: 14, fontWeight: 700 }}>Desempenho por Equipe</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {teamStats.map(t => (
              <div key={t.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.color }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{t.name}</span>
                  </div>
                  <span style={{ fontSize: 12, color: "#64748b", fontFamily: "'DM Mono', monospace" }}>{t.completed}/{t.total}</span>
                </div>
                <ProgressBar value={t.avgProgress} color={t.color} />
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{t.avgProgress}% progresso médio</div>
              </div>
            ))}
          </div>
        </div>

        {/* User Ranking */}
        <div>
          <h3 style={{ margin: "0 0 12px", color: "#f1f5f9", fontSize: 14, fontWeight: 700 }}>Ranking de Desempenho</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {userStats.map((u, i) => (
              <div key={u.id} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: i < 3 ? ["#f59e0b","#94a3b8","#cd7c3c"][i] : "#475569", fontFamily: "'DM Mono', monospace", width: 20 }}>#{i+1}</span>
                <Avatar user={u} size={30} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: "#64748b" }}>{u.done}/{u.total} concluídas</div>
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: u.score >= 70 ? "#10b981" : u.score >= 40 ? "#f59e0b" : "#ef4444", fontFamily: "'DM Mono', monospace" }}>{u.score}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent tasks */}
      <div>
        <h3 style={{ margin: "0 0 12px", color: "#f1f5f9", fontSize: 14, fontWeight: 700 }}>Tarefas Recentes</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {tasks.slice(0, 4).map(t => <TaskCard key={t.id} task={t} onClick={onTaskClick} users={users} teams={teams} />)}
        </div>
      </div>
    </div>
  );
};

const TaskList = ({ tasks, onTaskClick, onNewTask, users, teams }) => {
  const [filter, setFilter] = useState("todos");
  const [search, setSearch] = useState("");

  const filtered = tasks.filter(t => {
    const matchStatus = filter === "todos" || t.status === filter;
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 12px", flex: 1, minWidth: 200 }}>
          <Icon name="search" size={14} color="#64748b" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar tarefas..."
            style={{ background: "none", border: "none", outline: "none", color: "#f1f5f9", fontSize: 13, flex: 1 }} />
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["todos", ...Object.keys(STATUS_CONFIG)].map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding: "8px 14px", borderRadius: 8, border: "1px solid",
              borderColor: filter === s ? (STATUS_CONFIG[s]?.color || "#6366f1") : "rgba(255,255,255,0.08)",
              background: filter === s ? (STATUS_CONFIG[s]?.color || "#6366f1") + "22" : "transparent",
              color: filter === s ? (STATUS_CONFIG[s]?.color || "#6366f1") : "#64748b",
              fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
            }}>{s === "todos" ? "Todos" : STATUS_CONFIG[s]?.label}</button>
          ))}
        </div>
        <button onClick={onNewTask} style={{
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", borderRadius: 10,
          padding: "8px 16px", color: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 13,
          display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit"
        }}>
          <Icon name="plus" size={14} /> Nova Tarefa
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
        {filtered.map(t => <TaskCard key={t.id} task={t} onClick={onTaskClick} users={users} teams={teams} />)}
        {filtered.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", color: "#64748b", padding: "60px 20px", fontSize: 14 }}>
            Nenhuma tarefa encontrada.
          </div>
        )}
      </div>
    </div>
  );
};

const KanbanView = ({ tasks, onTaskClick, onStatusChange, users, teams }) => {
  const [dragId, setDragId] = useState(null);

  const columns = Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
    key, ...cfg, tasks: tasks.filter(t => t.status === key)
  }));

  const handleDrop = (e, status) => {
    e.preventDefault();
    if (dragId) {
      const task = tasks.find(t => t.id === dragId);
      if (task) onStatusChange({ ...task, status });
    }
    setDragId(null);
  };

  return (
    <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 8 }}>
      {columns.map(col => (
        <div key={col.key} style={{ flex: "0 0 260px", display: "flex", flexDirection: "column" }}
          onDragOver={e => e.preventDefault()}
          onDrop={e => handleDrop(e, col.key)}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: col.color }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9" }}>{col.label}</span>
            </div>
            <span style={{ fontSize: 11, color: "#64748b", background: "rgba(255,255,255,0.06)", borderRadius: 6, padding: "2px 8px", fontFamily: "'DM Mono', monospace" }}>
              {col.tasks.length}
            </span>
          </div>
          <div style={{
            background: "rgba(255,255,255,0.02)", borderRadius: 12, padding: 10, minHeight: 200,
            border: "1px dashed rgba(255,255,255,0.08)", flex: 1
          }}>
            {col.tasks.map(t => (
              <TaskCard key={t.id} task={t} onClick={onTaskClick} draggable
                onDragStart={() => setDragId(t.id)} users={users} teams={teams} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── TEAM CRUD MODALS ─────────────────────────────────────────────────────────
const AVATAR_COLORS = ["#6366f1","#ec4899","#f59e0b","#10b981","#3b82f6","#8b5cf6","#ef4444","#f97316","#14b8a6","#a855f7"];

const TeamModal = ({ team, onClose, onSave, onDelete }) => {
  const isEdit = !!team?.id;
  const [form, setForm] = useState(team || { name: "", color: "#6366f1" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:20 }} onClick={onClose}>
      <div style={{ background:"#0f172a", border:"1px solid rgba(255,255,255,0.12)", borderRadius:20, padding:24, width:"100%", maxWidth:400, display:"flex", flexDirection:"column", gap:18 }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h3 style={{ margin:0, color:"#f1f5f9", fontSize:17, fontWeight:800 }}>{isEdit ? "Editar Equipe" : "Nova Equipe"}</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", color:"#64748b" }}><Icon name="close" size={18}/></button>
        </div>
        <div>
          <label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:6, textTransform:"uppercase", letterSpacing:0.5 }}>Nome da Equipe</label>
          <input value={form.name} onChange={e=>set("name",e.target.value)} placeholder="Ex: Marketing"
            style={{ width:"100%", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:8, padding:"10px 12px", color:"#f1f5f9", fontSize:13, outline:"none", boxSizing:"border-box" }}/>
        </div>
        <div>
          <label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:8, textTransform:"uppercase", letterSpacing:0.5 }}>Cor da Equipe</label>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {AVATAR_COLORS.map(c => (
              <div key={c} onClick={()=>set("color",c)} style={{
                width:28, height:28, borderRadius:"50%", background:c, cursor:"pointer",
                border: form.color===c ? "3px solid #fff" : "3px solid transparent",
                boxSizing:"border-box", transition:"border 0.15s"
              }}/>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", gap:8, marginTop:4 }}>
          {isEdit && (
            <button onClick={()=>{onDelete(team.id);onClose();}} style={{
              flex:1, background:"#ef444422", border:"1px solid #ef444440", borderRadius:10,
              padding:"11px", color:"#ef4444", cursor:"pointer", fontWeight:700, fontSize:13, fontFamily:"inherit"
            }}>Excluir</button>
          )}
          <button onClick={()=>{ if(form.name.trim()){ onSave({...form, id: team?.id || Date.now()}); onClose(); }}}
            style={{ flex:2, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", borderRadius:10, padding:"11px", color:"#fff", cursor:"pointer", fontWeight:700, fontSize:13, fontFamily:"inherit" }}>
            {isEdit ? "Salvar" : "Criar Equipe"}
          </button>
        </div>
      </div>
    </div>
  );
};

const MemberModal = ({ member, teams, onClose, onSave, onDelete }) => {
  const isEdit = !!member?.id;
  const initials = (name) => name.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase();
  const [form, setForm] = useState(member || { name:"", role:"employee", sector: teams[0]?.name || "", color: AVATAR_COLORS[0], avatar:"" });
  const set = (k,v) => setForm(f=>({ ...f, [k]:v, ...(k==="name" ? {avatar: initials(v||" ")} : {}) }));

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:20 }} onClick={onClose}>
      <div style={{ background:"#0f172a", border:"1px solid rgba(255,255,255,0.12)", borderRadius:20, padding:24, width:"100%", maxWidth:420, display:"flex", flexDirection:"column", gap:16 }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h3 style={{ margin:0, color:"#f1f5f9", fontSize:17, fontWeight:800 }}>{isEdit ? "Editar Membro" : "Novo Membro"}</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", color:"#64748b" }}><Icon name="close" size={18}/></button>
        </div>
        {/* Preview */}
        <div style={{ display:"flex", alignItems:"center", gap:12, background:"rgba(255,255,255,0.04)", borderRadius:12, padding:"12px 14px" }}>
          <Avatar user={{ avatar: form.avatar || "?", color: form.color }} size={40}/>
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:"#f1f5f9" }}>{form.name || "Nome do membro"}</div>
            <div style={{ fontSize:11, color:"#64748b", textTransform:"capitalize" }}>{form.role} · {form.sector}</div>
          </div>
        </div>
        {[
          { label:"Nome completo", key:"name", placeholder:"Ex: João Silva" },
        ].map(f=>(
          <div key={f.key}>
            <label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:5, textTransform:"uppercase", letterSpacing:0.5 }}>{f.label}</label>
            <input value={form[f.key]} onChange={e=>set(f.key,e.target.value)} placeholder={f.placeholder}
              style={{ width:"100%", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:8, padding:"10px 12px", color:"#f1f5f9", fontSize:13, outline:"none", boxSizing:"border-box" }}/>
          </div>
        ))}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div>
            <label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:5, textTransform:"uppercase", letterSpacing:0.5 }}>Função</label>
            <select value={form.role} onChange={e=>set("role",e.target.value)}
              style={{ width:"100%", background:"#1e293b", border:"1px solid rgba(255,255,255,0.1)", borderRadius:8, padding:"10px 12px", color:"#f1f5f9", fontSize:13, outline:"none", boxSizing:"border-box" }}>
              <option value="admin">Administrador</option>
              <option value="supervisor">Supervisor</option>
              <option value="employee">Funcionário</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:5, textTransform:"uppercase", letterSpacing:0.5 }}>Equipe</label>
            <select value={form.sector} onChange={e=>set("sector",e.target.value)}
              style={{ width:"100%", background:"#1e293b", border:"1px solid rgba(255,255,255,0.1)", borderRadius:8, padding:"10px 12px", color:"#f1f5f9", fontSize:13, outline:"none", boxSizing:"border-box" }}>
              {teams.map(t=><option key={t.id} value={t.name}>{t.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label style={{ fontSize:11, color:"#64748b", display:"block", marginBottom:7, textTransform:"uppercase", letterSpacing:0.5 }}>Cor do Avatar</label>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {AVATAR_COLORS.map(c=>(
              <div key={c} onClick={()=>set("color",c)} style={{
                width:26, height:26, borderRadius:"50%", background:c, cursor:"pointer",
                border: form.color===c ? "3px solid #fff" : "3px solid transparent", boxSizing:"border-box"
              }}/>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {isEdit && (
            <button onClick={()=>{onDelete(member.id);onClose();}} style={{
              flex:1, background:"#ef444422", border:"1px solid #ef444440", borderRadius:10,
              padding:"11px", color:"#ef4444", cursor:"pointer", fontWeight:700, fontSize:13, fontFamily:"inherit"
            }}>Excluir</button>
          )}
          <button onClick={()=>{ if(form.name.trim()){ onSave({...form, id:member?.id||Date.now(), avatar: initials(form.name)}); onClose(); }}}
            style={{ flex:2, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", borderRadius:10, padding:"11px", color:"#fff", cursor:"pointer", fontWeight:700, fontSize:13, fontFamily:"inherit" }}>
            {isEdit ? "Salvar" : "Adicionar Membro"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── TEAM VIEW ────────────────────────────────────────────────────────────────
const TeamView = ({ tasks, teams, setTeams, users, setUsers }) => {
  const [teamModal, setTeamModal] = useState(null);   // null | {} | teamObj
  const [memberModal, setMemberModal] = useState(null);
  const [expandedTeam, setExpandedTeam] = useState(null);

  const saveTeam = (t) => {
    setTeams(prev => prev.find(x=>x.id===t.id) ? prev.map(x=>x.id===t.id?t:x) : [...prev, t]);
  };
  const deleteTeam = (id) => {
    setTeams(prev => prev.filter(t=>t.id!==id));
    setUsers(prev => prev.map(u => u.sector===teams.find(t=>t.id===id)?.name ? {...u,sector:""} : u));
  };
  const saveMember = (m) => {
    setUsers(prev => prev.find(x=>x.id===m.id) ? prev.map(x=>x.id===m.id?m:x) : [...prev, m]);
  };
  const deleteMember = (id) => setUsers(prev => prev.filter(u=>u.id!==id));

  const ROLE_LABEL = { admin:"Admin", supervisor:"Supervisor", employee:"Funcionário" };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <div style={{ fontSize:13, color:"#64748b" }}>{teams.length} equipes · {users.length} membros</div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={()=>setMemberModal({})} style={{
            display:"flex", alignItems:"center", gap:6, padding:"8px 14px", borderRadius:10,
            border:"1px solid rgba(255,255,255,0.1)", background:"rgba(255,255,255,0.04)",
            color:"#94a3b8", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"inherit"
          }}><Icon name="plus" size={14}/> Membro</button>
          <button onClick={()=>setTeamModal({})} style={{
            display:"flex", alignItems:"center", gap:6, padding:"8px 14px", borderRadius:10,
            background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none",
            color:"#fff", cursor:"pointer", fontSize:13, fontWeight:700, fontFamily:"inherit"
          }}><Icon name="plus" size={14}/> Equipe</button>
        </div>
      </div>

      {/* Teams */}
      {teams.map(team => {
        const teamMembers = users.filter(u => u.sector === team.name);
        const teamTasks   = tasks.filter(t => t.team === team.id);
        const done    = teamTasks.filter(t => t.status === "concluido").length;
        const overdue = teamTasks.filter(t => isOverdue(t)).length;
        const avgProg = teamTasks.length ? Math.round(teamTasks.reduce((a,t)=>a+t.progress,0)/teamTasks.length) : 0;
        const expanded = expandedTeam === team.id;

        return (
          <div key={team.id} style={{ background:"rgba(255,255,255,0.03)", border:`1px solid ${expanded ? team.color+"44" : "rgba(255,255,255,0.08)"}`, borderRadius:16, overflow:"hidden", transition:"border-color 0.2s" }}>
            {/* Team header */}
            <div style={{ background:`linear-gradient(135deg,${team.color}18,transparent)`, padding:"14px 16px", display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:10, height:10, borderRadius:"50%", background:team.color, flexShrink:0 }}/>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:15, fontWeight:800, color:"#f1f5f9", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                  {team.name}
                </div>
                <div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>
                  {teamMembers.length} membro(s) · {teamTasks.length} tarefa(s)
                </div>
              </div>
              {/* Action buttons */}
              <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                <button onClick={()=>setTeamModal(team)} style={{
                  background:"rgba(255,255,255,0.08)", border:"none", borderRadius:7,
                  padding:"6px 8px", cursor:"pointer", color:"#94a3b8", display:"flex", alignItems:"center"
                }}><Icon name="edit" size={13}/></button>
                <button onClick={()=>setExpandedTeam(expanded ? null : team.id)} style={{
                  background: expanded ? team.color+"33" : "rgba(255,255,255,0.06)",
                  border:"none", borderRadius:7, padding:"6px 10px", cursor:"pointer",
                  color: expanded ? team.color : "#64748b", fontSize:11, fontWeight:700, fontFamily:"inherit"
                }}>{expanded ? "Fechar" : "Ver"}</button>
              </div>
            </div>

            {/* Stats row */}
            <div style={{ padding:"10px 16px", display:"flex", gap:8, flexWrap:"wrap", borderBottom: expanded ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
              {[
                { label:"Concluídas", val:done, color:"#10b981" },
                { label:"Atrasadas",  val:overdue, color: overdue>0?"#ef4444":"#64748b" },
                { label:"Progresso",  val:`${avgProg}%`, color:team.color },
              ].map(s=>(
                <div key={s.label} style={{ background:"rgba(255,255,255,0.04)", borderRadius:8, padding:"6px 12px", display:"flex", alignItems:"center", gap:6 }}>
                  <span style={{ fontSize:13, fontWeight:800, color:s.color, fontFamily:"'DM Mono',monospace" }}>{s.val}</span>
                  <span style={{ fontSize:11, color:"#64748b" }}>{s.label}</span>
                </div>
              ))}
              <div style={{ flex:1, minWidth:80, display:"flex", alignItems:"center" }}>
                <div style={{ width:"100%" }}><ProgressBar value={avgProg} color={team.color}/></div>
              </div>
            </div>

            {/* Expanded: members + tasks */}
            {expanded && (
              <div style={{ padding:"14px 16px", display:"flex", flexDirection:"column", gap:16 }}>
                {/* Members */}
                <div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <span style={{ fontSize:11, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, fontWeight:700 }}>Membros</span>
                    <button onClick={()=>setMemberModal({ sector:team.name, color:AVATAR_COLORS[0], role:"employee" })} style={{
                      background:team.color+"22", border:`1px solid ${team.color}44`, borderRadius:7,
                      padding:"4px 10px", color:team.color, cursor:"pointer", fontSize:11, fontWeight:700, fontFamily:"inherit",
                      display:"flex", alignItems:"center", gap:4
                    }}><Icon name="plus" size={11}/> Adicionar</button>
                  </div>
                  {teamMembers.length === 0 ? (
                    <div style={{ fontSize:12, color:"#475569", padding:"10px 0" }}>Nenhum membro nesta equipe.</div>
                  ) : (
                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      {teamMembers.map(u=>{
                        const ut = tasks.filter(t=>t.assignee===u.id);
                        return (
                          <div key={u.id} style={{ display:"flex", alignItems:"center", gap:10, background:"rgba(255,255,255,0.03)", borderRadius:10, padding:"10px 12px" }}>
                            <Avatar user={u} size={34}/>
                            <div style={{ flex:1, minWidth:0 }}>
                              <div style={{ fontSize:13, fontWeight:600, color:"#f1f5f9", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{u.name}</div>
                              <div style={{ fontSize:11, color:"#64748b" }}>{ROLE_LABEL[u.role]} · {ut.length} tarefa(s)</div>
                            </div>
                            <button onClick={()=>setMemberModal(u)} style={{
                              background:"rgba(255,255,255,0.06)", border:"none", borderRadius:7,
                              padding:"6px 8px", cursor:"pointer", color:"#64748b", flexShrink:0, display:"flex", alignItems:"center"
                            }}><Icon name="edit" size={13}/></button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tasks */}
                {teamTasks.length > 0 && (
                  <div>
                    <div style={{ fontSize:11, color:"#64748b", textTransform:"uppercase", letterSpacing:0.5, fontWeight:700, marginBottom:8 }}>Tarefas</div>
                    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                      {teamTasks.map(t=>(
                        <div key={t.id} style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 10px", background:"rgba(255,255,255,0.03)", borderRadius:8 }}>
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ fontSize:12, fontWeight:600, color:"#f1f5f9", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{t.title}</div>
                            <div style={{ fontSize:10, color:"#64748b", marginTop:2 }}>{users.find(u=>u.id===t.assignee)?.name}</div>
                          </div>
                          <Badge label={STATUS_CONFIG[t.status]?.label} color={STATUS_CONFIG[t.status]?.color}/>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {teams.length === 0 && (
        <div style={{ textAlign:"center", color:"#64748b", padding:"60px 20px", fontSize:14 }}>
          Nenhuma equipe cadastrada. Clique em "+ Equipe" para começar.
        </div>
      )}

      {/* Modals */}
      {teamModal !== null && (
        <TeamModal team={Object.keys(teamModal).length ? teamModal : null}
          onClose={()=>setTeamModal(null)} onSave={saveTeam} onDelete={deleteTeam}/>
      )}
      {memberModal !== null && (
        <MemberModal member={Object.keys(memberModal).length && memberModal.id ? memberModal : (Object.keys(memberModal).length ? memberModal : null)}
          teams={teams} onClose={()=>setMemberModal(null)} onSave={saveMember} onDelete={deleteMember}/>
      )}
    </div>
  );
};

const CalendarView = ({ tasks }) => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  const getTasksForDay = (day) => {
    if (!day) return [];
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return tasks.filter(t => t.deadline === dateStr);
  };

  const monthName = today.toLocaleString('pt-BR', { month: 'long', year: 'numeric' });
  const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  return (
    <div>
      <h3 style={{ margin: "0 0 16px", color: "#f1f5f9", fontSize: 16, fontWeight: 700, textTransform: "capitalize" }}>{monthName}</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
        {dayNames.map(d => (
          <div key={d} style={{ textAlign: "center", fontSize: 11, color: "#64748b", fontWeight: 700, padding: "8px 0", textTransform: "uppercase", letterSpacing: 0.5 }}>{d}</div>
        ))}
        {days.map((day, i) => {
          const dayTasks = getTasksForDay(day);
          const isToday = day === today.getDate();
          return (
            <div key={i} style={{
              minHeight: 80, background: day ? "rgba(255,255,255,0.03)" : "transparent",
              border: day ? `1px solid ${isToday ? "#6366f1" : "rgba(255,255,255,0.06)"}` : "none",
              borderRadius: 8, padding: 6, overflow: "hidden"
            }}>
              {day && (
                <>
                  <div style={{
                    fontSize: 12, fontWeight: 700, color: isToday ? "#fff" : "#64748b",
                    background: isToday ? "#6366f1" : "transparent",
                    width: 22, height: 22, borderRadius: "50%", display: "flex",
                    alignItems: "center", justifyContent: "center", marginBottom: 4
                  }}>{day}</div>
                  {dayTasks.map(t => (
                    <div key={t.id} style={{
                      fontSize: 10, background: PRIORITY_CONFIG[t.priority]?.color + "33",
                      color: PRIORITY_CONFIG[t.priority]?.color,
                      borderRadius: 4, padding: "2px 4px", marginBottom: 2, overflow: "hidden",
                      textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 600
                    }}>{t.title}</div>
                  ))}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── MINI BAR CHART ───────────────────────────────────────────────────────────
const MiniBar = ({ data, valueKey, color, maxVal }) => {
  const max = maxVal || Math.max(...data.map(d => d[valueKey]), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 60 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{
            width: "100%", background: color + "33", borderRadius: "4px 4px 0 0",
            height: `${(d[valueKey] / max) * 50}px`, minHeight: 3,
            position: "relative", overflow: "hidden",
            transition: "height 0.5s ease"
          }}>
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${color}, ${color}88)` }} />
          </div>
          <span style={{ fontSize: 9, color: "#475569", whiteSpace: "nowrap" }}>{d.day || d.month}</span>
        </div>
      ))}
    </div>
  );
};

// ─── DONUT CHART ──────────────────────────────────────────────────────────────
const DonutChart = ({ segments, size = 120 }) => {
  const total = segments.reduce((a, s) => a + s.value, 0);
  let cumulative = 0;
  const r = 42, cx = 60, cy = 60, circumference = 2 * Math.PI * r;

  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
      {segments.map((seg, i) => {
        const pct = seg.value / total;
        const offset = circumference * (1 - pct);
        const rotation = (cumulative / total) * 360 - 90;
        cumulative += seg.value;
        return (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={seg.color} strokeWidth="14"
            strokeDasharray={`${circumference * pct} ${circumference * (1 - pct)}`}
            strokeLinecap="round"
            style={{ transform: `rotate(${rotation}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: "all 0.5s" }}
          />
        );
      })}
      <text x={cx} y={cy - 6} textAnchor="middle" fill="#f1f5f9" fontSize="18" fontWeight="800" fontFamily="DM Mono">{total}</text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#475569" fontSize="9">tarefas</text>
    </svg>
  );
};

// ─── RELATÓRIOS VIEW ─────────────────────────────────────────────────────────
const ReportsView = ({ tasks, users, teams }) => {
  const [period, setPeriod] = useState("semanal");

  const byStatus = Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
    label: cfg.label, value: tasks.filter(t => t.status === key).length, color: cfg.color
  })).filter(s => s.value > 0);

  const byPriority = Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => ({
    label: cfg.label, value: tasks.filter(t => t.priority === key).length, color: cfg.color
  })).filter(s => s.value > 0);

  const teamPerf = teams.map(team => {
    const tt = tasks.filter(t => t.team === team.id);
    const done = tt.filter(t => t.status === "concluido").length;
    const overdue = tt.filter(t => isOverdue(t)).length;
    const avg = tt.length ? Math.round(tt.reduce((a, t) => a + t.progress, 0) / tt.length) : 0;
    return { ...team, total: tt.length, done, overdue, avg };
  });

  const userPerf = users.map(u => {
    const ut = tasks.filter(t => t.assignee === u.id);
    const done = ut.filter(t => t.status === "concluido").length;
    const overdue = ut.filter(t => isOverdue(t)).length;
    const avg = ut.length ? Math.round(ut.reduce((a, t) => a + t.progress, 0) / ut.length) : 0;
    return { ...u, total: ut.length, done, overdue, avg };
  }).sort((a, b) => b.avg - a.avg);

  const sectionTitle = (title, sub) => (
    <div style={{ marginBottom: 16 }}>
      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#f1f5f9" }}>{title}</h3>
      {sub && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748b" }}>{sub}</p>}
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* Controls */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", gap: 6 }}>
          {["semanal", "mensal"].map(p => (
            <button key={p} onClick={() => setPeriod(p)} style={{
              padding: "7px 16px", borderRadius: 8, border: `1px solid ${period === p ? "#6366f1" : "rgba(255,255,255,0.08)"}`,
              background: period === p ? "#6366f122" : "transparent", color: period === p ? "#818cf8" : "#64748b",
              fontSize: 12, fontWeight: 700, cursor: "pointer", textTransform: "capitalize"
            }}>{p}</button>
          ))}
        </div>
        <button style={{
          display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 8,
          border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)",
          color: "#94a3b8", fontSize: 12, fontWeight: 600, cursor: "pointer"
        }}>
          <Icon name="download" size={13} /> Exportar PDF
        </button>
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
        {/* Status donut */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 20 }}>
          {sectionTitle("Status das Tarefas")}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <DonutChart segments={byStatus} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {byStatus.map(s => (
                <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: "#94a3b8", flex: 1 }}>{s.label}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#f1f5f9", fontFamily: "'DM Mono', monospace" }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Priority donut */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 20 }}>
          {sectionTitle("Por Prioridade")}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <DonutChart segments={byPriority} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {byPriority.map(s => (
                <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: "#94a3b8", flex: 1 }}>{s.label}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#f1f5f9", fontFamily: "'DM Mono', monospace" }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Weekly production */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 20 }}>
          {sectionTitle("Produtividade Semanal")}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>Tarefas Concluídas</div>
              <MiniBar data={WEEKLY_DATA} valueKey="concluidas" color="#10b981" />
            </div>
            <div>
              <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>Tarefas Atrasadas</div>
              <MiniBar data={WEEKLY_DATA} valueKey="atrasadas" color="#ef4444" />
            </div>
          </div>
        </div>
      </div>

      {/* Monthly trend */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 20 }}>
        {sectionTitle("Tendência de Produtividade — 2026", "Índice de produtividade médio por mês")}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 80 }}>
          {MONTHLY_DATA.map((d, i) => {
            const maxProd = 100;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 10, color: "#64748b", fontFamily: "'DM Mono', monospace" }}>{d.prod > 0 ? `${d.prod}%` : ""}</span>
                <div style={{
                  width: "100%", borderRadius: "6px 6px 0 0",
                  height: `${(d.prod / maxProd) * 56}px`, minHeight: d.prod > 0 ? 6 : 0,
                  background: d.prod > 80 ? "linear-gradient(180deg, #10b981, #059669)" :
                               d.prod > 60 ? "linear-gradient(180deg, #6366f1, #4f46e5)" :
                               "linear-gradient(180deg, #475569, #334155)",
                  transition: "height 0.6s ease"
                }} />
                <span style={{ fontSize: 10, color: "#475569" }}>{d.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team table */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, overflow: "hidden" }}>
        {sectionTitle && <div style={{ padding: "20px 20px 0" }}>{sectionTitle("Relatório por Equipe")}</div>}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                {["Equipe", "Total", "Concluídas", "Atrasadas", "Progresso Médio", "Eficiência"].map(h => (
                  <th key={h} style={{ padding: "10px 20px", textAlign: "left", fontSize: 11, color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {teamPerf.map((t, i) => {
                const eff = t.total ? Math.round(((t.done / t.total) * 100) - (t.overdue * 5)) : 0;
                return (
                  <tr key={t.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.01)" }}>
                    <td style={{ padding: "12px 20px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.color }} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{t.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: "12px 20px", fontSize: 13, color: "#94a3b8", fontFamily: "'DM Mono', monospace" }}>{t.total}</td>
                    <td style={{ padding: "12px 20px" }}><Badge label={String(t.done)} color="#10b981" /></td>
                    <td style={{ padding: "12px 20px" }}><Badge label={String(t.overdue)} color={t.overdue > 0 ? "#ef4444" : "#64748b"} /></td>
                    <td style={{ padding: "12px 20px", minWidth: 120 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ flex: 1 }}><ProgressBar value={t.avg} color={t.color} /></div>
                        <span style={{ fontSize: 11, color: "#64748b", fontFamily: "'DM Mono', monospace", width: 30 }}>{t.avg}%</span>
                      </div>
                    </td>
                    <td style={{ padding: "12px 20px" }}>
                      <span style={{ fontSize: 14, fontWeight: 800, color: eff >= 70 ? "#10b981" : eff >= 40 ? "#f59e0b" : "#ef4444", fontFamily: "'DM Mono', monospace" }}>
                        {Math.max(0, eff)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* User table */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, overflow: "hidden" }}>
        <div style={{ padding: "20px 20px 0" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 800, color: "#f1f5f9" }}>Desempenho Individual</h3>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                {["#", "Colaborador", "Setor", "Tarefas", "Concluídas", "Atrasadas", "Média"].map(h => (
                  <th key={h} style={{ padding: "10px 20px", textAlign: "left", fontSize: 11, color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {userPerf.map((u, i) => (
                <tr key={u.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <td style={{ padding: "12px 20px", fontSize: 13, fontWeight: 800, color: i < 3 ? ["#f59e0b","#94a3b8","#cd7c3c"][i] : "#475569", fontFamily: "'DM Mono', monospace" }}>#{i+1}</td>
                  <td style={{ padding: "12px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Avatar user={u} size={28} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{u.name}</div>
                        <div style={{ fontSize: 10, color: "#475569", textTransform: "capitalize" }}>{u.role}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 20px", fontSize: 12, color: "#64748b" }}>{u.sector}</td>
                  <td style={{ padding: "12px 20px", fontSize: 13, color: "#94a3b8", fontFamily: "'DM Mono', monospace" }}>{u.total}</td>
                  <td style={{ padding: "12px 20px" }}><Badge label={String(u.done)} color="#10b981" /></td>
                  <td style={{ padding: "12px 20px" }}><Badge label={String(u.overdue)} color={u.overdue > 0 ? "#ef4444" : "#64748b"} /></td>
                  <td style={{ padding: "12px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 100 }}>
                      <div style={{ flex: 1 }}><ProgressBar value={u.avg} color={u.color} /></div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: u.avg >= 70 ? "#10b981" : u.avg >= 40 ? "#f59e0b" : "#ef4444", fontFamily: "'DM Mono', monospace" }}>{u.avg}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ─── INTELIGÊNCIA OPERACIONAL ─────────────────────────────────────────────────
const IntelView = ({ tasks, users, teams }) => {
  const overdueTasks = tasks.filter(t => isOverdue(t) && t.status !== "concluido");
  const bottlenecks = tasks.filter(t => t.difficulty && t.status !== "concluido");
  const highLoad = useMemo(() => {
    return users.map(u => ({ ...u, count: tasks.filter(t => t.assignee === u.id && t.status !== "concluido").length }))
      .sort((a, b) => b.count - a.count).filter(u => u.count > 0);
  }, [tasks, users]);

  const slowTeams = teams.map(team => {
    const tt = tasks.filter(t => t.team === team.id && t.status !== "concluido");
    const avgProg = tt.length ? Math.round(tt.reduce((a, t) => a + t.progress, 0) / tt.length) : 100;
    return { ...team, pending: tt.length, avgProg };
  }).filter(t => t.pending > 0).sort((a, b) => a.avgProg - b.avgProg);

  const suggestions = [
    overdueTasks.length > 0 && { icon: "alert", color: "#ef4444", title: "Redistribuir tarefas atrasadas", desc: `${overdueTasks.length} tarefa(s) estão atrasadas. Considere redistribuir ou renegociar prazos.` },
    highLoad[0]?.count > 2 && { icon: "users", color: "#f59e0b", title: `Sobrecarga em ${highLoad[0]?.name}`, desc: `${highLoad[0]?.name} possui ${highLoad[0]?.count} tarefas abertas. Redistribua para equilíbrio.` },
    bottlenecks.length > 0 && { icon: "zap", color: "#f97316", title: "Desbloquear gargalos críticos", desc: `${bottlenecks.length} tarefa(s) com dificuldades registradas precisam de atenção imediata.` },
    slowTeams[0]?.avgProg < 40 && { icon: "trending", color: "#8b5cf6", title: `Baixo desempenho: Equipe ${slowTeams[0]?.name}`, desc: `Progresso médio de ${slowTeams[0]?.avgProg}%. Revisar processos e apoiar a equipe.` },
    { icon: "target", color: "#10b981", title: "Definir metas semanais claras", desc: "Estabeleça indicadores por equipe para acompanhar evolução com mais precisão." },
  ].filter(Boolean);

  const InsightCard = ({ icon, color, title, desc, severity }) => (
    <div style={{
      background: color + "0d", border: `1px solid ${color}30`, borderLeft: `3px solid ${color}`,
      borderRadius: 12, padding: "16px 18px", display: "flex", gap: 14, alignItems: "flex-start"
    }}>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: color + "22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon name={icon} size={18} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9", marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.5 }}>{desc}</div>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header insight */}
      <div style={{
        background: "linear-gradient(135deg, #6366f111, #8b5cf611)", border: "1px solid #6366f130",
        borderRadius: 16, padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <Icon name="brain" size={22} color="#818cf8" />
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#f1f5f9" }}>Inteligência Operacional</h2>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>Análise automática da operação com sugestões de melhoria baseadas nos dados atuais.</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ textAlign: "center", background: "rgba(255,255,255,0.05)", borderRadius: 10, padding: "10px 18px" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#818cf8", fontFamily: "'DM Mono', monospace" }}>{suggestions.length}</div>
            <div style={{ fontSize: 10, color: "#64748b" }}>Alertas</div>
          </div>
          <div style={{ textAlign: "center", background: "rgba(255,255,255,0.05)", borderRadius: 10, padding: "10px 18px" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#10b981", fontFamily: "'DM Mono', monospace" }}>
              {tasks.length ? Math.round(tasks.reduce((a, t) => a + t.progress, 0) / tasks.length) : 0}%
            </div>
            <div style={{ fontSize: 10, color: "#64748b" }}>Saúde Geral</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Sugestões */}
        <div>
          <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 800, color: "#f1f5f9", display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="zap" size={15} color="#f59e0b" /> Sugestões de Melhoria
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {suggestions.map((s, i) => <InsightCard key={i} {...s} />)}
          </div>
        </div>

        {/* Painéis laterais */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Sobrecarga */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 18 }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 800, color: "#f1f5f9", display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name="users" size={14} color="#f59e0b" /> Carga de Trabalho Atual
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {highLoad.map((u) => (
                <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Avatar user={u} size={28} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#f1f5f9", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.name}</span>
                      <span style={{ fontSize: 11, color: u.count > 2 ? "#ef4444" : "#64748b", fontFamily: "'DM Mono', monospace", flexShrink: 0 }}>{u.count} tasks</span>
                    </div>
                    <ProgressBar value={Math.min((u.count / 4) * 100, 100)} color={u.count > 2 ? "#ef4444" : u.count > 1 ? "#f59e0b" : "#10b981"} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Equipes lentas */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 18 }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 800, color: "#f1f5f9", display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name="chart" size={14} color="#8b5cf6" /> Velocidade por Equipe
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {slowTeams.map(t => (
                <div key={t.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: t.color }} />
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#f1f5f9" }}>{t.name}</span>
                    </div>
                    <span style={{ fontSize: 11, color: t.avgProg < 40 ? "#ef4444" : "#64748b", fontFamily: "'DM Mono', monospace" }}>{t.avgProg}% médio</span>
                  </div>
                  <ProgressBar value={t.avgProg} color={t.avgProg < 40 ? "#ef4444" : t.avgProg < 70 ? "#f59e0b" : t.color} />
                </div>
              ))}
            </div>
          </div>

          {/* Tarefas travadas */}
          {bottlenecks.length > 0 && (
            <div style={{ background: "#ef444408", border: "1px solid #ef444425", borderRadius: 14, padding: 18 }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 800, color: "#ef4444", display: "flex", alignItems: "center", gap: 8 }}>
                <Icon name="alert" size={14} color="#ef4444" /> Tarefas com Bloqueios ({bottlenecks.length})
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {bottlenecks.map(t => (
                  <div key={t.id} style={{ borderBottom: "1px solid rgba(239,68,68,0.1)", paddingBottom: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#f1f5f9", marginBottom: 2 }}>{t.title}</div>
                    <div style={{ fontSize: 11, color: "#fca5a5" }}>{t.difficulty}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Heatmap de prioridades */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 20 }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 800, color: "#f1f5f9" }}>Mapa de Risco Operacional</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
          {tasks.filter(t => t.status !== "concluido").map(t => {
            const days = daysUntil(t.deadline);
            const risk = days < 0 ? "crítico" : days <= 1 ? "alto" : days <= 3 ? "médio" : "baixo";
            const riskColor = { crítico: "#ef4444", alto: "#f97316", médio: "#f59e0b", baixo: "#10b981" }[risk];
            return (
              <div key={t.id} style={{ background: riskColor + "0d", border: `1px solid ${riskColor}30`, borderRadius: 10, padding: "12px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <Badge label={risk.toUpperCase()} color={riskColor} />
                  <span style={{ fontSize: 10, color: "#64748b", fontFamily: "'DM Mono', monospace" }}>
                    {days < 0 ? `${Math.abs(days)}d atraso` : `${days}d restante(s)`}
                  </span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#f1f5f9", marginBottom: 4 }}>{t.title}</div>
                <div style={{ fontSize: 11, color: "#64748b" }}>
                  {users.find(u => u.id === t.assignee)?.name} · {teams.find(tm => tm.id === t.team)?.name}
                </div>
                <div style={{ marginTop: 8 }}>
                  <ProgressBar value={t.progress} color={riskColor} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};


// ─── HAMBURGER ICON ───────────────────────────────────────────────────────────
const HamburgerIcon = ({ open }) => (
  <div style={{ width: 20, height: 16, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
    <span style={{ display: "block", height: 2, background: "#f1f5f9", borderRadius: 2, transition: "all 0.25s", transform: open ? "translateY(7px) rotate(45deg)" : "none" }} />
    <span style={{ display: "block", height: 2, background: "#f1f5f9", borderRadius: 2, transition: "all 0.25s", opacity: open ? 0 : 1 }} />
    <span style={{ display: "block", height: 2, background: "#f1f5f9", borderRadius: 2, transition: "all 0.25s", transform: open ? "translateY(-7px) rotate(-45deg)" : "none" }} />
  </div>
);

// ─── SIDEBAR CONTENT ──────────────────────────────────────────────────────────
const SidebarContent = ({ view, setView, navItems, overdueCount, onClose, users }) => (
  <>
    <div style={{ padding: "0 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15, color: "#fff", flexShrink: 0 }}>O</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#f1f5f9" }}>OpsFlow</div>
          <div style={{ fontSize: 10, color: "#475569" }}>Gestão Operacional</div>
        </div>
      </div>
    </div>
    <nav style={{ flex: 1, padding: "14px 10px", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
      {navItems.map(item => (
        <button key={item.key} onClick={() => { setView(item.key); onClose && onClose(); }} style={{
          display: "flex", alignItems: "center", gap: 12, padding: "11px 14px",
          borderRadius: 10, border: "none", cursor: "pointer", textAlign: "left", width: "100%",
          background: view === item.key ? "rgba(99,102,241,0.2)" : "transparent",
          color: view === item.key ? "#818cf8" : "#64748b",
          fontWeight: view === item.key ? 700 : 500, fontSize: 14,
          transition: "all 0.15s", fontFamily: "inherit"
        }}>
          <Icon name={item.icon} size={17} color={view === item.key ? "#818cf8" : "#64748b"} />
          <span style={{ flex: 1 }}>{item.label}</span>
          {item.key === "tasks" && overdueCount > 0 && (
            <span style={{ background: "#ef4444", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 99, padding: "1px 7px" }}>{overdueCount}</span>
          )}
        </button>
      ))}
    </nav>
    <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 10 }}>
      <Avatar user={users[0]} size={34} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{users[0]?.name}</div>
        <div style={{ fontSize: 10, color: "#475569", textTransform: "capitalize" }}>{users[0]?.role === "admin" ? "Administrador" : users[0]?.role}</div>
      </div>
      <button style={{ background: "none", border: "none", cursor: "pointer", color: "#475569", padding: 4 }}>
        <Icon name="logout" size={15} />
      </button>
    </div>
  </>
);

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("dashboard");
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [teams, setTeams] = useState(TEAMS);
  const [users, setUsers] = useState(USERS);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showNewTask, setShowNewTask] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [notifications] = useState([
    { id: 1, text: "Ticket #4821 está com prazo hoje!", type: "danger" },
    { id: 2, text: "Auditoria Q2 está atrasada 6 dias", type: "danger" },
    { id: 3, text: "Campanha e-mail aguardando aprovação", type: "warning" },
  ]);

  // Helpers dinâmicos que usam estado ao invés dos arrays fixos
  const getUserById  = (id) => users.find(u => u.id === id);
  const getTeamById  = (id) => teams.find(t => t.id === id);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (!e.target.closest("#sidebar-drawer") && !e.target.closest("#hamburger-btn")) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const updateTask = (updated) => setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
  const addTask    = (newTask) => setTasks(prev => [...prev, newTask]);

  const navItems = [
    { key: "dashboard", label: "Dashboard",    icon: "dashboard" },
    { key: "tasks",     label: "Tarefas",      icon: "tasks"     },
    { key: "kanban",    label: "Kanban",        icon: "kanban"    },
    { key: "team",      label: "Equipes",       icon: "team"      },
    { key: "calendar",  label: "Calendário",    icon: "calendar"  },
    { key: "reports",   label: "Relatórios",    icon: "report"    },
    { key: "intel",     label: "Inteligência",  icon: "brain"     },
  ];

  const overdueCount = tasks.filter(t => isOverdue(t) && t.status !== "concluido").length;
  const currentLabel = navItems.find(n => n.key === view)?.label;

  return (
    <div style={{
      minHeight: "100vh", height: "100vh", background: "#060d1a",
      fontFamily: "'DM Sans', -apple-system, sans-serif",
      color: "#f1f5f9", display: "flex", overflow: "hidden"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
        input[type=range] { -webkit-appearance: none; background: rgba(255,255,255,0.1); border-radius: 99px; height: 4px; outline: none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #6366f1; cursor: pointer; }
        input[type=date]::-webkit-calendar-picker-indicator { filter: invert(1) opacity(0.4); }
        select option { background: #1e293b; }
        @keyframes slideIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
      `}</style>

      {/* ── DESKTOP SIDEBAR ── */}
      {!isMobile && (
        <aside style={{
          width: 220, background: "rgba(255,255,255,0.02)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          display: "flex", flexDirection: "column", padding: "20px 0", flexShrink: 0
        }}>
          <SidebarContent view={view} setView={setView} navItems={navItems} overdueCount={overdueCount} users={users} />
        </aside>
      )}

      {/* ── MOBILE DRAWER ── */}
      {isMobile && menuOpen && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)",
          backdropFilter: "blur(4px)", zIndex: 200, animation: "fadeIn 0.2s ease"
        }}>
          <aside id="sidebar-drawer" style={{
            position: "absolute", top: 0, left: 0, bottom: 0,
            width: 270, background: "#0b1526",
            borderRight: "1px solid rgba(255,255,255,0.1)",
            display: "flex", flexDirection: "column", padding: "16px 0",
            animation: "slideIn 0.25s ease",
            boxShadow: "4px 0 40px rgba(0,0,0,0.5)"
          }}>
            <div style={{ display: "flex", justifyContent: "flex-end", padding: "0 14px 10px" }}>
              <button onClick={() => setMenuOpen(false)} style={{
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8, padding: "6px 8px", cursor: "pointer", color: "#64748b"
              }}>
                <Icon name="close" size={16} />
              </button>
            </div>
            <SidebarContent
              view={view} setView={setView} navItems={navItems}
              overdueCount={overdueCount} onClose={() => setMenuOpen(false)} users={users}
            />
          </aside>
        </div>
      )}

      {/* ── MAIN ── */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
        {/* Topbar */}
        <header style={{
          height: 56, padding: "0 16px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "rgba(6,13,26,0.95)", backdropFilter: "blur(12px)",
          flexShrink: 0, gap: 12
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            {isMobile && (
              <button id="hamburger-btn" onClick={() => setMenuOpen(o => !o)} style={{
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8, padding: "9px 10px", cursor: "pointer", flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <HamburgerIcon open={menuOpen} />
              </button>
            )}
            <h1 style={{ margin: 0, fontSize: isMobile ? 15 : 17, fontWeight: 800, color: "#f1f5f9", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {currentLabel}
            </h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            {(view === "tasks" || view === "dashboard") && (
              <button onClick={() => setShowNewTask(true)} style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", borderRadius: 8,
                padding: isMobile ? "8px 10px" : "7px 14px", color: "#fff", cursor: "pointer",
                fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", gap: 5,
                fontFamily: "inherit"
              }}>
                <Icon name="plus" size={13} />
                {!isMobile && "Nova Tarefa"}
              </button>
            )}
            <div style={{ position: "relative" }}>
              <button onClick={() => setShowNotif(o => !o)} style={{
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8, padding: "8px 10px", cursor: "pointer", color: "#94a3b8",
                display: "flex", alignItems: "center", position: "relative"
              }}>
                <Icon name="bell" size={15} />
                {notifications.length > 0 && (
                  <span style={{ position: "absolute", top: -2, right: -2, width: 8, height: 8, background: "#ef4444", borderRadius: "50%", border: "2px solid #060d1a" }} />
                )}
              </button>
              {showNotif && (
                <div style={{
                  position: "absolute", right: 0, top: "calc(100% + 8px)",
                  width: isMobile ? "calc(100vw - 32px)" : 290, maxWidth: 290,
                  background: "#0f172a", border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 14, padding: 14, zIndex: 300,
                  boxShadow: "0 8px 32px rgba(0,0,0,0.5)"
                }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>Notificações</div>
                  {notifications.map(n => (
                    <div key={n.id} style={{ display: "flex", gap: 8, padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: n.type === "danger" ? "#ef4444" : "#f59e0b", marginTop: 5, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.5 }}>{n.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <div style={{ flex: 1, padding: isMobile ? "14px 12px" : 24, overflowY: "auto" }}
          onClick={() => { if (showNotif) setShowNotif(false); }}>
          {view === "dashboard" && <Dashboard tasks={tasks} onTaskClick={setSelectedTask} users={users} teams={teams} />}
          {view === "tasks"     && <TaskList tasks={tasks} onTaskClick={setSelectedTask} onNewTask={() => setShowNewTask(true)} users={users} teams={teams} />}
          {view === "kanban"    && <KanbanView tasks={tasks} onTaskClick={setSelectedTask} onStatusChange={updateTask} users={users} />}
          {view === "team"      && <TeamView tasks={tasks} teams={teams} setTeams={setTeams} users={users} setUsers={setUsers} />}
          {view === "calendar"  && <CalendarView tasks={tasks} />}
          {view === "reports"   && <ReportsView tasks={tasks} users={users} teams={teams} />}
          {view === "intel"     && <IntelView tasks={tasks} users={users} teams={teams} />}
        </div>
      </main>

      {selectedTask && (
        <TaskModal task={selectedTask} onClose={() => setSelectedTask(null)}
          onUpdate={(t) => { updateTask(t); setSelectedTask(t); }}
          users={users} teams={teams} />
      )}
      {showNewTask && (
        <NewTaskModal onClose={() => setShowNewTask(false)} onSave={addTask} teams={teams} users={users} />
      )}
    </div>
  );
}
