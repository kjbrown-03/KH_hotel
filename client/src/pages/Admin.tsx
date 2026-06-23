import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "wouter";
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  Calendar,
  Users,
  DollarSign,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getStatusColor } from "@/lib/status";
import DashboardLayout from "@/components/DashboardLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatPriceXaf, DEFAULT_ROOM_IMAGE } from "@/lib/hotel";

export default function Admin() {
  const { user } = useAuth();
  const { t, dateLocale } = useLanguage();
  const [roomDialogOpen, setRoomDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any>(null);

  // Room form state
  const [roomName, setRoomName] = useState("");
  const [roomDescription, setRoomDescription] = useState("");
  const [roomType, setRoomType] = useState<
    "deluxe" | "suite" | "presidential" | "penthouse"
  >("deluxe");
  const [pricePerNight, setPricePerNight] = useState("");
  const [maxGuests, setMaxGuests] = useState("2");
  const [bedType, setBedType] = useState("");
  const [roomSize, setRoomSize] = useState("");
  const [amenitiesInput, setAmenitiesInput] = useState("");

  const {
    data: rooms,
    isLoading: roomsLoading,
    refetch: refetchRooms,
  } = trpc.rooms.list.useQuery();
  const {
    data: bookings,
    isLoading: bookingsLoading,
    refetch: refetchBookings,
  } = trpc.bookings.allBookings.useQuery();

  const createRoom = trpc.rooms.create.useMutation();
  const updateRoom = trpc.rooms.update.useMutation();
  const deleteRoom = trpc.rooms.delete.useMutation();
  const updateBookingStatus = trpc.bookings.updateStatus.useMutation();

  // Redirect if not admin
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">{t("Access Denied")}</h2>
          <p className="text-muted-foreground mb-6">
            {t("You need admin privileges to access this page")}
          </p>
          <Button asChild>
            <Link href="/">{t("Go Home")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const openRoomDialog = (room?: any) => {
    if (room) {
      setEditingRoom(room);
      setRoomName(room.name);
      setRoomDescription(room.description);
      setRoomType(room.roomType);
      setPricePerNight(room.pricePerNight);
      setMaxGuests(room.maxGuests.toString());
      setBedType(room.bedType);
      setRoomSize(room.size.toString());
      setAmenitiesInput(room.amenities?.join(", ") || "");
    } else {
      setEditingRoom(null);
      setRoomName("");
      setRoomDescription("");
      setRoomType("deluxe");
      setPricePerNight("");
      setMaxGuests("2");
      setBedType("");
      setRoomSize("");
      setAmenitiesInput("");
    }
    setRoomDialogOpen(true);
  };

  const handleSaveRoom = async () => {
    if (
      !roomName ||
      !roomDescription ||
      !pricePerNight ||
      !bedType ||
      !roomSize
    ) {
      toast.error(t("Please fill in all required room fields"));
      return;
    }

    const amenities = amenitiesInput
      .split(",")
      .map(a => a.trim())
      .filter(a => a);
    const photos = ["/images/room-1.jpg", "/images/room-2.jpg"]; // Default photos

    try {
      if (editingRoom) {
        await updateRoom.mutateAsync({
          id: editingRoom.id,
          name: roomName,
          description: roomDescription,
          roomType,
          pricePerNight,
          maxGuests: parseInt(maxGuests),
          bedType,
          size: parseInt(roomSize),
          amenities,
        });
        toast.success(t("Room updated successfully"));
      } else {
        await createRoom.mutateAsync({
          name: roomName,
          description: roomDescription,
          roomType,
          pricePerNight,
          maxGuests: parseInt(maxGuests),
          bedType,
          size: parseInt(roomSize),
          photos,
          amenities,
        });
        toast.success(t("Room created successfully"));
      }
      refetchRooms();
      setRoomDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || t("Failed to save room"));
    }
  };

  const handleDeleteRoom = async (roomId: number) => {
    if (!confirm(t("Are you sure you want to delete this room?"))) return;

    try {
      await deleteRoom.mutateAsync({ id: roomId });
      toast.success(t("Room deleted successfully"));
      refetchRooms();
    } catch (error: any) {
      toast.error(error.message || t("Failed to delete room"));
    }
  };

  const handleUpdateBookingStatus = async (
    bookingId: number,
    status: "pending" | "confirmed" | "cancelled" | "completed"
  ) => {
    try {
      await updateBookingStatus.mutateAsync({ id: bookingId, status });
      toast.success(t("Booking status updated"));
      refetchBookings();
    } catch (error: any) {
      toast.error(error.message || t("Failed to update booking status"));
    }
  };

  const totalRevenue =
    bookings?.reduce(
      (sum, b) =>
        b.status !== "cancelled" ? sum + parseFloat(b.totalPrice) : sum,
      0
    ) || 0;

  const upcomingBookings =
    bookings?.filter(
      b => b.status !== "cancelled" && new Date(b.checkInDate) >= new Date()
    ).length || 0;

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card">
          <div className="container py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button asChild variant="ghost" size="icon">
                  <Link href="/">
                    <ArrowLeft className="w-5 h-5" />
                  </Link>
                </Button>
                <div>
                  <h1 className="text-4xl font-bold gold-shimmer">
                    {t("Admin Dashboard")}
                  </h1>
                  <p className="text-muted-foreground mt-2">
                    {t("Manage your hotel operations")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="container py-12">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-primary" />
                  {t("Total Revenue")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-primary">
                  {formatPriceXaf(totalRevenue)}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  {t("Upcoming Bookings")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-primary">
                  {upcomingBookings}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  {t("Total Rooms")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-primary">
                  {rooms?.length || 0}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="rooms" className="space-y-6">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="rooms">{t("Rooms Management")}</TabsTrigger>
              <TabsTrigger value="bookings">
                {t("Bookings Management")}
              </TabsTrigger>
            </TabsList>

            {/* Rooms Tab */}
            <TabsContent value="rooms">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-primary">
                  {t("Rooms")}
                </h2>
                <Button
                  onClick={() => openRoomDialog()}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {t("Add Room")}
                </Button>
              </div>

              {roomsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-64" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rooms?.map(room => (
                    <Card key={room.id} className="bg-card border-border">
                      <div className="relative h-48">
                        <img
                          src={room.photos[0] || DEFAULT_ROOM_IMAGE}
                          alt={room.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <CardHeader>
                        <CardTitle>{room.name}</CardTitle>
                        <CardDescription className="text-primary font-bold">
                          {formatPriceXaf(room.pricePerNight)} {t("/night")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {room.description}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openRoomDialog(room)}
                            className="flex-1"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            {t("Edit")}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteRoom(room.id)}
                            disabled={deleteRoom.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Bookings Tab */}
            <TabsContent value="bookings">
              <h2 className="text-3xl font-bold text-primary mb-6">
                {t("All Bookings")}
              </h2>

              {bookingsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : bookings && bookings.length > 0 ? (
                <div className="space-y-4">
                  {bookings.map(booking => {
                    const room = rooms?.find(r => r.id === booking.roomId);
                    return (
                      <Card key={booking.id} className="bg-card border-border">
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-xl font-bold mb-1">
                                {room?.name}
                              </h3>
                              <p className="text-muted-foreground">
                                {t("Booking #")}
                                {booking.id}
                              </p>
                              <p className="text-sm text-muted-foreground mt-2">
                                {t("Guest")}: {booking.guestName} (
                                {booking.guestEmail})
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Badge className={getStatusColor(booking.status)}>
                                {booking.status}
                              </Badge>
                              <Badge
                                className={getStatusColor(
                                  booking.paymentStatus
                                )}
                              >
                                {booking.paymentStatus}
                              </Badge>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {t("Check-in")}
                              </p>
                              <p className="font-medium">
                                {format(new Date(booking.checkInDate), "PP", {
                                  locale: dateLocale,
                                })}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {t("Check-out")}
                              </p>
                              <p className="font-medium">
                                {format(new Date(booking.checkOutDate), "PP", {
                                  locale: dateLocale,
                                })}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {t("Guests")}
                              </p>
                              <p className="font-medium">
                                {booking.numberOfGuests}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">
                                {t("Total")}
                              </p>
                              <p className="font-medium text-primary">
                                {formatPriceXaf(booking.totalPrice)}
                              </p>
                            </div>
                          </div>

                          {booking.status !== "cancelled" &&
                            booking.status !== "completed" && (
                              <div className="flex gap-2">
                                <Select
                                  value={booking.status}
                                  onValueChange={(value: any) =>
                                    handleUpdateBookingStatus(booking.id, value)
                                  }
                                >
                                  <SelectTrigger className="w-[180px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">
                                      {t("Pending")}
                                    </SelectItem>
                                    <SelectItem value="confirmed">
                                      {t("Confirmed")}
                                    </SelectItem>
                                    <SelectItem value="completed">
                                      {t("Completed")}
                                    </SelectItem>
                                    <SelectItem value="cancelled">
                                      {t("Cancelled")}
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-20">
                  <p className="text-2xl text-muted-foreground">
                    {t("No bookings yet")}
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Room Dialog */}
        <Dialog open={roomDialogOpen} onOpenChange={setRoomDialogOpen}>
          <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingRoom ? t("Edit Room") : t("Add New Room")}
              </DialogTitle>
              <DialogDescription>
                {t("Fill in the room details below")}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="roomName">{t("Room Name *")}</Label>
                <Input
                  id="roomName"
                  value={roomName}
                  onChange={e => setRoomName(e.target.value)}
                  placeholder={t("e.g., Royal Suite")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="roomDescription">{t("Description *")}</Label>
                <Textarea
                  id="roomDescription"
                  value={roomDescription}
                  onChange={e => setRoomDescription(e.target.value)}
                  placeholder={t("Describe the room...")}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="roomType">{t("Room Type *")}</Label>
                  <Select
                    value={roomType}
                    onValueChange={(value: any) => setRoomType(value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="deluxe">{t("Deluxe")}</SelectItem>
                      <SelectItem value="suite">{t("Suite")}</SelectItem>
                      <SelectItem value="presidential">
                        {t("Presidential")}
                      </SelectItem>
                      <SelectItem value="penthouse">
                        {t("Penthouse")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pricePerNight">
                    {t("Price per Night *")}
                  </Label>
                  <Input
                    id="pricePerNight"
                    type="number"
                    value={pricePerNight}
                    onChange={e => setPricePerNight(e.target.value)}
                    placeholder="299.99"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxGuests">{t("Max Guests *")}</Label>
                  <Input
                    id="maxGuests"
                    type="number"
                    value={maxGuests}
                    onChange={e => setMaxGuests(e.target.value)}
                    min="1"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bedType">{t("Bed Type *")}</Label>
                  <Input
                    id="bedType"
                    value={bedType}
                    onChange={e => setBedType(e.target.value)}
                    placeholder={t("King")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="roomSize">Size (m²) *</Label>
                  <Input
                    id="roomSize"
                    type="number"
                    value={roomSize}
                    onChange={e => setRoomSize(e.target.value)}
                    placeholder="45"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amenities">
                  {t("Amenities (comma-separated)")}
                </Label>
                <Input
                  id="amenities"
                  value={amenitiesInput}
                  onChange={e => setAmenitiesInput(e.target.value)}
                  placeholder={t("WiFi, TV, Mini Bar, Spa Bath")}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setRoomDialogOpen(false)}
              >
                {t("Cancel")}
              </Button>
              <Button
                onClick={handleSaveRoom}
                disabled={createRoom.isPending || updateRoom.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {editingRoom ? t("Update Room") : t("Create Room")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
