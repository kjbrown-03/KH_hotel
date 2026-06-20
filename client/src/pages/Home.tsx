import { useAuth } from "@/_core/hooks/useAuth";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useLanguage } from "@/contexts/LanguageContext";
import { hotelContact } from "@/lib/hotel";
import { Link } from "wouter";
import {
  Calendar,
  Crown,
  Dumbbell,
  Sparkles,
  Users,
  Wine,
} from "lucide-react";

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const { t } = useLanguage();

  const features = [
    { icon: Crown, title: "Accueil VIP", desc: "Conciergerie 24h/24 pour vos sejours a Douala et Yaounde" },
    { icon: Wine, title: "Cuisine camerounaise & internationale", desc: "Une table raffinee inspiree des saveurs locales" },
    { icon: Dumbbell, title: "Spa & detente", desc: "Des espaces bien-etre pensés pour les voyageurs d'affaires et de loisir" },
    { icon: Sparkles, title: "Design tropical chic", desc: "Bois chaleureux, textures africaines et lignes contemporaines" },
    { icon: Calendar, title: "Evenements prives", desc: "Salles elegantes pour receptions, conferences et mariages" },
    { icon: Users, title: "Hospitalite camerounaise", desc: "Une experience attentionnee, chaleureuse et personnalisee" },
  ];

  const gallery = [
    { src: "/images/room-1.jpg", title: "Suite Akwa" },
    { src: "/images/room-2.jpg", title: "Suite Bonanjo" },
    { src: "/images/room-3.jpg", title: "Chambre Executive Douala" },
    { src: "/images/exterior.jpg", title: "Facade tropicale" },
    { src: "/images/lobby.jpg", title: "Lobby inspire du Cameroun" },
    { src: "/images/hero.jpg", title: "Salon signature KH Hotel" },
  ];

  return (
    <div className="min-h-screen">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <Link href="/">
              <h1 className="text-3xl font-bold gold-shimmer cursor-pointer">KH HOTEL</h1>
            </Link>
            <div className="flex items-center gap-4 flex-wrap justify-end">
              {!isAuthenticated && <LanguageSwitcher />}
              <Link href="/rooms" className="text-foreground hover:text-primary transition-colors">
                {t("Rooms")}
              </Link>
              {isAuthenticated ? (
                <Link href={user?.role === "admin" ? "/admin" : "/dashboard"}>
                  <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                    {user?.role === "admin" ? t("Admin") : t("My Bookings")}
                  </Button>
                </Link>
              ) : (
                <Button asChild variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <a href={getLoginUrl()}>{t("Sign In")}</a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero.jpg"
            alt="KH Hotel Luxury"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background"></div>
        </div>

        <div className="relative z-10 text-center px-6 art-deco-corner py-20">
          <div className="mb-8">
            <div className="inline-block">
              <h2 className="text-7xl md:text-9xl font-bold mb-4 text-luxury gold-shimmer">
                KH HOTEL
              </h2>
              <div className="h-1 bg-gradient-to-r from-transparent via-primary to-transparent"></div>
            </div>
          </div>
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto font-light tracking-wide">
            Un refuge premium au Cameroun, entre energie urbaine, design chaleureux et hospitalite locale.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/rooms">
              <span>
                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 py-6">
                  {t("Explore Rooms")}
                </Button>
              </span>
            </Link>
            {!isAuthenticated && (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground text-lg px-8 py-6"
              >
                <a href={getLoginUrl()}>{t("Book Now")}</a>
              </Button>
            )}
          </div>
        </div>

        <div className="absolute top-20 left-10 w-20 h-20 border-t-2 border-l-2 border-primary opacity-50"></div>
        <div className="absolute bottom-20 right-10 w-20 h-20 border-b-2 border-r-2 border-primary opacity-50"></div>
      </section>

      <section className="py-24 bg-card">
        <div className="container">
          <div className="text-center mb-16">
            <h3 className="text-5xl font-bold mb-4 text-luxury">{t("Unparalleled Luxury")}</h3>
            <div className="w-32 h-1 bg-primary mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="p-8 bg-background border border-border hover:border-primary transition-all duration-300 group"
              >
                <feature.icon className="w-12 h-12 text-primary mb-4 group-hover:scale-110 transition-transform" />
                <h4 className="text-2xl font-bold mb-2">{feature.title}</h4>
                <p className="text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="container">
          <div className="text-center mb-16">
            <h3 className="text-5xl font-bold mb-4 text-luxury">{t("A Visual Journey")}</h3>
            <div className="w-32 h-1 bg-primary mx-auto mb-6"></div>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {t(
                "Every corner of KH Hotel tells a story of sophistication and grandeur"
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gallery.map((img, idx) => (
              <div key={idx} className="relative group overflow-hidden aspect-square">
                <img
                  src={img.src}
                  alt={img.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                  <h4 className="text-2xl font-bold text-primary">{img.title}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-card relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent"></div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent"></div>
        </div>

        <div className="container text-center relative z-10">
          <h3 className="text-5xl md:text-6xl font-bold mb-6 text-luxury gold-shimmer">
            {t("Your Luxury Awaits")}
          </h3>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            {t(
              "Book your stay at KH Hotel and immerse yourself in an experience that transcends time"
            )}
          </p>
          <Link href="/rooms">
            <span>
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-12 py-6">
                {t("Reserve Your Suite")}
              </Button>
            </span>
          </Link>
        </div>
      </section>

      <footer className="py-12 border-t border-border">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="text-2xl font-bold mb-4 gold-shimmer">KH HOTEL</h4>
              <p className="text-muted-foreground">
                Hotel lifestyle inspire des plus belles adresses de Douala et Yaounde.
              </p>
            </div>
            <div>
              <h5 className="font-bold mb-4 text-primary">{t("Quick Links")}</h5>
              <div className="space-y-2">
                <Link href="/rooms" className="block text-muted-foreground hover:text-primary transition-colors">
                  {t("Rooms & Suites")}
                </Link>
                {isAuthenticated && (
                  <Link href="/dashboard" className="block text-muted-foreground hover:text-primary transition-colors">
                    {t("My Bookings")}
                  </Link>
                )}
              </div>
            </div>
            <div>
              <h5 className="font-bold mb-4 text-primary">{t("Contact")}</h5>
              <p className="text-muted-foreground">
                {hotelContact.addressLine1}
                <br />
                {hotelContact.addressLine2}
                <br />
                {hotelContact.phone}
              </p>
            </div>
          </div>
          <div className="text-center text-muted-foreground border-t border-border pt-8">
            <p>&copy; 2026 KH Hotel. {t("All rights reserved.")}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
