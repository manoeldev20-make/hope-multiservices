import { CircleAlert, CircleCheck } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Button, Modal } from "./ui";

const ToastContext = createContext(() => {});
const ConfirmContext = createContext(async () => false);
export const useToast = () => useContext(ToastContext);
/** const ok = await confirm({ title, text, action, danger }) */
export const useConfirm = () => useContext(ConfirmContext);

export function FeedbackProvider({ children }) {
  const [message, setMessage] = useState(null);
  const [question, setQuestion] = useState(null);
  const box = useRef(null);

  const toast = useCallback((text, tone = "ok") => setMessage({ text, tone, key: Date.now() }), []);
  const confirm = useCallback((options) => new Promise((resolve) => setQuestion({ ...options, resolve })), []);
  const answer = (value) => {
    question.resolve(value);
    setQuestion(null);
  };

  useEffect(() => {
    const el = box.current;
    if (!message) return;
    // popover : reste visible au-dessus d'une fenêtre ouverte
    if (el.matches(":popover-open")) el.hidePopover();
    el.showPopover();
    const timer = setTimeout(() => el.hidePopover(), message.tone === "error" ? 7000 : 3500);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <ToastContext value={toast}>
      <ConfirmContext value={confirm}>
        {children}
        {question && (
          <Modal title={question.title} onClose={() => answer(false)} size="sm">
            <p className="leading-relaxed text-muted">{question.text}</p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={() => answer(false)}>Annuler</Button>
              <Button variant={question.danger ? "danger" : "primary"} onClick={() => answer(true)}>{question.action}</Button>
            </div>
          </Modal>
        )}
        <div ref={box} popover="manual" role="status" className="fixed inset-x-4 top-auto bottom-5 mx-auto in-[body:has(.publish-bar)]:bottom-28 w-fit max-w-[min(32rem,calc(100vw-2rem))] rounded-xl bg-ink px-4 py-3 text-white shadow-xl">
          {message && (
            <p key={message.key} className="flex items-start gap-2.5">
              {message.tone === "error" ? <CircleAlert className="mt-0.5 size-4 shrink-0 text-[#ffb4a8]" /> : <CircleCheck className="mt-0.5 size-4 shrink-0 text-gold" />}
              {message.text}
            </p>
          )}
        </div>
      </ConfirmContext>
    </ToastContext>
  );
}
