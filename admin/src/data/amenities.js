/** Équipements proposés d'un clic dans les fiches : pictogramme, français, anglais. */
const list = (rows) => rows.map(([icon, fr, en]) => ({ icon, label: { fr, en } }));

export const AMENITIES = {
  logements: list([
    ["Snowflake", "Climatisation", "Air conditioning"],
    ["Wifi", "Wi-Fi", "Wi-Fi"],
    ["Zap", "Groupe électrogène", "Generator"],
    ["Sun", "Eau chaude", "Hot water"],
    ["Waves", "Piscine", "Swimming pool"],
    ["UtensilsCrossed", "Cuisine équipée", "Fitted kitchen"],
    ["Shirt", "Lave-linge", "Washing machine"],
    ["Star", "Télévision", "Television"],
    ["Car", "Parking", "Parking"],
    ["ShieldCheck", "Gardiennage", "Security guard"],
    ["Trees", "Jardin", "Garden"],
    ["Sun", "Terrasse ou balcon", "Terrace or balcony"],
    ["Building2", "Ascenseur", "Lift"],
    ["Briefcase", "Bureau", "Desk"],
    ["Baby", "Lit bébé", "Cot"],
  ]),
  vehicules: list([
    ["Snowflake", "Climatisation", "Air conditioning"],
    ["Gauge", "Boîte automatique", "Automatic gearbox"],
    ["Phone", "Bluetooth", "Bluetooth"],
    ["Star", "CarPlay et Android Auto", "CarPlay and Android Auto"],
    ["MapPin", "GPS", "Sat nav"],
    ["ShieldCheck", "Caméra de recul", "Reversing camera"],
    ["Baby", "Attaches ISOFIX", "ISOFIX anchors"],
    ["Zap", "Prise USB", "USB socket"],
    ["Wifi", "Wi-Fi à bord", "On-board Wi-Fi"],
    ["Sparkles", "Intérieur cuir", "Leather interior"],
    ["Luggage", "Grand coffre", "Large boot"],
    ["Route", "Quatre roues motrices", "Four-wheel drive"],
  ]),
};
