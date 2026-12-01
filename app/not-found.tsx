import Link from "next/link";

export default function NotFound() {
  return (
    <div className="state empty-state">
      <strong>این مسیر در سامانه تعریف نشده است</strong>
      <p>صفحه درخواستی بخشی از میز کار بازرسی ترمینال نیست.</p>
      <Link className="btn" href="/">
        بازگشت به داشبورد شیفت
      </Link>
    </div>
  );
}
