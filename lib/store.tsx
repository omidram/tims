"use client";

import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { dutyForDepartment, SLA_HOURS, TEMPLATES, zoneById } from "@/lib/catalog";
import { createSeed } from "@/lib/data";
import type {
  Answer,
  Attachment,
  Defect,
  DefectStatus,
  Inspection,
  InspectionStatus,
  Notice,
  Priority,
  Submission,
  Toast,
} from "@/lib/types";

type DefectDraft = Omit<Defect, "id" | "timeline" | "mapX" | "mapY" | "repeatCount" | "returns"> & { repeatCount?: number };

interface State {
  defects: Defect[];
  inspections: Inspection[];
  answers: Record<string, Record<string, Answer>>;
  notices: Notice[];
  voices: Record<string, Attachment | null>;
  notes: Record<string, string>;
  submissions: Record<string, Submission>;
  offline: boolean;
  toasts: Toast[];
  seq: number;
  disabledChecks: string[];
}

type Action =
  | { type: "offline"; value: boolean }
  | { type: "toast"; toast: Toast }
  | { type: "dismiss"; id: string }
  | { type: "read-notice"; id?: string }
  | { type: "answer"; inspectionId: string; itemId: string; patch: Partial<Answer> }
  | { type: "location"; inspectionId: string; terminalId: string; floorId: string; zoneId: string }
  | { type: "note"; inspectionId: string; note: string }
  | { type: "voice"; inspectionId: string; voice: Attachment | null }
  | { type: "submit"; inspectionId: string; by: string; note: string }
  | { type: "sync" }
  | { type: "revert"; inspectionId: string }
  | { type: "add-inspection"; inspection: Inspection }
  | { type: "add-defect"; defect: DefectDraft }
  | { type: "note-defect"; id: string; note: string }
  | { type: "after-upload"; id: string; file: { name: string; url: string } | null }
  | { type: "toggle-check"; id: string }
  | { type: "transition"; id: string; action: "assign" | "start" | "submit" | "approve" | "reject" | "escalate"; reason?: string };

const seed = createSeed();
const initialState: State = {
  defects: seed.defects,
  inspections: seed.inspections,
  answers: seed.answers,
  notices: seed.notices,
  voices: {},
  notes: {},
  submissions: {},
  offline: false,
  toasts: [],
  seq: 860,
  disabledChecks: [],
};

function blankAnswers(templateKey: string) {
  return Object.fromEntries(TEMPLATES[templateKey].map((item) => [item.id, { status: null, comment: "", files: [] } satisfies Answer]));
}

function toast(text: string, tone: Toast["tone"]): Toast {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text, tone };
}

function notice(partial: Omit<Notice, "id" | "unread" | "at">): Notice {
  return { ...partial, id: `n-${Date.now()}`, unread: true, at: new Date().toISOString() };
}

