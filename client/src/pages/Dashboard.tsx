import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { Calendar, Users, X, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getStatusColor, getPaymentStatusColor } from "@/lib/status";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import DashboardLayout from "@/components/DashboardLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatPriceXaf, DEFAULT_ROOM_IMAGE } from "@/lib/hotel";

export default function Dashboard() {
  const { user } = useAuth();
  const { t, dateLocale } = useLanguage();
  const [, setLocation] = useLocation();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(
    null
  );

  const {
    data: bookings,
    isLoading,
    refetch,
  } = trpc.bookings.myBookings.useQuery();
  const { data: rooms } = trpc.rooms.list.useQuery();
  const cancelBooking = trpc.bookings.cancel.useMutation();

  const handleCancelClick = (bookingId: number) => {
    setSelectedBookingId(bookingId);
    setCancelDialogOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!selectedBookingId) return;

    try {
      await cancelBooking.mutateAsync({ id: selectedBookingId });
      toast.success(t("Booking cancelled successfully"));
      refetch();
      setCancelDialogOpen(false);
      setSelectedBookingId(null);
    } catch (error: any) {
      toast.error(error.message || t("Failed to cancel booking"));
    }
  };

  const getRoomById = (roomId: number) =>
    rooms?.find(room => room.id === roomId);

  const upcomingBookings = bookings?.filter(
    booking =>
      booking.status !== "cancelled" &&
      booking.status !== "completed" &&
      new Date(booking.checkInDate) >= new Date()
  );

  const pastBookings = bookings?.filter(
    booking =>
      booking.status === "completed" ||
      booking.status === "cancelled" ||
      new Date(booking.checkOutDate) < new Date()
  );

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold gold-shimmer">
                  {t("My Bookings")}
                </h1>
                <p className="text-muted-foreground mt-2">
                  {t("Welcome back,")} {user?.name}
                </p>
              </div>
              <Button
                asChild
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Link href="/rooms">{t("Book Another Room")}</Link>
              </Button>
            </div>
          </div>
        </header>

        <div className="container py-12">
          {isLoading ? (
            <div className="space-y-8">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : bookings && bookings.length > 0 ? (
            <div className="space-y-12">
              {upcomingBookings && upcomingBookings.length > 0 && (
                <section>
                  <h2 className="text-3xl font-bold mb-6 text-primary">
                    {t("Upcoming Stays")}
                  </h2>
                  <div className="grid grid-cols-1 gap-6">
                    {upcomingBookings.map(booking => {
                      const room = getRoomById(booking.roomId);
                      return (
                        <Card
                          key={booking.id}
                          className="bg-card border-border hover:border-primary transition-all"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-1">
                              <img
                                src={room?.photos[0] || DEFAULT_ROOM_IMAGE}
                                alt={room?.name}
                                className="w-full h-full object-cover rounded-l"
                              />
                            </div>

                            <div className="md:col-span-2 p-6">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h3 className="text-2xl font-bold mb-2">
                                    {room?.name}
                                  </h3>
                                  <p className="text-muted-foreground">
                                    {t("Booking #")}
                                    {booking.id}
                                  </p>
                                </div>
                                <div className="flex gap-2">
                                  <Badge
                                    className={getStatusColor(booking.status)}
                                  >
                                    {t(booking.status)}
                                  </Badge>
                                  <Badge
                                    className={getPaymentStatusColor(
                                      booking.paymentStatus
                                    )}
                                  >
                                    {t(booking.paymentStatus)}
                                  </Badge>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4 mb-4">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Calendar className="w-4 h-4 text-primary" />
                                  <div>
                                    <p className="text-xs">{t("Check-in")}</p>
                                    <p className="font-medium text-foreground">
                                      {format(
                                        new Date(booking.checkInDate),
                                        "PPP",
                                        { locale: dateLocale }
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Calendar className="w-4 h-4 text-primary" />
                                  <div>
                                    <p className="text-xs">{t("Check-out")}</p>
                                    <p className="font-medium text-foreground">
                                      {format(
                                        new Date(booking.checkOutDate),
                                        "PPP",
                                        { locale: dateLocale }
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Users className="w-4 h-4 text-primary" />
                                  <div>
                                    <p className="text-xs">{t("Guests")}</p>
                                    <p className="font-medium text-foreground">
                                      {booking.numberOfGuests}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <CheckCircle className="w-4 h-4 text-primary" />
                                  <div>
                                    <p className="text-xs">
                                      {t("Total Price")}
                                    </p>
                                    <p className="font-medium text-foreground">
                                      {formatPriceXaf(booking.totalPrice)}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {booking.specialRequests && (
                                <div className="mb-4 p-3 bg-secondary rounded">
                                  <p className="text-xs text-muted-foreground mb-1">
                                    {t("Special Requests")}
                                  </p>
                                  <p className="text-sm">
                                    {booking.specialRequests}
                                  </p>
                                </div>
                              )}

                              <div className="flex gap-2">
                                {booking.status === "pending" &&
                                  booking.paymentStatus === "pending" && (
                                    <Button
                                      onClick={() =>
                                        setLocation(`/payment/${booking.id}`)
                                      }
                                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                                    >
                                      {t("Complete Payment")}
                                    </Button>
                                  )}
                                {booking.status !== "cancelled" &&
                                  booking.status !== "completed" && (
                                    <Button
                                      variant="destructive"
                                      onClick={() =>
                                        handleCancelClick(booking.id)
                                      }
                                      disabled={cancelBooking.isPending}
                                    >
                                      <X className="w-4 h-4 mr-2" />
                                      {t("Cancel Booking")}
                                    </Button>
                                  )}
                              </div>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </section>
              )}

              {pastBookings && pastBookings.length > 0 && (
                <section>
                  <h2 className="text-3xl font-bold mb-6 text-muted-foreground">
                    {t("Past Bookings")}
                  </h2>
                  <div className="grid grid-cols-1 gap-6">
                    {pastBookings.map(booking => {
                      const room = getRoomById(booking.roomId);
                      return (
                        <Card
                          key={booking.id}
                          className="bg-card border-border opacity-75"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-1">
                              <img
                                src={room?.photos[0] || DEFAULT_ROOM_IMAGE}
                                alt={room?.name}
                                className="w-full h-full object-cover rounded-l grayscale"
                              />
                            </div>

                            <div className="md:col-span-2 p-6">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h3 className="text-2xl font-bold mb-2">
                                    {room?.name}
                                  </h3>
                                  <p className="text-muted-foreground">
                                    {t("Booking #")}
                                    {booking.id}
                                  </p>
                                </div>
                                <Badge
                                  className={getStatusColor(booking.status)}
                                >
                                  {t(booking.status)}
                                </Badge>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Calendar className="w-4 h-4" />
                                  <div>
                                    <p className="text-xs">{t("Check-in")}</p>
                                    <p className="font-medium">
                                      {format(
                                        new Date(booking.checkInDate),
                                        "PPP",
                                        { locale: dateLocale }
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <Calendar className="w-4 h-4" />
                                  <div>
                                    <p className="text-xs">{t("Check-out")}</p>
                                    <p className="font-medium">
                                      {format(
                                        new Date(booking.checkOutDate),
                                        "PPP",
                                        { locale: dateLocale }
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div className="text-center py-20">
              <h3 className="text-2xl font-bold mb-4">
                {t("No bookings yet")}
              </h3>
              <p className="text-muted-foreground mb-8">
                {t("Start your luxury journey today")}
              </p>
              <Button
                asChild
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Link href="/rooms">{t("Browse Rooms")}</Link>
              </Button>
            </div>
          )}
        </div>

        <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
          <AlertDialogContent className="bg-card border-border">
            <AlertDialogHeader>
              <AlertDialogTitle>{t("Cancel Booking")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t(
                  "Are you sure you want to cancel this booking? This action cannot be undone."
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("Keep Booking")}</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleCancelConfirm}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {t("Cancel Booking")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
