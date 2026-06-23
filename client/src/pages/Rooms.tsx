import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "wouter";
import {
  ArrowLeft,
  Ban,
  Bed,
  CalendarX,
  Heart,
  Maximize,
  Sparkles,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format, isAfter, isBefore, startOfDay } from "date-fns";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { formatPriceXaf, DEFAULT_ROOM_IMAGE } from "@/lib/hotel";
import { useFavoriteRooms } from "@/hooks/useFavoriteRooms";
import { useDateRange } from "@/hooks/useDateRange";

export default function Rooms() {
  const { isAuthenticated } = useAuth();
  const { t, dateLocale } = useLanguage();
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>("all");
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const [availableRoomIds, setAvailableRoomIds] = useState<Set<number> | null>(
    null
  );
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const { isFavorite, toggleFavorite } = useFavoriteRooms();

  const onDatesChange = () => {
    setAvailabilityChecked(false);
    setAvailableRoomIds(null);
  };
  const {
    checkIn,
    checkOut,
    handleCheckInSelect: baseCheckInSelect,
    handleCheckOutSelect: baseCheckOutSelect,
    resetDates,
  } = useDateRange({ onDatesChange });

  const { data: allRooms, isLoading } = trpc.rooms.list.useQuery();

  const availabilityQuery = trpc.rooms.checkAvailability.useQuery(
    {
      checkIn: checkIn || new Date(),
      checkOut: checkOut || new Date(Date.now() + 86400000),
      roomType: roomTypeFilter !== "all" ? (roomTypeFilter as any) : undefined,
    },
    {
      enabled: false,
    }
  );

  const handleCheckAvailability = async () => {
    if (!checkIn || !checkOut) {
      toast.error(t("Please select check-in and check-out dates"));
      return;
    }

    if (!isAfter(checkOut, checkIn)) {
      toast.error(t("Check-out date must be after check-in date"));
      return;
    }

    setIsCheckingAvailability(true);

    try {
      const result = await availabilityQuery.refetch();
      if (result.data) {
        const ids = new Set(result.data.map(room => room.id));
        setAvailableRoomIds(ids);
        setAvailabilityChecked(true);
        toast.success(`${result.data.length} ${t("available room(s) found")}`);
      }
    } catch {
      toast.error(t("Error while checking availability"));
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const handleShowAllRooms = () => {
    setAvailabilityChecked(false);
    setAvailableRoomIds(null);
    resetDates();
  };

  const handleCheckInSelect = (date: Date | undefined) => {
    baseCheckInSelect(date);
  };

  const handleCheckOutSelect = (date: Date | undefined) => {
    if (!baseCheckOutSelect(date)) {
      toast.error(t("Check-out date must be after check-in date"));
    }
  };

  const filteredRooms = allRooms?.filter(
    room => roomTypeFilter === "all" || room.roomType === roomTypeFilter
  );

  const isRoomAvailable = (roomId: number) => {
    if (!availabilityChecked || availableRoomIds === null) return true;
    return availableRoomIds.has(roomId);
  };

  const roomTypeLabels: Record<string, string> = {
    deluxe: "Deluxe",
    suite: "Suite",
    presidential: "Presidential",
    penthouse: "Penthouse",
  };

  const today = startOfDay(new Date());

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container py-6">
          <div className="flex items-center gap-4 mb-4">
            <Button asChild variant="ghost" size="icon">
              <Link href="/">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <h1 className="text-4xl font-bold gold-shimmer">
              {t("Our Suites")}
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            {t("Discover your perfect sanctuary of luxury and comfort")}
          </p>
        </div>
      </header>

      <section className="bg-card border-b border-border py-8">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-primary">
                {t("Arrival")}
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left"
                  >
                    {checkIn
                      ? format(checkIn, "dd/MM/yyyy", { locale: dateLocale })
                      : t("Select a date")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-popover" align="start">
                  <Calendar
                    mode="single"
                    selected={checkIn}
                    onSelect={handleCheckInSelect}
                    disabled={date => isBefore(startOfDay(date), today)}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-primary">
                {t("Departure")}
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left"
                  >
                    {checkOut
                      ? format(checkOut, "dd/MM/yyyy", { locale: dateLocale })
                      : t("Select a date")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-popover" align="start">
                  <Calendar
                    mode="single"
                    selected={checkOut}
                    onSelect={handleCheckOutSelect}
                    disabled={date => {
                      if (isBefore(startOfDay(date), today)) return true;
                      if (checkIn && !isAfter(date, checkIn)) return true;
                      return false;
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-primary">
                {t("Room type")}
              </label>
              <Select
                value={roomTypeFilter}
                onValueChange={value => {
                  setRoomTypeFilter(value);
                  setAvailabilityChecked(false);
                  setAvailableRoomIds(null);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("All room types")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("All room types")}</SelectItem>
                  <SelectItem value="deluxe">{t("Deluxe")}</SelectItem>
                  <SelectItem value="suite">{t("Suite")}</SelectItem>
                  <SelectItem value="presidential">
                    {t("Presidential")}
                  </SelectItem>
                  <SelectItem value="penthouse">{t("Penthouse")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleCheckAvailability}
                disabled={!checkIn || !checkOut || isCheckingAvailability}
              >
                {isCheckingAvailability
                  ? t("Checking...")
                  : t("Check availability")}
              </Button>
            </div>
          </div>

          {availabilityChecked && (
            <div className="mt-4 flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-primary"></div>
                  <span>{t("Available")}</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-muted"></div>
                  <span>{t("Unavailable")}</span>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={handleShowAllRooms}
                className="text-primary hover:text-primary/80 text-sm h-8"
              >
                <X className="w-4 h-4 mr-1" />
                {t("View all rooms")}
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <Card key={i} className="bg-card border-border">
                  <Skeleton className="h-64 w-full" />
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-20 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredRooms && filteredRooms.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredRooms.map(room => {
                const available = isRoomAvailable(room.id);

                return (
                  <Card
                    key={room.id}
                    className={`bg-card border-border transition-all duration-300 group overflow-hidden ${
                      available
                        ? "hover:border-primary"
                        : "opacity-70 grayscale-[50%]"
                    }`}
                  >
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={room.photos[0] || DEFAULT_ROOM_IMAGE}
                        alt={room.name}
                        className={`w-full h-full object-cover transition-transform duration-500 ${
                          available
                            ? "group-hover:scale-110 cursor-pointer"
                            : "cursor-not-allowed"
                        }`}
                        onClick={() => {
                          if (available) {
                            setSelectedImage(
                              room.photos[0] || DEFAULT_ROOM_IMAGE
                            );
                          }
                        }}
                      />

                      {available && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedImage(
                                room.photos[0] || DEFAULT_ROOM_IMAGE
                              )
                            }
                            className="absolute top-3 left-3 bg-background/70 backdrop-blur-sm text-foreground p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-background"
                          >
                            <ZoomIn className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              toggleFavorite(room.id);
                              toast.success(
                                isFavorite(room.id)
                                  ? "Chambre retiree des favoris"
                                  : "Chambre ajoutee aux favoris"
                              );
                            }}
                            className="absolute top-3 left-14 bg-background/70 backdrop-blur-sm text-foreground p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-background"
                            aria-label="Toggle favorite"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                isFavorite(room.id)
                                  ? "fill-primary text-primary"
                                  : ""
                              }`}
                            />
                          </button>
                        </>
                      )}

                      <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded text-sm font-bold">
                        {roomTypeLabels[room.roomType]}
                      </div>

                      {!available && availabilityChecked && (
                        <div className="absolute inset-0 bg-background/60 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2">
                          <Ban className="w-12 h-12 text-destructive" />
                          <span className="text-lg font-bold text-destructive">
                            {t("Unavailable")}
                          </span>
                          {checkIn && checkOut && (
                            <span className="text-sm text-muted-foreground text-center px-4">
                              {t("from {start} to {end}")
                                .replace(
                                  "{start}",
                                  format(checkIn, "dd/MM", {
                                    locale: dateLocale,
                                  })
                                )
                                .replace(
                                  "{end}",
                                  format(checkOut, "dd/MM/yyyy", {
                                    locale: dateLocale,
                                  })
                                )}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-2xl">{room.name}</CardTitle>
                        {availabilityChecked && (
                          <Badge
                            className={
                              available
                                ? "bg-green-500/20 text-green-500 border-green-500/50"
                                : "bg-red-500/20 text-red-400 border-red-500/50"
                            }
                          >
                            {available ? t("Available") : t("Occupied")}
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="text-primary text-xl font-bold">
                        {formatPriceXaf(room.pricePerNight)}{" "}
                        {t("per night short")}
                      </CardDescription>
                    </CardHeader>

                    <CardContent>
                      <p className="text-muted-foreground mb-4 line-clamp-2">
                        {room.description}
                      </p>

                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Bed className="w-4 h-4 text-primary" />
                          <span>{room.bedType}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-primary" />
                          <span>
                            {room.maxGuests} {t("people short")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Maximize className="w-4 h-4 text-primary" />
                          <span>{room.size} m2</span>
                        </div>
                      </div>

                      {room.amenities && room.amenities.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {room.amenities.slice(0, 3).map((amenity, idx) => (
                            <span
                              key={idx}
                              className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded flex items-center gap-1"
                            >
                              <Sparkles className="w-3 h-3" />
                              {amenity}
                            </span>
                          ))}
                          {room.amenities.length > 3 && (
                            <span className="text-xs text-muted-foreground px-2 py-1">
                              +{room.amenities.length - 3} {t("others")}
                            </span>
                          )}
                        </div>
                      )}
                    </CardContent>

                    <CardFooter>
                      {available ? (
                        isAuthenticated ? (
                          <Button asChild className="w-full">
                            <Link
                              href={
                                checkIn && checkOut
                                  ? `/book/${room.id}?checkIn=${checkIn.toISOString()}&checkOut=${checkOut.toISOString()}`
                                  : `/book/${room.id}`
                              }
                            >
                              {t("Book now")}
                            </Link>
                          </Button>
                        ) : (
                          <Button asChild className="w-full">
                            <a href={getLoginUrl()}>{t("Sign in to book")}</a>
                          </Button>
                        )
                      ) : (
                        <Button disabled className="w-full" variant="outline">
                          <CalendarX className="w-4 h-4 mr-2" />
                          {t("Not available for these dates")}
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-2xl text-muted-foreground mb-4">
                {t("No rooms found")}
              </p>
              <Button
                variant="outline"
                onClick={handleShowAllRooms}
                className="border-primary text-primary"
              >
                {t("View all rooms")}
              </Button>
            </div>
          )}
        </div>
      </section>

      <Dialog
        open={!!selectedImage}
        onOpenChange={() => setSelectedImage(null)}
      >
        <DialogContent className="max-w-4xl p-0 bg-background border-border overflow-hidden">
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 z-50 bg-background/80 backdrop-blur-sm text-foreground p-2 rounded-full hover:bg-background transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          {selectedImage && (
            <img
              src={selectedImage}
              alt={t("Room view")}
              className="w-full h-auto max-h-[80vh] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
