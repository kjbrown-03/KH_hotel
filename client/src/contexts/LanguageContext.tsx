import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { enUS, fr, type Locale } from "date-fns/locale";

export type Language = "fr" | "en";

type Dictionary = Record<string, string>;

const STORAGE_KEY = "kh-hotel-language";

const dictionaries: Record<Language, Dictionary> = {
  en: {},
  fr: {
    Home: "Accueil",
    Language: "Langue",
    French: "Francais",
    English: "Anglais",
    Rooms: "Chambres",
    Room: "Chambre",
    "Our Suites": "Nos suites",
    "Discover your perfect sanctuary of luxury and comfort":
      "Decouvrez votre sanctuaire parfait de luxe et de confort",
    Arrival: "Arrivee",
    Departure: "Depart",
    "Room type": "Type de chambre",
    "All room types": "Tous les types",
    "Select a date": "Selectionner une date",
    "Check availability": "Verifier disponibilite",
    "Checking...": "Verification...",
    Available: "Disponible",
    Unavailable: "Non disponible",
    Occupied: "Occupee",
    "View all rooms": "Voir toutes les chambres",
    "available room(s) found": "chambre(s) disponible(s) trouvee(s)",
    "Error while checking availability": "Erreur lors de la verification de disponibilite",
    "Please select check-in and check-out dates":
      "Veuillez selectionner les dates d'arrivee et de depart",
    "Check-out date must be after check-in date":
      "La date de depart doit etre apres la date d'arrivee",
    "Check-out date must be strictly after check-in date":
      "La date de depart doit etre strictement apres la date d'arrivee",
    "per night": "par nuit",
    "per night short": "/ nuit",
    "people short": "pers.",
    others: "autres",
    "Book now": "Reserver maintenant",
    "Sign in to book": "Connectez-vous pour reserver",
    "Not available for these dates": "Non disponible sur ces dates",
    "No rooms found": "Aucune chambre trouvee",
    "My Bookings": "Mes reservations",
    Admin: "Admin",
    "Sign In": "Connexion",
    "Sign Up": "S'inscrire",
    "Book Now": "Reserver",
    "Explore Rooms": "Explorer les chambres",
    "Experience timeless elegance where Art Deco grandeur meets modern luxury":
      "Vivez une elegance intemporelle ou la grandeur Art Deco rencontre le luxe moderne",
    "Unparalleled Luxury": "Un luxe incomparable",
    "Royal Service": "Service royal",
    "24/7 concierge at your command": "Conciergerie 24h/24 et 7j/7 a votre service",
    "Fine Dining": "Gastronomie",
    "Michelin-starred culinary excellence": "Une excellence culinaire digne des grandes tables",
    "Wellness Spa": "Spa bien-etre",
    "Rejuvenate mind, body and soul": "Ressourcez votre esprit, votre corps et votre ame",
    "Art Deco Design": "Design Art Deco",
    "Timeless elegance in every detail": "Une elegance intemporelle dans chaque detail",
    "Exclusive Events": "Evenements exclusifs",
    "Private ballrooms and galleries": "Salles privees et galeries d'exception",
    "VIP Treatment": "Traitement VIP",
    "Personalized experiences curated for you": "Des experiences personnalisees pensees pour vous",
    "A Visual Journey": "Un voyage visuel",
    "Every corner of KH Hotel tells a story of sophistication and grandeur":
      "Chaque recoin du KH Hotel raconte une histoire de raffinement et de grandeur",
    "Your Luxury Awaits": "Votre luxe vous attend",
    "Book your stay at KH Hotel and immerse yourself in an experience that transcends time":
      "Reservez votre sejour au KH Hotel et plongez dans une experience hors du temps",
    "Reserve Your Suite": "Reserver votre suite",
    "Where timeless elegance meets modern luxury":
      "Ou l'elegance intemporelle rencontre le luxe moderne",
    "Quick Links": "Liens rapides",
    "Rooms & Suites": "Chambres et suites",
    Contact: "Contact",
    "All rights reserved.": "Tous droits reserves.",
    "Change application language": "Changer la langue de l'application",
    "Choose your preferred language. The interface updates instantly across the app.":
      "Choisissez votre langue preferee. L'interface se met a jour instantanement dans toute l'application.",
    Trips: "Voyages",
    Favorites: "Favoris",
    "Recently viewed": "Recemment consultes",
    Bookings: "Reservations",
    Support: "Support",
    "Help and support": "Aide et support",
    Navigation: "Navigation",
    Menu: "Menu",
    "Sign out": "Se deconnecter",
    Dashboard: "Tableau de bord",
    "Sign in to continue": "Connectez-vous pour continuer",
    "Access to this dashboard requires authentication. Continue to launch the login flow.":
      "L'acces a cet espace necessite une connexion. Continuez pour lancer le flux d'authentification.",
    "Welcome Back": "Bon retour",
    "Sign in to your account": "Connectez-vous a votre compte",
    Password: "Mot de passe",
    "Signing in...": "Connexion...",
    "Don't have an account?": "Vous n'avez pas de compte ?",
    "Sign up": "S'inscrire",
    "Logged in successfully": "Connexion reussie",
    "Failed to login": "Echec de connexion",
    "Create Account": "Creer un compte",
    "Sign up to book your stay": "Inscrivez-vous pour reserver votre sejour",
    "Full Name": "Nom complet",
    "Creating account...": "Creation du compte...",
    "Already have an account?": "Vous avez deja un compte ?",
    "Log in": "Se connecter",
    "Account created successfully": "Compte cree avec succes",
    "Failed to sign up": "Echec de l'inscription",
    "Welcome back,": "Bon retour,",
    "Book Another Room": "Reserver une autre chambre",
    "Upcoming Stays": "Sejours a venir",
    "Past Bookings": "Reservations passees",
    "Check-in": "Arrivee",
    "Check-out": "Depart",
    Guests: "Voyageurs",
    "Total Price": "Prix total",
    "Special Requests": "Demandes speciales",
    "Complete Payment": "Finaliser le paiement",
    "Cancel Booking": "Annuler la reservation",
    "No bookings yet": "Aucune reservation pour le moment",
    "Start your luxury journey today": "Commencez votre experience de luxe des aujourd'hui",
    "Browse Rooms": "Voir les chambres",
    "Keep Booking": "Conserver la reservation",
    "Are you sure you want to cancel this booking? This action cannot be undone.":
      "Voulez-vous vraiment annuler cette reservation ? Cette action est irreversible.",
    "Booking cancelled successfully": "Reservation annulee avec succes",
    "Failed to cancel booking": "Echec de l'annulation de la reservation",
    "Reservation Confirmed": "Reservation confirmee",
    "View Reservation Details": "Voir les details de la reservation",
    "View My Bookings": "Voir mes reservations",
    "Return to Home": "Retour a l'accueil",
    "Need help? Contact us at +237 233 43 12 12":
      "Besoin d'aide ? Contactez-nous au +237 233 43 12 12",
    "Reservation not found": "Reservation introuvable",
    "Booking not found": "Reservation introuvable",
    "Payment Information": "Informations de paiement",
    "Booking Summary": "Resume de reservation",
    "Guest Name:": "Nom du client :",
    "Email:": "Email :",
    "Number of Guests:": "Nombre de voyageurs :",
    "Total Amount:": "Montant total :",
    "You will be redirected to Stripe's secure checkout page":
      "Vous serez redirige vers la page de paiement securisee de Stripe",
    "Your payment is processed securely by Stripe. We never store your card details.":
      "Votre paiement est traite de maniere securisee par Stripe. Nous ne stockons jamais vos donnees bancaires.",
    "For testing, use card number:": "Pour les tests, utilisez le numero de carte :",
    "Processing...": "Traitement...",
    "By completing this payment, you agree to our terms and conditions":
      "En finalisant ce paiement, vous acceptez nos conditions generales",
    "Payment Complete": "Paiement termine",
    "This booking has already been paid": "Cette reservation a deja ete payee",
    "View Invoice": "Voir la facture",
    "Back to Dashboard": "Retour au tableau de bord",
    "Redirecting to secure payment...": "Redirection vers le paiement securise...",
    "Failed to initiate payment": "Echec de l'initialisation du paiement",
    "Secure checkout with Stripe": "Paiement securise avec Stripe",
    "Booking #": "Reservation #",
    "Pay amount": "Payer",
    "Proceed to Payment": "Proceder au paiement",
    "Complete Your Booking": "Finalisez votre reservation",
    "Reserve your luxury experience": "Reservez votre experience de luxe",
    "Bed Type:": "Type de lit :",
    "Max Guests:": "Voyageurs max :",
    "Room Size:": "Taille de la chambre :",
    Amenities: "Equipements",
    "Booking Details": "Details de reservation",
    "Fill in your information to complete the reservation":
      "Renseignez vos informations pour finaliser la reservation",
    "Number of Guests": "Nombre de voyageurs",
    "Phone Number": "Numero de telephone",
    "Any special requirements or preferences...":
      "Des besoins particuliers ou des preferences...",
    nights: "nuits",
    night: "nuit",
    "Please fill in all required fields": "Veuillez remplir tous les champs obligatoires",
    "Maximum guests allowed for this room":
      "Nombre maximum de voyageurs autorises pour cette chambre",
    "Booking created successfully!": "Reservation creee avec succes !",
    "Failed to create booking": "Echec de la creation de la reservation",
    "Room not found": "Chambre introuvable",
    "Back to Rooms": "Retour aux chambres",
    "Your reservation is confirmed": "Votre reservation est confirmee",
    "A confirmation email has been sent to":
      "Un email de confirmation a ete envoye a",
    "Reservation Details": "Details de la reservation",
    "Check-in Instructions": "Instructions d'arrivee",
    Print: "Imprimer",
    Share: "Partager",
    "Reservation Not Found": "Reservation introuvable",
    "KH Hotel Reservation": "Reservation KH Hotel",
    "Check out my booking at KH Hotel!":
      "Decouvrez ma reservation au KH Hotel !",
    "Booking link copied to clipboard!":
      "Lien de reservation copie dans le presse-papiers !",
    "Total Stay": "Duree totale du sejour",
    Night: "Nuit",
    Nights: "Nuits",
    "Guest Information": "Informations client",
    Phone: "Telephone",
    "Not provided": "Non renseigne",
    "Arrive at the Hotel": "Arrivez a l'hotel",
    "Please arrive between 3:00 PM and 11:00 PM on your check-in date. Our concierge will be ready to welcome you.":
      "Veuillez arriver entre 15h00 et 23h00 le jour de votre arrivee. Notre concierge sera pret a vous accueillir.",
    "Present Your Confirmation": "Presentez votre confirmation",
    "Show this confirmation email or booking number at the front desk. We have your reservation ready.":
      "Presentez cet email de confirmation ou votre numero de reservation a la reception. Votre reservation est deja prete.",
    "Complete Check-in": "Finalisez l'enregistrement",
    "Our staff will assist with check-in formalities and provide your room key. Enjoy your stay!":
      "Notre equipe vous accompagnera pour les formalites d'arrivee et vous remettra la cle de votre chambre. Profitez bien de votre sejour !",
    "Price Summary": "Resume du prix",
    "Price per night": "Prix par nuit",
    "Number of nights": "Nombre de nuits",
    "Booking Status": "Statut de reservation",
    "Payment Status": "Statut du paiement",
    "Hotel Contact": "Contact de l'hotel",
    Address: "Adresse",
    "Call reception": "Appeler la reception",
    "Send us an email": "Nous envoyer un email",
    "Check-in time:": "Heure d'arrivee :",
    "Check-out time:": "Heure de depart :",
    confirmed: "Confirmee",
    pending: "En attente",
    cancelled: "Annulee",
    completed: "Terminee",
    paid: "Paye",
    refunded: "Rembourse",
    "Admin Dashboard": "Tableau de bord admin",
    "Manage your hotel operations": "Gerez les operations de votre hotel",
    "Access Denied": "Acces refuse",
    "You need admin privileges to access this page":
      "Vous devez avoir les droits administrateur pour acceder a cette page",
    "Total Revenue": "Revenus totaux",
    "Upcoming Bookings": "Reservations a venir",
    "Total Rooms": "Total des chambres",
    "Rooms Management": "Gestion des chambres",
    "Bookings Management": "Gestion des reservations",
    "Add Room": "Ajouter une chambre",
    Edit: "Modifier",
    "All Bookings": "Toutes les reservations",
    Guest: "Client",
    Pending: "En attente",
    Confirmed: "Confirmee",
    Completed: "Terminee",
    Cancelled: "Annulee",
    "Edit Room": "Modifier la chambre",
    "Add New Room": "Ajouter une nouvelle chambre",
    "Fill in the room details below":
      "Renseignez les informations de la chambre ci-dessous",
    "Room Name *": "Nom de la chambre *",
    "Description *": "Description *",
    "Room Type *": "Type de chambre *",
    "Price per Night *": "Prix par nuit *",
    "Max Guests *": "Voyageurs max *",
    "Bed Type *": "Type de lit *",
    "Size (m2) *": "Taille (m2) *",
    "Amenities (comma-separated)": "Equipements (separes par des virgules)",
    Cancel: "Annuler",
    Update: "Mettre a jour",
    Create: "Creer",
    "Please fill in all required room fields":
      "Veuillez remplir tous les champs obligatoires de la chambre",
    "Room updated successfully": "Chambre mise a jour avec succes",
    "Room created successfully": "Chambre creee avec succes",
    "Failed to save room": "Echec de l'enregistrement de la chambre",
    "Are you sure you want to delete this room?":
      "Voulez-vous vraiment supprimer cette chambre ?",
    "Room deleted successfully": "Chambre supprimee avec succes",
    "Failed to delete room": "Echec de la suppression de la chambre",
    "Booking status updated": "Statut de reservation mis a jour",
    "Failed to update booking status":
      "Echec de la mise a jour du statut de reservation",
    "e.g., Royal Suite": "ex. : Suite Royale",
    "Describe the room...": "Decrivez la chambre...",
    King: "King",
    "WiFi, TV, Mini Bar, Spa Bath": "WiFi, TV, Mini-bar, Bain spa",
    "Page Not Found": "Page introuvable",
    "Sorry, the page you are looking for doesn't exist.":
      "Desole, la page que vous recherchez n'existe pas.",
    "It may have been moved or deleted.": "Elle a peut-etre ete deplacee ou supprimee.",
    "Go Home": "Retour a l'accueil",
    "Recently viewed rooms": "Chambres recemment consultees",
    "Your recently viewed rooms will appear here as you explore the hotel.":
      "Vos chambres recemment consultees apparaitront ici au fur et a mesure de votre navigation.",
    "Favorite rooms": "Chambres favorites",
    "Save rooms you love to find them quickly later.":
      "Enregistrez vos chambres preferees pour les retrouver rapidement plus tard.",
    "Support center": "Centre de support",
    "Need help with a booking, payment, or special request? We are here for you.":
      "Besoin d'aide pour une reservation, un paiement ou une demande speciale ? Nous sommes la pour vous.",
    "Discover rooms": "Decouvrir les chambres",
    Email: "Email",
    "Log out": "Se deconnecter",
    "Open navigation": "Ouvrir la navigation",
    Deluxe: "Deluxe",
    Suite: "Suite",
    Presidential: "Presidentielle",
    Penthouse: "Penthouse",
    "from {start} to {end}": "du {start} au {end}",
    "Room view": "Vue de la chambre",
    Total: "Total",
    "/night": "/nuit",
    "Create Room": "Creer la chambre",
    "Update Room": "Mettre a jour la chambre",
  },
};

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
  dateLocale: Locale;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window === "undefined") return "fr";
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "en" || saved === "fr" ? saved : "fr";
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (key: string) => dictionaries[language][key] ?? key,
      dateLocale: language === "fr" ? fr : enUS,
    }),
    [language]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
