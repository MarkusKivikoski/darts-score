import DartsTracker from "@/components/DartsTracker";

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <DartsTracker
        intro={
          <header className="mb-8 max-w-2xl">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              🎯 Darts Score Tracker
            </h1>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              Score an X01 game throw by throw. Pick your players, choose the
              finishing rule, and let it handle busts, checkouts and the running
              total.
            </p>
          </header>
        }
      />
    </div>
  );
}
