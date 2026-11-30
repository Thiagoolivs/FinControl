import { cookies } from "next/headers";
import { HideValuesProvider } from "@/components/ui/hide-values";
import { countUnreadAlerts } from "@/lib/alerts/queries";
import { requireUser } from "@/lib/auth/dal";
import { HIDE_VALUES_COOKIE } from "@/lib/preferences";
import { ensureDefaultRules } from "@/lib/rules/default-rules";
import { countReviewQueue } from "@/lib/rules/queue";
import { Suspense } from "react";
import { AppSideNav, AppTabBar } from "./app-nav";
import { Chat } from "./chat";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  // Regras prontas novas (deploy) valem já na próxima tela, sem esperar o sync.
  await ensureDefaultRules(user.id);
  const hidden = (await cookies()).get(HIDE_VALUES_COOKIE)?.value === "1";
  const [reviewCount, alertCount] = await Promise.all([countReviewQueue(user.id), countUnreadAlerts(user.id)]);
  return (
    <HideValuesProvider initialHidden={hidden}>
      <div className="mx-auto flex w-full max-w-[1040px] flex-1 justify-center gap-12 lg:px-8">
        <aside className="hidden shrink-0 pt-[calc(env(safe-area-inset-top)+72px)] lg:block">
          <AppSideNav reviewCount={reviewCount} alertCount={alertCount} />
        </aside>
        <div className="flex w-full max-w-[720px] flex-1 flex-col pb-[calc(env(safe-area-inset-bottom)+88px)] lg:pb-16">
          {children}
        </div>
        <AppTabBar reviewCount={reviewCount} alertCount={alertCount} />
        <Suspense>
          <Chat />
        </Suspense>
      </div>
    </HideValuesProvider>
  );
}
