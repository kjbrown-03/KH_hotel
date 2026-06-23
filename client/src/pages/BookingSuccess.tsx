import { Link } from "wouter";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  CheckCircle,
  CreditCard,
  Download,
  Home,
  Loader2,
  Mail,
  Phone,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { differenceInDays, format } from "date-fns";
import { formatPriceXaf, DEFAULT_ROOM_IMAGE } from "@/lib/hotel";

export default function BookingSuccess() {
  const params = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );
  const bookingId = parseInt(params.get("booking_id") || "0");

  const { data: booking, isLoading: bookingLoading } =
    trpc.bookings.getById.useQuery(
      { id: bookingId },
      {
        enabled: bookingId > 0,
        refetchInterval: query =>
          query.state.data?.paymentStatus === "paid" ? false : 2000,
      }
    );

  const { data: room, isLoading: roomLoading } = trpc.rooms.getById.useQuery(
    { id: booking?.roomId || 0 },
    { enabled: !!booking }
  );

  const { data: payment, isLoading: paymentLoading } =
    trpc.stripe.getPaymentByBooking.useQuery(
      { bookingId },
      {
        enabled: bookingId > 0,
        refetchInterval: query =>
          query.state.data?.status === "succeeded" ? false : 2000,
      }
    );

  const handlePrint = () => {
    window.print();
  };

  if (bookingLoading || roomLoading || paymentLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-12">
          <Skeleton className="h-12 w-80 mb-8" />
          <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_0.7fr] gap-8">
            <Skeleton className="h-[680px]" />
            <Skeleton className="h-[420px]" />
          </div>
        </div>
      </div>
    );
  }

  if (!booking || !room || bookingId <= 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="bg-card border-border max-w-lg w-full">
          <CardHeader className="text-center">
            <CardTitle>Reservation introuvable</CardTitle>
            <CardDescription>
              Impossible de charger les details de la facture.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/dashboard">Retour au tableau de bord</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const paymentConfirmed = booking.paymentStatus === "paid";
  const checkInDate = new Date(booking.checkInDate);
  const checkOutDate = new Date(booking.checkOutDate);
  const nights = Math.max(1, differenceInDays(checkOutDate, checkInDate));
  const unitPrice = (parseFloat(booking.totalPrice) / nights).toFixed(2);
  const invoiceNumber = `INV-${booking.id}-${payment?.id ?? "PENDING"}`;
  const paidAt = payment?.createdAt ? new Date(payment.createdAt) : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card print:hidden">
        <div className="container py-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold gold-shimmer">
              {paymentConfirmed ? "Paiement confirme" : "Confirmation en cours"}
            </h1>
            <p className="text-muted-foreground mt-2">
              Reservation #{booking.id}
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handlePrint}
              className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            >
              <Download className="w-4 h-4 mr-2" />
              Imprimer la facture
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard">Mes reservations</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-12">
        {!paymentConfirmed ? (
          <Card className="max-w-2xl mx-auto bg-card border-primary/30">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <Loader2 className="w-10 h-10 text-primary animate-spin" />
                </div>
              </div>
              <CardTitle>Verification du paiement</CardTitle>
              <CardDescription>
                Nous attendons la confirmation Stripe pour generer votre
                facture.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
              <p className="text-muted-foreground">
                Cette page se met a jour automatiquement des que le paiement est
                valide.
              </p>
              <Button asChild className="w-full">
                <Link href={`/reservation/${booking.id}`}>
                  Voir la reservation
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_0.7fr] gap-8">
            <Card className="bg-card border-border">
              <CardHeader className="border-b border-border">
                <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                        <Receipt className="w-7 h-7 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-3xl">Facture</CardTitle>
                        <CardDescription>KH Hotel</CardDescription>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Facture No:{" "}
                      <span className="font-medium text-foreground">
                        {invoiceNumber}
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Date: {format(paidAt ?? new Date(), "PPP p")}
                    </p>
                  </div>
                  <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
                    <div className="flex items-center gap-2 text-primary font-semibold">
                      <CheckCircle className="w-5 h-5" />
                      Paiement confirme
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Transaction:{" "}
                      {payment?.stripePaymentIntentId || "Enregistre"}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-8 pt-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-sm uppercase tracking-wide text-muted-foreground">
                      Facture a
                    </p>
                    <p className="text-xl font-semibold">{booking.guestName}</p>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>{booking.guestEmail}</p>
                      <p>{booking.guestPhone || "Telephone non renseigne"}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm uppercase tracking-wide text-muted-foreground">
                      Sejour
                    </p>
                    <p className="text-xl font-semibold">{room.name}</p>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Arrivee: {format(checkInDate, "PPP")}</p>
                      <p>Depart: {format(checkOutDate, "PPP")}</p>
                      <p>{booking.numberOfGuests} voyageur(s)</p>
                    </div>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-border">
                  <div className="grid grid-cols-[1.5fr_0.8fr_0.8fr_0.8fr] gap-4 bg-secondary px-5 py-4 text-sm font-semibold">
                    <span>Description</span>
                    <span>Quantite</span>
                    <span>Prix unitaire</span>
                    <span>Total</span>
                  </div>
                  <div className="grid grid-cols-[1.5fr_0.8fr_0.8fr_0.8fr] gap-4 px-5 py-5 text-sm">
                    <div>
                      <p className="font-medium">{room.name}</p>
                      <p className="text-muted-foreground">
                        {nights} nuit(s), {booking.numberOfGuests} personne(s)
                      </p>
                    </div>
                    <span>{nights}</span>
                    <span>{formatPriceXaf(unitPrice)}</span>
                    <span className="font-medium">
                      {formatPriceXaf(booking.totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium">Paiement securise</p>
                        <p className="text-sm text-muted-foreground">
                          Le reglement a ete confirme par le systeme, via Stripe
                          ou le mode de demonstration.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium">Confirmation envoyee</p>
                        <p className="text-sm text-muted-foreground">
                          Un email de confirmation a ete adresse a{" "}
                          {booking.guestEmail}.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-[280px] rounded-xl border border-border p-5 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Sous-total</span>
                      <span>{formatPriceXaf(booking.totalPrice)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Taxes et frais
                      </span>
                      <span>Inclus</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total paye</span>
                      <span className="text-primary">
                        {formatPriceXaf(booking.totalPrice)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6 print:hidden">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>Resume reservation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={room.photos[0] || DEFAULT_ROOM_IMAGE}
                      alt={room.name}
                      className="w-24 h-24 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-semibold">{room.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {room.description}
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-muted-foreground flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Arrivee
                      </span>
                      <span>{format(checkInDate, "dd/MM/yyyy")}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-muted-foreground flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Depart
                      </span>
                      <span>{format(checkOutDate, "dd/MM/yyyy")}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-muted-foreground flex items-center gap-2">
                        <CreditCard className="w-4 h-4" />
                        Statut paiement
                      </span>
                      <span className="font-medium">Paye</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-muted-foreground flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Contact
                      </span>
                      <span>{booking.guestPhone || "-"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-3">
                <Button asChild className="w-full">
                  <Link href={`/reservation/${booking.id}`}>
                    Voir les details de reservation
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/dashboard">Voir mes reservations</Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/">
                    <Home className="w-4 h-4 mr-2" />
                    Retour a l'accueil
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media print {
          header,
          .print\\:hidden {
            display: none !important;
          }

          body {
            background: white !important;
          }

          .container {
            max-width: 100% !important;
            padding: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
