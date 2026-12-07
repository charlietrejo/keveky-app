import { Wordmark } from "@/components/Wordmark";
import { QuickControls } from "@/components/QuickControls";
import { AuthGate } from "@/components/AuthGate";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <div className="flex min-h-dvh flex-col bg-canvas">
        <header className="safe-top">
          <div className="container-page flex h-14 items-center justify-between gap-4 md:h-18">
            <Wordmark />
            <QuickControls />
          </div>
        </header>
        <main className="container-page flex flex-1 flex-col justify-center pb-16 pt-4">
          {children}
        </main>
      </div>
    </AuthGate>
  );
}
