import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { CircleHelp, Mail, Phone } from "lucide-react";

export default function Support() {
  const { t } = useLanguage();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold gold-shimmer">{t("Help and support")}</h1>
          <p className="text-muted-foreground mt-2">{t("Support center")}</p>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CircleHelp className="w-5 h-5 text-primary" />
              {t("Support")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              {t(
                "Need help with a booking, payment, or special request? We are here for you."
              )}
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <Button variant="outline" className="justify-start">
                <Phone className="w-4 h-4 mr-2" />
                {t("Call reception")}
              </Button>
              <Button variant="outline" className="justify-start">
                <Mail className="w-4 h-4 mr-2" />
                {t("Send us an email")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