function spawnDefects(state: State, inspectionId: string) {
  const inspection = state.inspections.find((item) => item.id === inspectionId);
  if (!inspection) return { defects: [] as Defect[], ids: [] as string[], seq: state.seq };
  const template = TEMPLATES[inspection.templateKey] ?? [];
  const answers = state.answers[inspectionId] ?? {};
  const defects: Defect[] = [];
  let seq = state.seq;
  template.forEach((item) => {
    if (state.disabledChecks.includes(`${inspection.templateKey}:${item.id}`)) return;
    const answer = answers[item.id];
    if (answer?.status !== "defect") return;
    const duty = dutyForDepartment(item.owner);
    const zone = zoneById(inspection.zoneId);
    const priority: Priority = item.critical ? "critical" : "medium";
    const opened = new Date().toISOString();
    const due = new Date(Date.now() + SLA_HOURS[priority] * 3600000).toISOString();
    const similar = state.defects.find(
      (defect) => defect.zoneId === inspection.zoneId && defect.department === item.owner && defect.status !== "closed",
    );
    seq += 1;
    const id = `DF-1405-${seq}`;
    defects.push({
      id,
      title: item.title,
      description: answer.comment.trim() || `در بازدید ${inspection.id} برای شاخص «${item.title}» نقص ثبت شد.`,
      terminalId: inspection.terminalId,
      floorId: inspection.floorId,
      zoneId: inspection.zoneId,
      domain: inspection.domain,
      priority,
      status: "new",
      department: item.owner,
      contractor: duty.contractor,
      assignee: duty.assignee,
      reporter: inspection.inspector,
      openedAt: opened,
      dueAt: due,
      repeatCount: similar ? Math.max(similar.repeatCount, 1) + 1 : 1,
      returns: 0,
      mapX: zone.x + zone.w / 2,
      mapY: zone.y + zone.h / 2,
      timeline: [
        {
          id: `${id}-c`,
          at: opened,
          actor: inspection.inspector,
          role: "بازرس",
          kind: "created",
          text: `از چک‌لیست بازدید ${inspection.id} ساخته شد.`,
        },
        {
          id: `${id}-a`,
          at: opened,
          actor: "سامانه",
          role: "ارجاع خودکار",
          kind: "assigned",
          text: `به ${item.owner} ارجاع شد.`,
        },
      ],
    });
  });
  return { defects, ids: defects.map((item) => item.id), seq };
}

function withSubmission(state: State, inspectionId: string, by: string, note: string, queued: boolean) {
  const answers = state.answers[inspectionId] ?? {};
  const summary = { ok: 0, defect: 0, review: 0 };
  Object.values(answers).forEach((answer) => {
    if (answer.status === "ok") summary.ok += 1;
    if (answer.status === "defect") summary.defect += 1;
    if (answer.status === "review") summary.review += 1;
  });
  const spawned = queued ? { defects: [], ids: [], seq: state.seq } : spawnDefects(state, inspectionId);
  const submission: Submission = {
    at: new Date().toISOString(),
    by,
    note,
    queued,
    summary,
    defectIds: spawned.ids,
  };
  return {
    ...state,
    seq: spawned.seq,
    defects: [...spawned.defects, ...state.defects],
    inspections: state.inspections.map((inspection) =>
      inspection.id === inspectionId
            ? { ...inspection, status: (queued ? "queued" : "completed") as InspectionStatus, progress: 100 }
        : inspection,
    ),
    submissions: { ...state.submissions, [inspectionId]: submission },
    notices: spawned.defects.length
      ? [
          notice({
            tone: spawned.defects.some((item) => item.priority === "critical") ? "red" : "amber",
            title: "پرونده نقص از بازدید ساخته شد",
            body: `${spawned.ids.join("، ")} به واحد مسئول ارجاع شد.`,
            href: `/defects/${spawned.ids[0]}`,
          }),
          ...state.notices,
        ]
      : state.notices,
    toasts: [
      toast(
        queued ? "ارتباط قطع است. بازدید روی دستگاه ماند و هنوز ارسال نشده." : "بازدید تأیید شد و به پرونده عملیاتی منتقل گردید.",
        queued ? "amber" : "green",
      ),
      ...state.toasts,
    ],
  };
}

