import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { History } from "lucide-react";
import { Link } from "wouter";

export default function RecentlyViewed() {
  const { t } = useLanguage();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold gold-shimmer">{t("Recently viewed")}</h1>
          <p className="text-muted-foreground mt-2">{t("Recently viewed rooms")}</p>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-primary" />
              {t("Recently viewed")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              {t("Your recently viewed rooms will appear here as you explore the hotel.")}
            </p>
            <Button asChild>
              <Link href="/rooms">{t("Discover rooms")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
