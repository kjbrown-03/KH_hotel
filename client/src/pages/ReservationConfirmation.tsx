import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  Home,
  Calendar,
  Users,
  DollarSign,
  MapPin,
  Phone,
  Mail,
  Clock,
  CreditCard,
  Download,
  Share2,
  Sparkles,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, differenceInDays } from "date-fns";
import { toast } from "sonner";
import { formatPriceXaf, hotelContact } from "@/lib/hotel";

export default function ReservationConfirmation() {
  const params = useParams<{ id: string }>();
  const bookingId = parseInt(params.id || "0");

  const { data: booking, isLoading: bookingLoading } =
    trpc.bookings.getById.useQuery({ id: bookingId });
  const { data: room, isLoading: roomLoading } = trpc.rooms.getById.useQuery(
    { id: booking?.roomId || 0 },
    { enabled: !!booking }
  );

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const bookingUrl = `${window.location.origin}/reservation/${bookingId}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "KH Hotel Reservation",
          text: `Check out my booking at KH Hotel!`,
          url: bookingUrl,
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(bookingUrl);
        toast.success("Booking link copied to clipboard!");
      }
    } catch (error) {
      console.error("Error sharing:", error);
      toast.error("Failed to share booking link");
    }
  };

  if (bookingLoading || roomLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-12">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Skeleton className="lg:col-span-2 h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  if (!booking || !room) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Reservation Not Found</h2>
          <Button asChild>
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  const checkInDate = new Date(booking.checkInDate);
  const checkOutDate = new Date(booking.checkOutDate);
  const numberOfNights = differenceInDays(checkOutDate, checkInDate);
  const pricePerNight = (
    parseFloat(booking.totalPrice) / numberOfNights
  ).toFixed(2);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case "pending":
        return <Clock className="w-6 h-6 text-yellow-500" />;
      case "completed":
        return <CheckCircle className="w-6 h-6 text-blue-500" />;
      default:
        return <Clock className="w-6 h-6 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold gold-shimmer">
                Reservation Confirmed
              </h1>
              <p className="text-muted-foreground mt-2">
                Booking #{booking.id}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Download className="w-4 h-4 mr-2" />
                Print
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Confirmation Status */}
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-primary/10 to-transparent rounded-lg border border-primary/20">
                  <CheckCircle className="w-12 h-12 text-primary flex-shrink-0" />
                  <div>
                    <h3 className="text-2xl font-bold text-primary mb-1">
                      Your reservation is confirmed
                    </h3>
                    <p className="text-muted-foreground">
                      A confirmation email has been sent to{" "}
                      <span className="font-medium">{booking.guestEmail}</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Room Details */}
            <Card className="bg-card border-border overflow-hidden">
              <div className="relative h-64">
                <img
                  src={room.photos[0] || "/images/room-1.jpg"}
                  alt={room.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6">
                  <h2 className="text-3xl font-bold text-primary mb-2">
                    {room.name}
                  </h2>
                  <p className="text-muted-foreground">{room.description}</p>
                </div>
              </div>

              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Max Guests
                      </p>
                      <p className="font-bold">{room.maxGuests}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Home className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Room Size</p>
                      <p className="font-bold">{room.size} m2</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Bed Type</p>
                      <p className="font-bold">{room.bedType}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Room Type</p>
                      <p className="font-bold capitalize">{room.roomType}</p>
                    </div>
                  </div>
                </div>

                {room.amenities && room.amenities.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-bold mb-3">Amenities</h4>
                      <div className="flex flex-wrap gap-2">
                        {room.amenities.map((amenity, idx) => (
                          <Badge
                            key={idx}
                            variant="secondary"
                            className="bg-secondary text-secondary-foreground"
                          >
                            {amenity}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Reservation Details */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>Reservation Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Check-in */}
                  <div className="p-4 bg-secondary rounded-lg border border-border">
                    <div className="flex items-center gap-3 mb-3">
                      <Calendar className="w-5 h-5 text-primary" />
                      <h4 className="font-bold">Check-in</h4>
                    </div>
                    <p className="text-2xl font-bold text-primary mb-1">
                      {format(checkInDate, "EEEE")}
                    </p>
                    <p className="text-muted-foreground">
                      {format(checkInDate, "MMMM d, yyyy")}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Check-in time: <span className="font-bold">3:00 PM</span>
                    </p>
                  </div>

                  {/* Check-out */}
                  <div className="p-4 bg-secondary rounded-lg border border-border">
                    <div className="flex items-center gap-3 mb-3">
                      <Calendar className="w-5 h-5 text-primary" />
                      <h4 className="font-bold">Check-out</h4>
                    </div>
                    <p className="text-2xl font-bold text-primary mb-1">
                      {format(checkOutDate, "EEEE")}
                    </p>
                    <p className="text-muted-foreground">
                      {format(checkOutDate, "MMMM d, yyyy")}
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Check-out time:{" "}
                      <span className="font-bold">11:00 AM</span>
                    </p>
                  </div>
                </div>

                {/* Duration */}
                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <p className="text-muted-foreground text-sm mb-1">
                    Total Stay
                  </p>
                  <p className="text-2xl font-bold text-primary">
                    {numberOfNights} {numberOfNights === 1 ? "Night" : "Nights"}
                  </p>
                </div>

                {/* Guest Info */}
                <Separator />
                <div className="space-y-3">
                  <h4 className="font-bold">Guest Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Users className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Guest Name
                        </p>
                        <p className="font-bold">{booking.guestName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Users className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Number of Guests
                        </p>
                        <p className="font-bold">{booking.numberOfGuests}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Email</p>
                        <p className="font-bold text-sm break-all">
                          {booking.guestEmail}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Phone</p>
                        <p className="font-bold">
                          {booking.guestPhone || "Not provided"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Special Requests */}
                {booking.specialRequests && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-bold mb-2">Special Requests</h4>
                      <p className="p-3 bg-secondary rounded border border-border text-muted-foreground">
                        {booking.specialRequests}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Check-in Instructions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>Check-in Instructions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground font-bold">
                        1
                      </div>
                    </div>
                    <div>
                      <h5 className="font-bold mb-1">Arrive at the Hotel</h5>
                      <p className="text-muted-foreground text-sm">
                        Please arrive between 3:00 PM and 11:00 PM on your
                        check-in date. Our concierge will be ready to welcome
                        you.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground font-bold">
                        2
                      </div>
                    </div>
                    <div>
                      <h5 className="font-bold mb-1">
                        Present Your Confirmation
                      </h5>
                      <p className="text-muted-foreground text-sm">
                        Show this confirmation email or booking number at the
                        front desk. We have your reservation ready.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground font-bold">
                        3
                      </div>
                    </div>
                    <div>
                      <h5 className="font-bold mb-1">Complete Check-in</h5>
                      <p className="text-muted-foreground text-sm">
                        Our staff will assist with check-in formalities and
                        provide your room key. Enjoy your stay!
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price Summary */}
            <Card className="bg-card border-border sticky top-24">
              <CardHeader>
                <CardTitle>Price Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Price per night
                    </span>
                    <span className="font-bold">
                      {formatPriceXaf(pricePerNight)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Number of nights
                    </span>
                    <span className="font-bold">{numberOfNights}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg">
                    <span className="font-bold">Total Amount</span>
                    <span className="text-primary font-bold text-xl">
                      {formatPriceXaf(booking.totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Status */}
                <Separator />
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      Booking Status
                    </span>
                    <Badge
                      className={
                        booking.status === "confirmed"
                          ? "bg-green-500/20 text-green-400 border-green-500/50"
                          : "bg-yellow-500/20 text-yellow-400 border-yellow-500/50"
                      }
                    >
                      {booking.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      Payment Status
                    </span>
                    <Badge
                      className={
                        booking.paymentStatus === "paid"
                          ? "bg-green-500/20 text-green-400 border-green-500/50"
                          : "bg-yellow-500/20 text-yellow-400 border-yellow-500/50"
                      }
                    >
                      {booking.paymentStatus}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Hotel Contact */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>Hotel Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Address
                    </p>
                    <p className="font-bold">
                      {hotelContact.addressLine1}
                      <br />
                      {hotelContact.addressLine2}
                    </p>
                  </div>
                </div>
                <Separator />
                <div className="flex gap-3">
                  <Phone className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Phone</p>
                    <p className="font-bold">{hotelContact.phone}</p>
                  </div>
                </div>
                <Separator />
                <div className="flex gap-3">
                  <Mail className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Email</p>
                    <p className="font-bold">{hotelContact.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="space-y-2">
              <Button
                asChild
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Link href="/dashboard">Back to Dashboard</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Link href="/rooms">Book Another Room</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          nav, header, button, .sticky { display: none !important; }
          body { background: white; }
          .container { max-width: 100%; }
        }
      `}</style>
    </div>
  );
}