function patchDefect(state: State, id: string, recipe: (defect: Defect) => Defect, message: string, tone: Toast["tone"] = "green"): State {
  return {
    ...state,
    defects: state.defects.map((defect) => (defect.id === id ? recipe(defect) : defect)),
    toasts: [toast(message, tone), ...state.toasts],
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "offline":
      return { ...state, offline: action.value };
    case "toast":
      return { ...state, toasts: [action.toast, ...state.toasts] };
    case "dismiss":
      return { ...state, toasts: state.toasts.filter((item) => item.id !== action.id) };
    case "read-notice":
      return {
        ...state,
        notices: state.notices.map((item) => (action.id && item.id !== action.id ? item : { ...item, unread: false })),
      };
    case "answer": {
      const current = state.answers[action.inspectionId] ?? {};
      const prev = current[action.itemId] ?? { status: null, comment: "", files: [] };
      return {
        ...state,
        answers: {
          ...state.answers,
          [action.inspectionId]: { ...current, [action.itemId]: { ...prev, ...action.patch } },
        },
        inspections: state.inspections.map((inspection) =>
          inspection.id === action.inspectionId && inspection.status === "scheduled"
            ? { ...inspection, status: "in_progress" }
            : inspection,
        ),
      };
    }
    case "location":
      return {
        ...state,
        inspections: state.inspections.map((inspection) =>
          inspection.id === action.inspectionId
            ? { ...inspection, terminalId: action.terminalId, floorId: action.floorId, zoneId: action.zoneId }
            : inspection,
        ),
      };
    case "note":
      return { ...state, notes: { ...state.notes, [action.inspectionId]: action.note } };
    case "voice":
      return { ...state, voices: { ...state.voices, [action.inspectionId]: action.voice } };
    case "submit":
      return withSubmission(state, action.inspectionId, action.by, action.note, state.offline);
    case "sync": {
      const queued = Object.entries(state.submissions).filter(([, submission]) => submission.queued);
      if (!queued.length || state.offline) return state;
      return queued.reduce((next, [inspectionId, submission]) => {
        const spawned = spawnDefects(next, inspectionId);
        return {
          ...next,
          seq: spawned.seq,
          defects: [...spawned.defects, ...next.defects],
          inspections: next.inspections.map((inspection) =>
            inspection.id === inspectionId ? { ...inspection, status: "completed", progress: 100 } : inspection,
          ),
          submissions: {
            ...next.submissions,
            [inspectionId]: { ...submission, queued: false, defectIds: spawned.ids },
          },
        };
      }, { ...state, toasts: [toast("بازدیدهای ذخیره‌شده با پرونده عملیاتی همگام شد.", "green"), ...state.toasts] });
    }
    case "revert": {
      const submission = state.submissions[action.inspectionId];
      if (!submission?.queued) return state;
      const submissions = { ...state.submissions };
      delete submissions[action.inspectionId];
      return {
        ...state,
        submissions,
        inspections: state.inspections.map((inspection) =>
          inspection.id === action.inspectionId ? { ...inspection, status: "in_progress" } : inspection,
        ),
      };
    }
    case "add-inspection":
      return {
        ...state,
        inspections: [action.inspection, ...state.inspections],
        answers: { ...state.answers, [action.inspection.id]: blankAnswers(action.inspection.templateKey) },
        toasts: [toast("بازدید به برنامه شیفت اضافه شد.", "green"), ...state.toasts],
      };
    case "add-defect": {
      const seq = state.seq + 1;
      const id = `DF-1405-${seq}`;
      const zone = zoneById(action.defect.zoneId);
      const opened = new Date().toISOString();
      const defect: Defect = {
        ...action.defect,
        id,
        repeatCount: action.defect.repeatCount ?? 1,
        returns: 0,
        mapX: zone.x + zone.w / 2,
        mapY: zone.y + zone.h / 2,
        openedAt: opened,
        timeline: [
          {
            id: `${id}-c`,
            at: opened,
            actor: action.defect.reporter,
            role: "مدیر ترمینال",
            kind: "created",
            text: "نقص خارج از چک‌لیست ثبت شد.",
          },
          {
            id: `${id}-a`,
            at: opened,
            actor: "سامانه",
            role: "ارجاع خودکار",
            kind: "assigned",
            text: `به ${action.defect.department} ارجاع شد.`,
          },
        ],
      };
      return {
        ...state,
        seq,
        defects: [defect, ...state.defects],
        notices: [notice({ tone: defect.priority === "critical" ? "red" : "blue", title: "پرونده جدید", body: defect.title, href: `/defects/${id}` }), ...state.notices],
        toasts: [toast(`پرونده ${id} ثبت و ارجاع شد.`, "green"), ...state.toasts],
      };
    }
    case "note-defect":
      return {
        ...state,
        defects: state.defects.map((defect) => (defect.id === action.id ? { ...defect, correctiveNote: action.note } : defect)),
      };
    case "toggle-check":
      return {
        ...state,
        disabledChecks: state.disabledChecks.includes(action.id)
          ? state.disabledChecks.filter((id) => id !== action.id)
          : [...state.disabledChecks, action.id],
      };
    case "after-upload":
      return {
        ...state,
        defects: state.defects.map((defect) => (defect.id === action.id ? { ...defect, afterUpload: action.file ?? undefined } : defect)),
      };
    case "transition": {
      const current = state.defects.find((defect) => defect.id === action.id);
      if (!current) return state;
      const at = new Date().toISOString();
      if (action.action === "assign" && current.status === "new") {
        return patchDefect(state, action.id, (defect) => ({
          ...defect,
          status: "assigned",
          timeline: [...defect.timeline, { id: `${defect.id}-as-${at}`, at, actor: "سارا محمدی", role: "مدیر ترمینال", kind: "assigned", text: "ارجاع واحد مسئول تأیید شد." }],
        }), "پرونده به واحد مسئول ارجاع شد.");
      }
      if (action.action === "start" && (current.status === "assigned" || current.status === "new")) {
        return patchDefect(state, action.id, (defect) => ({
          ...defect,
          status: "in_progress",
          respondedAt: defect.respondedAt ?? at,
          timeline: [...defect.timeline, { id: `${defect.id}-st-${at}`, at, actor: defect.assignee, role: "کارشناس واحد", kind: "progress", text: "اقدام اصلاحی شروع شد." }],
        }), "شروع اقدام در پرونده ثبت شد.");
      }
      if (action.action === "submit" && (current.status === "in_progress" || current.status === "rejected")) {
        if (!current.correctiveNote || current.correctiveNote.trim().length < 8 || (!current.afterScene && !current.afterUpload)) {
          return { ...state, toasts: [toast("شرح اقدام و تصویر پس از رفع، هر دو برای ارسال تأیید لازم است.", "red"), ...state.toasts] };
        }
        return patchDefect(state, action.id, (defect) => ({
          ...defect,
          status: "pending_approval" satisfies DefectStatus,
          timeline: [...defect.timeline, { id: `${defect.id}-su-${at}`, at, actor: defect.assignee, role: "کارشناس واحد", kind: "submitted", text: "اقدام برای بررسی مدیر ترمینال ارسال شد." }],
        }), "پرونده برای تأیید مدیر ترمینال ارسال شد.", "amber");
      }
      if (action.action === "approve" && current.status === "pending_approval") {
        return patchDefect(state, action.id, (defect) => ({
          ...defect,
          status: "closed",
          closedAt: at,
          timeline: [...defect.timeline, { id: `${defect.id}-ok-${at}`, at, actor: "سارا محمدی", role: "مدیر ترمینال", kind: "approved", text: "رفع نقص در محل تأیید و پرونده بسته شد." }],
        }), "پرونده با تأیید مدیر ترمینال بسته شد.");
      }
      if (action.action === "escalate" && current.status !== "closed" && current.status !== "pending_approval") {
        const at = new Date().toISOString();
        return {
          ...patchDefect(state, action.id, (defect) => ({
            ...defect,
            timeline: [...defect.timeline, { id: `${defect.id}-es-${at}`, at, actor: "سارا محمدی", role: "مدیر ترمینال", kind: "comment", text: "به‌دلیل عدم اقدام در مهلت، پرونده برای مدیر بالادست برجسته شد." }],
          }), "پرونده به مدیر بالادست ارجاع شد.", "amber"),
          notices: [notice({ tone: "amber", title: "ارجاع بالادست", body: current.title, href: `/defects/${current.id}` }), ...state.notices],
        };
      }
      if (action.action === "reject" && current.status === "pending_approval") {
        const reason = action.reason?.trim() ?? "";
        if (reason.length < 8) {
          return { ...state, toasts: [toast("دلیل رد باید روشن و حداقل یک جمله باشد.", "red"), ...state.toasts] };
        }
        return patchDefect(state, action.id, (defect) => ({
          ...defect,
          status: "rejected",
          returns: defect.returns + 1,
          timeline: [...defect.timeline, { id: `${defect.id}-rj-${at}`, at, actor: "سارا محمدی", role: "مدیر ترمینال", kind: "rejected", text: `رفع تأیید نشد: ${reason}` }],
        }), "پرونده برای اصلاح دوباره برگشت.", "amber");
      }
      return state;
    }
    default:
      return state;
  }
}

