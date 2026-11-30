"use client";

import { useState, useTransition } from "react";
import type { ActionState } from "../../actions";
import { dismissFixedCostAction } from "../actions";

/** "Não é conta fixa": a detecção errou (ex.: compra que se repetiu por acaso). */
export function DismissFixedCost({ id, name }: { id: string; name: string }) {
  const [state, setState] = useState<ActionState>({});
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        disabled={pending}
        aria-label={`${name} não é conta fixa`}
        onClick={() => startTransition(async () => setState(await dismissFixedCostAction(id)))}
        className="min-h-11 text-[13px] text-accent disabled:opacity-50"
      >
        Não é conta fixa
      </button>
      {state.error ? <span role="alert" className="text-[13px] text-negative">{state.error}</span> : null}
    </div>
  );
}
