import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { Heart } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useFavoriteRooms } from "@/hooks/useFavoriteRooms";
import { formatPriceXaf, DEFAULT_ROOM_IMAGE } from "@/lib/hotel";
import { Skeleton } from "@/components/ui/skeleton";

export default function Favorites() {
  const { t } = useLanguage();
  const { favoriteRoomIds, toggleFavorite } = useFavoriteRooms();
  const { data: rooms, isLoading } = trpc.rooms.list.useQuery();

  const favoriteRooms =
    rooms?.filter(room => favoriteRoomIds.includes(room.id)) ?? [];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold gold-shimmer">{t("Favorites")}</h1>
          <p className="text-muted-foreground mt-2">{t("Favorite rooms")}</p>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              {t("Favorites")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {isLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2].map(index => (
                  <Skeleton key={index} className="h-64 w-full" />
                ))}
              </div>
            ) : favoriteRooms.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {favoriteRooms.map(room => (
                  <Card
                    key={room.id}
                    className="bg-background border-border overflow-hidden"
                  >
                    <img
                      src={room.photos[0] || DEFAULT_ROOM_IMAGE}
                      alt={room.name}
                      className="h-48 w-full object-cover"
                    />
                    <CardContent className="space-y-4 pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-semibold">{room.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {room.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(room.id)}
                          className="rounded-full border border-border p-2 text-primary"
                          aria-label="Remove favorite"
                        >
                          <Heart className="h-4 w-4 fill-primary" />
                        </button>
                      </div>
                      <p className="font-semibold text-primary">
                        {formatPriceXaf(room.pricePerNight)}{" "}
                        {t("per night short")}
                      </p>
                      <Button asChild className="w-full">
                        <Link href={`/book/${room.id}`}>{t("Book now")}</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <>
                <p className="text-muted-foreground">
                  {t("Save rooms you love to find them quickly later.")}
                </p>
                <Button asChild>
                  <Link href="/rooms">{t("Discover rooms")}</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