interface Tims extends State {
  setOffline: (value: boolean) => void;
  dismissToast: (id: string) => void;
  markNotice: (id?: string) => void;
  updateAnswer: (inspectionId: string, itemId: string, patch: Partial<Answer>) => void;
  setLocation: (inspectionId: string, terminalId: string, floorId: string, zoneId: string) => void;
  setNote: (inspectionId: string, note: string) => void;
  setVoice: (inspectionId: string, voice: Attachment | null) => void;
  submitInspection: (inspectionId: string, by: string, note: string) => void;
  syncQueued: () => void;
  revertQueued: (inspectionId: string) => void;
  addInspection: (inspection: Inspection) => void;
  addDefect: (defect: DefectDraft) => void;
  setCorrectiveNote: (id: string, note: string) => void;
  setAfterUpload: (id: string, file: { name: string; url: string } | null) => void;
  toggleCheck: (id: string) => void;
  transition: (id: string, action: "assign" | "start" | "submit" | "approve" | "reject" | "escalate", reason?: string) => void;
}

const TimsContext = createContext<Tims | null>(null);

export function TimsProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const goOnline = () => dispatch({ type: "offline", value: false });
    const goOffline = () => dispatch({ type: "offline", value: true });
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    if (!navigator.onLine) dispatch({ type: "offline", value: true });
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    if (!state.toasts.length) return;
    const timers = state.toasts.map((item) => setTimeout(() => dispatch({ type: "dismiss", id: item.id }), 4600));
    return () => timers.forEach(clearTimeout);
  }, [state.toasts]);

  useEffect(() => {
    if (!state.offline && Object.values(state.submissions).some((submission) => submission.queued)) {
      dispatch({ type: "sync" });
    }
  }, [state.offline, state.submissions]);

  const api = useMemo<Tims>(
    () => ({
      ...state,
      setOffline: (value) => dispatch({ type: "offline", value }),
      dismissToast: (id) => dispatch({ type: "dismiss", id }),
      markNotice: (id) => dispatch({ type: "read-notice", id }),
      updateAnswer: (inspectionId, itemId, patch) => dispatch({ type: "answer", inspectionId, itemId, patch }),
      setLocation: (inspectionId, terminalId, floorId, zoneId) => dispatch({ type: "location", inspectionId, terminalId, floorId, zoneId }),
      setNote: (inspectionId, note) => dispatch({ type: "note", inspectionId, note }),
      setVoice: (inspectionId, voice) => dispatch({ type: "voice", inspectionId, voice }),
      submitInspection: (inspectionId, by, note) => dispatch({ type: "submit", inspectionId, by, note }),
      syncQueued: () => dispatch({ type: "sync" }),
      revertQueued: (inspectionId) => dispatch({ type: "revert", inspectionId }),
      addInspection: (inspection) => dispatch({ type: "add-inspection", inspection }),
      addDefect: (defect) => dispatch({ type: "add-defect", defect }),
      setCorrectiveNote: (id, note) => dispatch({ type: "note-defect", id, note }),
      setAfterUpload: (id, file) => dispatch({ type: "after-upload", id, file }),
      toggleCheck: (id) => dispatch({ type: "toggle-check", id }),
      transition: (id, action, reason) => dispatch({ type: "transition", id, action, reason }),
    }),
    [state],
  );

  return <TimsContext.Provider value={api}>{children}</TimsContext.Provider>;
}

export function useTims() {
  const value = useContext(TimsContext);
  if (!value) throw new Error("useTims must be used inside TimsProvider");
  return value;
}
