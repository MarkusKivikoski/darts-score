import DartsTracker from "@/app/_components/DartsTracker";
import LanguageProvider from "@/shared/i18n/LanguageProvider";

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <LanguageProvider>
        <DartsTracker />
      </LanguageProvider>
    </div>
  );
}
