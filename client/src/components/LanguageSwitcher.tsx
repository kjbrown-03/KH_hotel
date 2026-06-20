import { Button } from "@/components/ui/button";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { Languages } from "lucide-react";

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  const options: Array<{ value: Language; label: string }> = [
    { value: "fr", label: t("French") },
    { value: "en", label: t("English") },
  ];

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 p-1 backdrop-blur-sm">
      <div className="flex items-center gap-2 px-3 text-sm text-muted-foreground">
        <Languages className="w-4 h-4" />
        <span>{t("Language")}</span>
      </div>
      {options.map(option => (
        <Button
          key={option.value}
          variant={language === option.value ? "default" : "ghost"}
          size="sm"
          onClick={() => setLanguage(option.value)}
          className="rounded-full"
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
