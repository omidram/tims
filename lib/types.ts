export type Priority = "critical" | "high" | "medium" | "low";

export type DefectStatus =
  | "new"
  | "assigned"
  | "in_progress"
  | "pending_approval"
  | "rejected"
  | "closed";

export type InspectionStatus = "scheduled" | "in_progress" | "completed" | "queued";

export type SceneId =
  | "lighting-dim"
  | "lighting-ok"
  | "belt-stop"
  | "belt-run"
  | "exit-block"
  | "exit-clear"
  | "lights-out"
  | "lights-on"
  | "fire-panel"
  | "chair"
  | "chair-ok"
  | "escalator"
  | "fids"
  | "restroom"
  | "leak"
  | "leak-fixed"
  | "sign"
  | "hvac";

export type TimelineKind =
  | "created"
  | "assigned"
  | "progress"
  | "evidence"
  | "submitted"
  | "rejected"
  | "approved"
  | "comment";

export interface TimelineEvent {
  id: string;
  at: string;
  actor: string;
  role: string;
  kind: TimelineKind;
  text: string;
}

export interface Defect {
  id: string;
  title: string;
  description: string;
  terminalId: string;
  floorId: string;
  zoneId: string;
  equipmentId?: string;
  domain: string;
  priority: Priority;
  status: DefectStatus;
  department: string;
  contractor: string;
  assignee: string;
  collaborator?: string;
  reporter: string;
  openedAt: string;
  dueAt: string;
  respondedAt?: string;
  closedAt?: string;
  repeatCount: number;
  returns: number;
  mapX: number;
  mapY: number;
  beforeScene?: SceneId;
  afterScene?: SceneId;
  beforeCaption?: string;
  afterCaption?: string;
  correctiveNote?: string;
  afterUpload?: { name: string; url: string };
  timeline: TimelineEvent[];
}

export interface Inspection {
  id: string;
  title: string;
  templateKey: string;
  domain: string;
  terminalId: string;
  floorId: string;
  zoneId: string;
  inspector: string;
  shift: "صبح" | "عصر" | "شب";
  scheduledAt: string;
  status: InspectionStatus;
  progress?: number;
}

export interface Attachment {
  id: string;
  name: string;
  kind: "image" | "video" | "audio";
  url: string;
}

export interface Answer {
  status: "ok" | "defect" | "review" | null;
  comment: string;
  files: Attachment[];
}

export interface Submission {
  at: string;
  by: string;
  note: string;
  queued: boolean;
  summary: { ok: number; defect: number; review: number };
  defectIds: string[];
}

export interface Notice {
  id: string;
  unread: boolean;
  tone: "red" | "amber" | "blue";
  title: string;
  body: string;
  href: string;
  at: string;
}

export interface CheckItem {
  id: string;
  group: string;
  title: string;
  hint: string;
  weight: number;
  owner: string;
  critical?: boolean;
}

export interface Terminal {
  id: string;
  name: string;
  code: string;
  role: string;
}

export interface Floor {
  id: string;
  terminalId: string;
  name: string;
  level: string;
}

export type ZoneTone =
  | "pier"
  | "lounge"
  | "vip"
  | "cip"
  | "emergency"
  | "hotel"
  | "passport"
  | "hall"
  | "walk"
  | "visa"
  | "transfer"
  | "retail"
  | "airline"
  | "customs"
  | "service";

export interface Zone {
  id: string;
  terminalId: string;
  floorId: string;
  name: string;
  hint: string;
  x: number;
  y: number;
  w: number;
  h: number;
  criticalArea?: boolean;
  tone?: ZoneTone;
}

export interface Equipment {
  id: string;
  name: string;
  code: string;
  zoneId: string;
  kind: "fids" | "escalator" | "baggage" | "fire" | "hvac" | "audio" | "kiosk" | "lift";
  x: number;
  y: number;
}

export interface Toast {
  id: string;
  tone: "green" | "red" | "amber" | "blue";
  text: string;
}
