import { useState, useCallback, useRef } from "react";

/** Thông báo nhỏ góc màn hình. Dùng kèm <Toast toast={toast} />. */
export function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const show = useCallback((message, tone = "success") => {
    clearTimeout(timer.current);
    setToast({ message, tone, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);
  return [toast, show];
}
