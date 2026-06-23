import { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  differenceInDays,
  format,
  isAfter,
  isBefore,
  startOfDay,
} from "date-fns";
import { Calendar as CalendarIcon, Users, CreditCard } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPriceXaf, DEFAULT_ROOM_IMAGE } from "@/lib/hotel";
import { PageHeader } from "@/components/PageHeader";
import { useDateRange } from "@/hooks/useDateRange";

const getUrlDates = () => {
  const search = window.location.search;
  const params = new URLSearchParams(search);
  const checkInStr = params.get("checkIn");
  const checkOutStr = params.get("checkOut");

  return {
    checkIn: checkInStr ? new Date(checkInStr) : undefined,
    checkOut: checkOutStr ? new Date(checkOutStr) : undefined,
  };
};

export default function BookRoom() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const roomId = parseInt(params.id || "0");

  const urlDates = getUrlDates();
  const { checkIn, checkOut, handleCheckInSelect, handleCheckOutSelect } =
    useDateRange({
      initialCheckIn: urlDates.checkIn,
      initialCheckOut: urlDates.checkOut,
    });
  const [numberOfGuests, setNumberOfGuests] = useState(1);
  const [guestName, setGuestName] = useState(user?.name || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const { data: room, isLoading } = trpc.rooms.getById.useQuery({ id: roomId });
  const createBooking = trpc.bookings.create.useMutation();

  useEffect(() => {
    if (user) {
      setGuestName(user.name || "");
      setGuestEmail(user.email || "");
    }
  }, [user]);

  const handleCheckOutWithToast = (date: Date | undefined) => {
    if (!handleCheckOutSelect(date)) {
      toast.error(
        "La date de depart doit etre strictement apres la date d'arrivee"
      );
    }
  };

  const nights = checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0;
  const totalPrice =
    room && nights > 0 ? parseFloat(room.pricePerNight) * nights : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!checkIn || !checkOut) {
      toast.error("Veuillez selectionner les dates d'arrivee et de depart");
      return;
    }

    if (!isAfter(checkOut, checkIn)) {
      toast.error("La date de depart doit etre apres la date d'arrivee");
      return;
    }

    if (!guestName || !guestEmail) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (numberOfGuests > (room?.maxGuests || 0)) {
      toast.error(`Maximum ${room?.maxGuests} guests allowed for this room`);
      return;
    }

    try {
      const booking = await createBooking.mutateAsync({
        roomId,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        numberOfGuests,
        totalPrice: totalPrice.toFixed(2),
        guestName,
        guestEmail,
        guestPhone,
        specialRequests,
      });

      toast.success("Booking created successfully!");
      setLocation(`/payment/${booking.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to create booking");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-12">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Room not found</h2>
          <Button asChild>
            <Link href="/rooms">Back to Rooms</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="Complete Your Booking"
        subtitle="Reserve your luxury experience"
        backHref="/rooms"
      />

      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <Card className="bg-card border-border overflow-hidden">
              <div className="relative h-64">
                <img
                  src={room.photos[0] || DEFAULT_ROOM_IMAGE}
                  alt={room.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle className="text-3xl">{room.name}</CardTitle>
                <CardDescription className="text-primary text-2xl font-bold">
                  {formatPriceXaf(room.pricePerNight)} par nuit
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{room.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bed Type:</span>
                    <span className="font-medium">{room.bedType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Max Guests:</span>
                    <span className="font-medium">{room.maxGuests}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Room Size:</span>
                    <span className="font-medium">{room.size} m2</span>
                  </div>
                </div>

                {room.amenities && room.amenities.length > 0 && (
                  <div>
                    <h4 className="font-bold mb-2 text-primary">Amenities</h4>
                    <div className="flex flex-wrap gap-2">
                      {room.amenities.map((amenity, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-secondary text-secondary-foreground px-3 py-1 rounded"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-2xl">Booking Details</CardTitle>
                <CardDescription>
                  Fill in your information to complete the reservation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="checkIn"
                        className="text-primary flex items-center gap-2"
                      >
                        <CalendarIcon className="w-4 h-4" />
                        Arrivee
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left"
                          >
                            {checkIn
                              ? format(checkIn, "dd/MM/yyyy")
                              : "Selectionner une date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-auto p-0 bg-popover"
                          align="start"
                        >
                          <Calendar
                            mode="single"
                            selected={checkIn}
                            onSelect={handleCheckInSelect}
                            disabled={date =>
                              isBefore(startOfDay(date), startOfDay(new Date()))
                            }
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="checkOut"
                        className="text-primary flex items-center gap-2"
                      >
                        <CalendarIcon className="w-4 h-4" />
                        Depart
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left"
                          >
                            {checkOut
                              ? format(checkOut, "dd/MM/yyyy")
                              : "Selectionner une date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-auto p-0 bg-popover"
                          align="start"
                        >
                          <Calendar
                            mode="single"
                            selected={checkOut}
                            onSelect={handleCheckOutWithToast}
                            disabled={date => {
                              if (
                                isBefore(
                                  startOfDay(date),
                                  startOfDay(new Date())
                                )
                              )
                                return true;
                              if (checkIn && !isAfter(date, checkIn))
                                return true;
                              return false;
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="guests"
                      className="text-primary flex items-center gap-2"
                    >
                      <Users className="w-4 h-4" />
                      Number of Guests
                    </Label>
                    <Input
                      id="guests"
                      type="number"
                      min="1"
                      max={room.maxGuests}
                      value={numberOfGuests}
                      onChange={e =>
                        setNumberOfGuests(parseInt(e.target.value) || 1)
                      }
                      className="bg-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-primary">
                      Full Name *
                    </Label>
                    <Input
                      id="name"
                      value={guestName}
                      onChange={e => setGuestName(e.target.value)}
                      required
                      className="bg-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-primary">
                      Email *
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={guestEmail}
                      onChange={e => setGuestEmail(e.target.value)}
                      required
                      className="bg-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-primary">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={guestPhone}
                      onChange={e => setGuestPhone(e.target.value)}
                      className="bg-background"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="requests" className="text-primary">
                      Special Requests
                    </Label>
                    <Textarea
                      id="requests"
                      value={specialRequests}
                      onChange={e => setSpecialRequests(e.target.value)}
                      placeholder="Any special requirements or preferences..."
                      className="bg-background min-h-[100px]"
                    />
                  </div>

                  {nights > 0 && (
                    <div className="border-t border-border pt-4 space-y-2">
                      <div className="flex justify-between text-muted-foreground">
                        <span>
                          {formatPriceXaf(room.pricePerNight)} x {nights} nuits
                        </span>
                        <span>{formatPriceXaf(totalPrice)}</span>
                      </div>
                      <div className="flex justify-between text-xl font-bold text-primary">
                        <span>Total</span>
                        <span>{formatPriceXaf(totalPrice)}</span>
                      </div>
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg py-6"
                    disabled={createBooking.isPending || !checkIn || !checkOut}
                  >
                    {createBooking.isPending ? (
                      "Processing..."
                    ) : (
                      <>
                        <CreditCard className="w-5 h-5 mr-2" />
                        Proceed to Payment
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
