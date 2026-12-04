"use client";

import Link from "next/link";
import { useState } from "react";
import { Capture } from "@/components/capture";
import { EmptyState, SuccessState } from "@/components/states";
import { Badge, Modal, PageHeader, Panel } from "@/components/ui";
import { locationLabel, zoneById } from "@/lib/catalog";
import { faNum, formatJalali, formatRelative, PRIORITY_LABEL, priorityTone, slaView, STATUS_LABEL, statusTone } from "@/lib/format";
import { useTims } from "@/lib/store";
import { useNow } from "@/lib/use-now";
import type { DefectStatus } from "@/lib/types";

const FLOW: DefectStatus[] = ["new", "assigned", "in_progress", "pending_approval", "closed"];

export function DefectDetail({ id }: { id: string }) {
  const { defects, transition, setCorrectiveNote, setAfterUpload } = useTims();
  const defect = defects.find((item) => item.id === id);
  const now = useNow();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  if (!defect) {
    return <EmptyState title="پرونده پیدا نشد" text="این شناسه در پرونده‌های جاری و بایگانی نیست." action={<Link className="btn" href="/defects">بازگشت به میز کار</Link>} />;
  }

  const sla = slaView(defect.dueAt, now, defect.closedAt);
  const zone = zoneById(defect.zoneId);
  const step = defect.status === "rejected" ? 2 : FLOW.indexOf(defect.status);
  const canSubmit = defect.status === "in_progress" || defect.status === "rejected";

  function sendForApproval() {
    transition(defect!.id, "submit");
  }

  function reject() {
    if (reason.trim().length < 8) {
      setReasonError("دلیل رد را بنویسید تا واحد مسئول بداند چه چیزی باقی مانده است.");
      return;
    }
    transition(defect!.id, "reject", reason.trim());
    setRejectOpen(false);
    setReason("");
    setReasonError("");
  }

  return (
    <div>
      <PageHeader
        eyebrow={<span className="ltr">{defect.id}</span>}
        title={defect.title}
        lede={locationLabel(defect.zoneId)}
        actions={
          <>
            <Badge tone={priorityTone(defect.priority)}>{PRIORITY_LABEL[defect.priority]}</Badge>
            <Badge tone={statusTone(defect.status)}>{STATUS_LABEL[defect.status]}</Badge>
            <Badge tone={sla.tone}>{sla.text}</Badge>
          </>
        }
      />
      {defect.repeatCount > 1 ? <div className="banner banner-amber">نقص تکرارشونده: مورد {faNum(defect.repeatCount)} در همین محل یا ردیف تجهیز.</div> : null}
      {defect.status === "closed" ? <SuccessState title="پرونده بسته است" text={`تأیید نهایی ${defect.closedAt ? formatJalali(defect.closedAt, true) : ""}. تاریخچه برای ممیزی باقی می‌ماند.`} /> : null}
      <div className="stepper">
        {["ثبت", "ارجاع", "اقدام", "بررسی مدیر", "بستن"].map((label, index) => (
          <span key={label} className={`step ${index < step ? "is-done" : ""} ${index === step ? "is-now" : ""}`}>{label}</span>
        ))}
      </div>
      {defect.status === "rejected" ? <div className="banner banner-red">آخرین رفع تأیید نشد و پرونده به اقدام برگشته است.</div> : null}
      <div className="split">
        <div className="stack">
          <Panel title="شرح">
            <p>{defect.description}</p>
          </Panel>
          <Panel title="مقایسه قبل و بعد">
            <div className="compare">
              {defect.beforeScene ? (
                <Capture scene={defect.beforeScene} caption={defect.beforeCaption ?? "پیش از اقدام"} time={formatJalali(defect.openedAt, true)} author={defect.reporter} />
              ) : <EmptyState title="تصویر اولیه نیست" text="برای پرونده‌های بایگانی قدیمی، تصویر میدانی در این نما نیست." />}
              {defect.afterUpload ? (
                <Capture imageUrl={defect.afterUpload.url} caption="تصویر پس از اقدام" time={formatJalali(now, true)} author={defect.assignee} />
              ) : defect.afterScene ? (
                <Capture scene={defect.afterScene} caption={defect.afterCaption ?? "پس از اقدام"} time={defect.closedAt ? formatJalali(defect.closedAt, true) : "پس از اقدام"} author={defect.assignee} />
              ) : (
                <EmptyState title="تصویر پس از رفع ثبت نشده" text="واحد مسئول باید پیش از درخواست تأیید، تصویر اقدام را پیوست کند." action={canSubmit ? <label className="btn btn-ghost file-btn">بارگذاری تصویر<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) setAfterUpload(defect.id, { name: file.name, url: URL.createObjectURL(file) }); }} /></label> : null} />
              )}
            </div>
          </Panel>
          {defect.status !== "closed" ? (
            <Panel title="اقدام اصلاحی">
              <label><span>شرح کار انجام‌شده</span>
                <textarea className="field" value={defect.correctiveNote ?? ""} onChange={(event) => setCorrectiveNote(defect.id, event.target.value)} placeholder="چه کاری انجام شد و نتیجه چه بود؟" />
              </label>
              <p className="muted">اعلام واحد مسئول به‌تنهایی پرونده را نمی‌بندد.</p>
            </Panel>
          ) : defect.correctiveNote ? <Panel title="اقدام ثبت‌شده"><p>{defect.correctiveNote}</p></Panel> : null}
          <Panel title="تاریخچه پرونده">
            <ol className="timeline">
              {[...defect.timeline].sort((a, b) => +new Date(a.at) - +new Date(b.at)).map((item) => (
                <li key={item.id}>
                  <i />
                  <div>
                    <b>{item.actor}</b> <span className="muted">{item.role} · {formatRelative(item.at, now)}</span>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <aside className="stack">
          <Panel title="شناسنامه">
            <dl className="facts">
              <div><dt>محل</dt><dd>{zone.name}</dd></div>
              <div><dt>حوزه</dt><dd>{defect.domain}</dd></div>
              <div><dt>واحد مسئول</dt><dd>{defect.department}</dd></div>
              <div><dt>پیمانکار</dt><dd>{defect.contractor}</dd></div>
              <div><dt>پاسخگو</dt><dd>{defect.assignee}</dd></div>
              {defect.collaborator ? <div><dt>واحد همکار</dt><dd>{defect.collaborator}</dd></div> : null}
              <div><dt>ثبت‌کننده</dt><dd>{defect.reporter}</dd></div>
              <div><dt>ثبت</dt><dd>{formatJalali(defect.openedAt, true)}</dd></div>
              <div><dt>مهلت</dt><dd>{formatJalali(defect.dueAt, true)}</dd></div>
              <div><dt>برگشت تأیید</dt><dd>{faNum(defect.returns)}</dd></div>
            </dl>
            <Link className="btn btn-ghost btn-block" href={`/map?terminal=${defect.terminalId}&zone=${defect.zoneId}&defect=${defect.id}`} style={{ marginTop: 12 }}>نمایش روی نقشه</Link>
          </Panel>
          <Panel title="اقدام مجاز">
            {defect.status === "new" ? <button className="btn btn-block" type="button" onClick={() => transition(defect.id, "assign")}>تأیید ارجاع</button> : null}
            {defect.status === "assigned" || defect.status === "new" ? <button className="btn btn-block" type="button" onClick={() => transition(defect.id, "start")}>شروع اقدام واحد</button> : null}
            {canSubmit ? <button className="btn btn-block" type="button" onClick={sendForApproval}>ارسال برای تأیید مدیر ترمینال</button> : null}
            {defect.status === "pending_approval" ? (
              <>
                <button className="btn btn-green btn-block" type="button" onClick={() => setApproveOpen(true)}>تأیید و بستن</button>
                <button className="btn btn-danger btn-block" type="button" onClick={() => setRejectOpen(true)}>رد رفع</button>
              </>
            ) : null}
            {defect.status !== "closed" && defect.status !== "pending_approval" ? <button className="btn btn-ghost btn-block" type="button" onClick={() => transition(defect.id, "escalate")}>ارجاع به مدیر بالادست</button> : null}
            {defect.status === "closed" ? <p className="muted">پرونده بسته است و فقط سابقه آن قابل مشاهده است.</p> : null}
            <p className="muted">شروع و ارسال، کار واحد مسئول است. بستن فقط با تأیید مدیر ترمینال انجام می‌شود. ارجاع بالادست وقتی است که واحد در مهلت اقدام نکرده باشد.</p>
          </Panel>
        </aside>
      </div>
      <Modal open={approveOpen} title="تأیید نهایی رفع" onClose={() => setApproveOpen(false)} footer={<><button className="btn btn-green" type="button" onClick={() => { transition(defect.id, "approve"); setApproveOpen(false); }}>بستن پرونده</button><button className="btn btn-ghost" type="button" onClick={() => setApproveOpen(false)}>انصراف</button></>}>
        <p>با این تأیید، رفع نقص را شخصاً پذیرفته‌اید. اعلام پیمانکار یا واحد مسئول کافی نیست.</p>
      </Modal>
      <Modal open={rejectOpen} title="رد رفع نقص" onClose={() => setRejectOpen(false)} footer={<><button className="btn btn-danger" type="button" onClick={reject}>برگشت برای اصلاح</button><button className="btn btn-ghost" type="button" onClick={() => setRejectOpen(false)}>انصراف</button></>}>
        <label><span>دلیل رد</span><textarea className="field" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="مثلاً تابلو هنوز روی باتری چشمک می‌زند." /></label>
        {reasonError ? <p className="error-text">{reasonError}</p> : null}
      </Modal>
    </div>
  );
}
