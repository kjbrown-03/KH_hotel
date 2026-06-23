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
import { CreditCard, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { format } from "date-fns";
import { Separator } from "@/components/ui/separator";
import { formatPriceXaf, DEFAULT_ROOM_IMAGE } from "@/lib/hotel";
import { PageHeader } from "@/components/PageHeader";

export default function Payment() {
  const params = useParams<{ id: string }>();
  const bookingId = parseInt(params.id || "0");

  const { data: booking, isLoading: bookingLoading } =
    trpc.bookings.getById.useQuery({ id: bookingId });
  const { data: room, isLoading: roomLoading } = trpc.rooms.getById.useQuery(
    { id: booking?.roomId || 0 },
    { enabled: !!booking }
  );
  const createCheckout = trpc.stripe.createCheckoutSession.useMutation();
  const simulatePayment = trpc.stripe.simulatePayment.useMutation();

  const handlePayment = async () => {
    try {
      const { url } = await createCheckout.mutateAsync({
        bookingId,
        origin: window.location.origin,
      });

      if (url) {
        toast.info("Redirecting to secure payment...");
        window.location.href = url;
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to initiate payment");
    }
  };

  const handleSimulatedPayment = async () => {
    try {
      const result = await simulatePayment.mutateAsync({ bookingId });
      toast.success("Paiement simule avec succes");
      if (result.redirectUrl) {
        window.location.href = result.redirectUrl;
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to simulate payment");
    }
  };

  if (bookingLoading || roomLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-12">
          <Skeleton className="h-12 w-64 mb-8" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!booking || !room) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Booking not found</h2>
          <Button asChild>
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  // If already paid, redirect to success
  if (booking.paymentStatus === "paid") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="bg-card border-border max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-primary">
              Payment Complete
            </CardTitle>
            <CardDescription>
              This booking has already been paid
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              asChild
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Link href={`/booking-success?booking_id=${booking.id}`}>
                View Invoice
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PageHeader
        title="Complete Payment"
        subtitle="Secure checkout with Stripe"
        backHref="/dashboard"
      />

      <div className="container py-12">
        <div className="max-w-2xl mx-auto">
          <Card className="bg-card border-border mb-8">
            <CardHeader>
              <CardTitle className="text-2xl">Booking Summary</CardTitle>
              <CardDescription>Booking #{booking.id}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-4">
                <img
                  src={room.photos[0] || DEFAULT_ROOM_IMAGE}
                  alt={room.name}
                  className="w-32 h-32 object-cover rounded"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2">{room.name}</h3>
                  <p className="text-muted-foreground text-sm mb-2">
                    {room.description}
                  </p>
                </div>
              </div>

              <div className="border-t border-border pt-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Guest Name:</span>
                  <span className="font-medium">{booking.guestName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email:</span>
                  <span className="font-medium">{booking.guestEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Check-in:</span>
                  <span className="font-medium">
                    {format(new Date(booking.checkInDate), "PPP")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Check-out:</span>
                  <span className="font-medium">
                    {format(new Date(booking.checkOutDate), "PPP")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Number of Guests:
                  </span>
                  <span className="font-medium">{booking.numberOfGuests}</span>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <div className="flex justify-between text-2xl font-bold text-primary">
                  <span>Total Amount:</span>
                  <span>{formatPriceXaf(booking.totalPrice)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-primary">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-primary" />
                Payment Information
              </CardTitle>
              <CardDescription>
                You will be redirected to Stripe's secure checkout page
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-secondary p-4 rounded">
                  <p className="text-sm text-muted-foreground mb-2">
                    Your payment is processed securely by Stripe. We never store
                    your card details.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    For testing, use card number:{" "}
                    <span className="font-mono font-bold">
                      4242 4242 4242 4242
                    </span>
                  </p>
                </div>

                <Button
                  onClick={handlePayment}
                  disabled={
                    createCheckout.isPending || simulatePayment.isPending
                  }
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg py-6"
                >
                  {createCheckout.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Payer {formatPriceXaf(booking.totalPrice)}
                    </>
                  )}
                </Button>

                <div className="space-y-4 rounded-lg border border-dashed border-primary/40 p-4">
                  <div>
                    <h3 className="font-semibold text-primary">
                      Mode demonstration
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Utilisez ce bouton si vous voulez tester tout le parcours
                      sans passer par Stripe.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSimulatedPayment}
                    disabled={
                      createCheckout.isPending || simulatePayment.isPending
                    }
                    className="w-full text-lg py-6"
                  >
                    {simulatePayment.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Simulation...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-5 h-5 mr-2" />
                        Simuler le paiement
                      </>
                    )}
                  </Button>
                </div>

                <Separator />

                <p className="text-xs text-center text-muted-foreground">
                  By completing this payment, you agree to our terms and
                  conditions
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
