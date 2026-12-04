"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EmptyState, ErrorState, SuccessState } from "@/components/states";
import { Badge, PageHeader, Panel, Progress } from "@/components/ui";
import { floorsOf, locationLabel, TEMPLATES, TERMINALS, zonesOnFloor } from "@/lib/catalog";
import { faNum, formatJalali, INSPECTION_LABEL } from "@/lib/format";
import { isOpen } from "@/lib/metrics";
import { useTims } from "@/lib/store";
import type { Answer, Attachment } from "@/lib/types";

export function InspectionRunner({ id }: { id: string }) {
  const tims = useTims();
  const inspection = tims.inspections.find((item) => item.id === id);
  const [booting, setBooting] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState(inspection?.inspector ?? "");
  const [accepted, setAccepted] = useState(false);
  const first = useRef(true);

  const zoneId = inspection?.zoneId;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setBooting(true);
    const timer = setTimeout(() => setBooting(false), 350);
    return () => clearTimeout(timer);
  }, [zoneId]);

  if (!inspection) {
    return <EmptyState title="این بازدید در برنامه نیست" text="شناسه واردشده در برنامه شیفت پیدا نشد." action={<Link className="btn" href="/inspections">بازگشت به فهرست</Link>} />;
  }
  const visit = inspection;

  const template = (TEMPLATES[visit.templateKey] ?? []).filter((item) => !tims.disabledChecks.includes(`${visit.templateKey}:${item.id}`));
  const answers = tims.answers[visit.id] ?? {};
  const submission = tims.submissions[visit.id];
  const answered = template.filter((item) => answers[item.id]?.status).length;
  const progress = template.length ? Math.round((answered / template.length) * 100) : visit.progress ?? 0;
  const groups = template.reduce<Record<string, typeof template>>((map, item) => {
    map[item.group] = [...(map[item.group] ?? []), item];
    return map;
  }, {});
  const previous = tims.defects.filter((defect) => isOpen(defect) && defect.zoneId === visit.zoneId).slice(0, 4);
  const locked = Boolean(submission);
  const historical = visit.status === "completed" && !submission && answered === 0;

  function setStatus(itemId: string, status: Answer["status"]) {
    if (locked) return;
    tims.updateAnswer(visit.id, itemId, { status });
    setError("");
  }

  function onFile(itemId: string, file: File, kind: Attachment["kind"]) {
    if (file.size > 20 * 1024 * 1024) {
      setError("حجم فایل بیشتر از ۲۰ مگابایت است.");
      return;
    }
    const current = answers[itemId]?.files ?? [];
    tims.updateAnswer(visit.id, itemId, {
      files: [...current, { id: `${itemId}-${file.name}`, name: file.name, kind, url: URL.createObjectURL(file) }],
    });
  }

  function confirmVisit() {
    const missing = template.filter((item) => !answers[item.id]?.status).length;
    if (missing) {
      setError(`${faNum(missing)} شاخص هنوز وضعیت ندارد.`);
      return;
    }
    if (!accepted || name.trim() !== visit.inspector) {
      setError("تأیید الکترونیکی باید با نام بازرس همین بازدید و پذیرش صحت مشاهدات باشد.");
      return;
    }
    tims.submitInspection(visit.id, name.trim(), tims.notes[visit.id] ?? "");
  }

  return (
    <div>
      <PageHeader
        eyebrow={<span className="ltr">{visit.id}</span>}
        title={visit.title}
        lede={`${locationLabel(visit.zoneId)} · ${visit.inspector} · شیفت ${visit.shift}`}
        actions={<Badge tone={visit.status === "completed" ? "green" : visit.status === "queued" ? "amber" : "blue"}>{INSPECTION_LABEL[visit.status]}</Badge>}
      />
      {tims.offline ? <div className="banner banner-amber">ارتباط شبکه قطع است. امتیازها روی دستگاه می‌ماند و پس از اتصال همگام می‌شود.</div> : null}
      {submission?.queued ? <ErrorState title="تأیید هنوز به سرور نرسیده" text="نسخه محلی بازدید آماده است. با برگشت ارتباط، پرونده‌های نقص ساخته می‌شود." action={<button className="btn" type="button" onClick={() => tims.syncQueued()} disabled={tims.offline}>همگام‌سازی</button>} /> : null}
      {submission && !submission.queued ? (
        <SuccessState
          title="بازدید تأیید و ثبت شد"
          text={`${faNum(submission.summary.ok)} مطلوب، ${faNum(submission.summary.defect)} دارای نقص و ${faNum(submission.summary.review)} نیازمند بررسی. زمان تأیید ${formatJalali(submission.at, true)}.`}
          action={submission.defectIds[0] ? <Link className="btn" href={`/defects/${submission.defectIds[0]}`}>اولین پرونده ساخته‌شده</Link> : <Link className="btn btn-ghost" href="/inspections">بازگشت به برنامه</Link>}
        />
      ) : null}
      {submission?.queued ? <button className="btn btn-ghost" type="button" onClick={() => tims.revertQueued(visit.id)}>بازگشت به ویرایش</button> : null}

      <div className="field-layout">
        <div>
          <Panel title="محل بازدید">
            <div className="form-grid">
              <label><span>ترمینال</span>
                <select className="field" disabled={locked} value={visit.terminalId} onChange={(event) => {
                  const floorId = floorsOf(event.target.value)[0]?.id ?? visit.floorId;
                  tims.setLocation(visit.id, event.target.value, floorId, zonesOnFloor(floorId)[0]?.id ?? visit.zoneId);
                }}>{TERMINALS.map((terminal) => <option key={terminal.id} value={terminal.id}>{terminal.name}</option>)}</select>
              </label>
              <label><span>طبقه</span>
                <select className="field" disabled={locked} value={visit.floorId} onChange={(event) => tims.setLocation(visit.id, visit.terminalId, event.target.value, zonesOnFloor(event.target.value)[0]?.id ?? visit.zoneId)}>
                  {floorsOf(visit.terminalId).map((floor) => <option key={floor.id} value={floor.id}>{floor.name}</option>)}
                </select>
              </label>
              <label className="full"><span>محدوده</span>
                <select className="field" disabled={locked} value={visit.zoneId} onChange={(event) => tims.setLocation(visit.id, visit.terminalId, visit.floorId, event.target.value)}>
                  {zonesOnFloor(visit.floorId).map((zone) => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
                </select>
              </label>
            </div>
            <div style={{ marginTop: 10 }}><Progress value={progress} /></div>
            <p className="muted">{faNum(answered)} از {faNum(template.length)} شاخص</p>
          </Panel>
          {historical ? <EmptyState title="ریز شاخص‌ها در بایگانی است" text="برای دیدن تجربه میدانی کامل، بازدید در جریان سالن ترانزیت را باز کنید." action={<Link className="btn" href="/inspections/INS-1405-0412">بازدید فعال شیفت</Link>} /> : null}
          {booting ? (
            <div className="stack" aria-busy="true"><div className="sk sk-panel" /><div className="sk sk-panel" /></div>
          ) : historical ? null : (
            Object.entries(groups).map(([group, items]) => (
              <section key={group} className="check-group">
                <h3>{group}</h3>
                {items.map((item) => {
                  const answer = answers[item.id] ?? { status: null, comment: "", files: [] };
                  return (
                    <article key={item.id} className="check-item">
                      <header>
                        <div>
                          <b>{item.title}</b>
                          <p className="muted">{item.hint}</p>
                        </div>
                        {item.critical ? <Badge tone="red">بحرانی</Badge> : <Badge>{item.owner}</Badge>}
                      </header>
                      <div className="choices">
                        <button type="button" className={`choice ${answer.status === "ok" ? "is-ok" : ""}`} disabled={locked} onClick={() => setStatus(item.id, "ok")}>مطلوب</button>
                        <button type="button" className={`choice ${answer.status === "defect" ? "is-bad" : ""}`} disabled={locked} onClick={() => setStatus(item.id, "defect")}>دارای نقص</button>
                        <button type="button" className={`choice ${answer.status === "review" ? "is-review" : ""}`} disabled={locked} onClick={() => setStatus(item.id, "review")}>نیازمند بررسی</button>
                      </div>
                      {answer.status === "defect" || answer.status === "review" ? (
                        <div className="item-extra">
                          <label><span>توضیح بازرس</span>
                            <textarea className="field" disabled={locked} value={answer.comment} onChange={(event) => tims.updateAnswer(visit.id, item.id, { comment: event.target.value })} />
                          </label>
                          {answer.status === "defect" ? <p className="muted">با تأیید نهایی، برای این شاخص پرونده مستقل ساخته می‌شود.</p> : null}
                          <div className="attach-row">
                            <label className="btn btn-ghost file-btn">تصویر<input disabled={locked} type="file" accept="image/*" capture="environment" onChange={(event) => { const file = event.target.files?.[0]; if (file) onFile(item.id, file, "image"); }} /></label>
                            <label className="btn btn-ghost file-btn">فیلم<input disabled={locked} type="file" accept="video/*" capture="environment" onChange={(event) => { const file = event.target.files?.[0]; if (file) onFile(item.id, file, "video"); }} /></label>
                          </div>
                          <div className="photo-row">
                            {answer.files.map((file) => (
                              <div key={file.id} className="thumb">
                                {file.kind === "video" ? <video src={file.url} controls /> : <img src={file.url} alt={file.name} />}
                                {!locked ? <button type="button" className="btn btn-ghost btn-small" onClick={() => tims.updateAnswer(visit.id, item.id, { files: answer.files.filter((itemFile) => itemFile.id !== file.id) })}>حذف</button> : null}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </section>
            ))
          )}
          {!historical ? <VoiceNote inspectionId={visit.id} locked={locked} /> : null}
        </div>
        <aside className="stack">
          <Panel title="ارتباط و پیشرفت">
            <div className="seg">
              <button type="button" className={!tims.offline ? "is-on" : ""} onClick={() => tims.setOffline(false)}>آنلاین</button>
              <button type="button" className={tims.offline ? "is-on" : ""} onClick={() => tims.setOffline(true)}>ذخیره محلی</button>
            </div>
            <p className="muted">اگر در اتاق تأسیسات پوشش نباشد، وضعیت را روی ذخیره محلی بگذارید.</p>
          </Panel>
          <Panel title="نواقص باز همین محل">
            {previous.length === 0 ? <p className="muted">پرونده بازی برای این محدوده نیست.</p> : previous.map((defect) => (
              <Link key={defect.id} href={`/defects/${defect.id}`} style={{ display: "block", marginBottom: 8 }}>{defect.title}</Link>
            ))}
          </Panel>
          {!historical && !submission ? (
            <Panel title="تأیید الکترونیکی">
              <label><span>جمع‌بندی بازرس</span><textarea className="field" value={tims.notes[visit.id] ?? ""} onChange={(event) => tims.setNote(visit.id, event.target.value)} /></label>
              <label style={{ display: "flex", gap: 8, alignItems: "center", margin: "8px 0" }}>
                <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
                صحت مشاهدات این بازدید را تأیید می‌کنم.
              </label>
              <label><span>نام بازرس</span><input className="field" value={name} onChange={(event) => setName(event.target.value)} /></label>
              {error ? <p className="error-text">{error}</p> : null}
              <button className="btn btn-green btn-block" type="button" style={{ marginTop: 10 }} onClick={confirmVisit}>تأیید و ارسال بازدید</button>
            </Panel>
          ) : null}
          {tims.voices[visit.id] ? <p className="muted">یادداشت صوتی پیوست شد: {tims.voices[visit.id]?.name}</p> : null}
        </aside>
      </div>
      {!historical && !submission ? (
        <div className="field-dock">
          <span>{faNum(progress)}٪</span>
          <button className="btn btn-green" type="button" onClick={confirmVisit}>تأیید بازدید</button>
        </div>
      ) : null}
    </div>
  );
}

function VoiceNote({ inspectionId, locked }: { inspectionId: string; locked: boolean }) {
  const { setVoice, voices } = useTims();
  const [phase, setPhase] = useState<"idle" | "recording" | "error">("idle");
  const [message, setMessage] = useState("");
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => () => recorder.current?.stream.getTracks().forEach((track) => track.stop()), []);

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setPhase("error");
      setMessage("یادداشت صوتی در این مرورگر در دسترس نیست. پس از اتصال میکروفون در نسخه میدانی فعال می‌شود.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const media = new MediaRecorder(stream);
      chunks.current = [];
      media.ondataavailable = (event) => { if (event.data.size) chunks.current.push(event.data); };
      media.onstop = () => {
        const blob = new Blob(chunks.current, { type: media.mimeType || "audio/webm" });
        setVoice(inspectionId, { id: `voice-${inspectionId}`, name: "یادداشت صوتی بازرس", kind: "audio", url: URL.createObjectURL(blob) });
        stream.getTracks().forEach((track) => track.stop());
        setPhase("idle");
      };
      media.start();
      recorder.current = media;
      setSeconds(0);
      setPhase("recording");
      const started = Date.now();
      const timer = window.setInterval(() => {
        const elapsed = Math.round((Date.now() - started) / 1000);
        setSeconds(elapsed);
        if (elapsed >= 30) {
          window.clearInterval(timer);
          media.stop();
        }
      }, 500);
    } catch {
      setPhase("error");
      setMessage("دسترسی میکروفون داده نشد. یادداشت صوتی پیشنهاد توسعه‌ای است و بدون مجوز ضبط نمی‌شود.");
    }
  }

  const saved = voices[inspectionId];
  return (
    <Panel title="یادداشت صوتی" extra={<Badge tone="blue">پیشنهاد توسعه‌ای</Badge>}>
      <p className="muted">برای کار با دستکش در سالن پرسر و صدا، بازرس بتواند توضیح را بگوید. این قابلیت هنوز بخشی از الزام قطعی RFP نیست.</p>
      {saved ? <audio controls src={saved.url} style={{ width: "100%", marginTop: 8 }} /> : null}
      {phase === "recording" ? <p>در حال ضبط · {faNum(seconds)} ثانیه</p> : null}
      {phase === "error" ? <p className="error-text">{message}</p> : null}
      <div className="attach-row" style={{ marginTop: 8 }}>
        {phase === "recording" ? <button className="btn btn-danger" type="button" onClick={() => recorder.current?.stop()}>پایان ضبط</button> : <button className="btn btn-ghost" type="button" disabled={locked} onClick={start}>شروع ضبط</button>}
      </div>
    </Panel>
  );
}
