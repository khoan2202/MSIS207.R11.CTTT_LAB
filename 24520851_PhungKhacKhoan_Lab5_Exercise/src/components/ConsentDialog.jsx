import { useEffect, useRef, useSyncExternalStore } from "react";
import { ShieldAlert } from "lucide-react";
import { readConsent, settleConsent, subscribeConsent } from "../agent/consent.js";
import styles from "./ConsentDialog.module.css";

export default function ConsentDialog() {
  const request = useSyncExternalStore(subscribeConsent, readConsent);
  return request ? <Dialog key={request.id} request={request} /> : null;
}

function Dialog({ request }) {
  const ref = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    ref.current.showModal();
    return () => opener?.focus?.();
  }, []);

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby="consent-title" onCancel={(e) => { e.preventDefault(); settleConsent(request.id, false); }}>
      <h2 id="consent-title"><ShieldAlert aria-hidden="true" /> {request.reason}</h2>
      {/* Nội dung do agent đưa vào luôn hiện dạng chữ thuần, không render HTML. */}
      <dl>
        {Object.entries(request.details).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{String(v)}</dd></div>)}
      </dl>
      <p className="muted">Nội dung này do agent tạo. Chỉ đồng ý nếu đúng ý bạn.</p>
      <div className={styles.actions}>
        {/* Focus mặc định ở nút Từ chối để lỡ bấm Enter không gửi nhầm. */}
        <button type="button" className="secondary" autoFocus onClick={() => settleConsent(request.id, false)}>Từ chối</button>
        <button type="button" onClick={() => settleConsent(request.id, true)}>Đồng ý</button>
      </div>
    </dialog>
  );
}
