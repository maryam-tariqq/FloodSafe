"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const Ctx = createContext(() => Promise.resolve(false));
// const ask = useConfirm();  then:  if (!(await ask({ title, message, confirm }))) return;
export const useConfirm = () => useContext(Ctx);

export function ConfirmProvider({ children }) {
  const [d, setD] = useState(null);
  const done = useRef(null);

  const ask = useCallback(
    (o) =>
      new Promise((resolve) => {
        done.current = resolve;
        setD(typeof o === "string" ? { message: o } : o);
      }),
    [],
  );
  const close = (v) => {
    done.current?.(v);
    done.current = null;
    setD(null);
  };

  useEffect(() => {
    if (!d) return;
    const k = (e) => e.key === "Escape" && close(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [d]);

  return (
    <Ctx.Provider value={ask}>
      {children}
      {d && (
        <div className="cf-back" onClick={() => close(false)}>
          <div
            className="cf-box"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>{d.title || "Are you sure?"}</h4>
            {d.message && <p>{d.message}</p>}
            <div className="cf-actions">
              <button className="g" onClick={() => close(false)}>
                {d.cancel || "Cancel"}
              </button>
              <button autoFocus onClick={() => close(true)}>
                {d.confirm || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
