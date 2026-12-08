/* =============================================================================
   HELLER — OFFICIAL TEXT-ONLY CATALOG (heller.fr)
   heller.js — Suddiviso per Scala e Categoria (100% testuale, senza immagini)
   ============================================================================= */

const HELLER_MODELS = [
  // ===========================================================================
  // SCALA 1:8 — GRANDI CLASSICI (AUTO STRADALI & MOTO)
  // ===========================================================================
  { name: "Citroen 15 SIX Traction Avant", brand: "Heller", scale: "1:8", category: "Auto Stradali", kitCode: "Heller 80799", notes: "Catalogo Heller 1:8 — Auto Stradali" },
  { name: "Yamaha TY 125", brand: "Heller", scale: "1:8", category: "Moto", kitCode: "Heller 80984", notes: "Catalogo Heller 1:8 — Moto" },

  // ===========================================================================
  // SCALA 1:16 — AUTO STRADALI
  // ===========================================================================
  { name: "Citroen DS 19", brand: "Heller", scale: "1:16", category: "Auto Stradali", kitCode: "Heller 80795", notes: "Catalogo Heller 1:16 — Auto Stradali" },

  // ===========================================================================
  // SCALA 1:24 — AUTO STRADALI
  // ===========================================================================
  { name: "Mercedes-Benz 500 K Special Roadster", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80702", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Alfa Romeo 6C 1750 Zagato", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80703", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Autobus TN6 C2", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80759", notes: "Catalogo Heller 1:24 — Autobus Parigino" },
  { name: "Bentley Blower", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80722", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "BMW 328 Roadster", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80704", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Bugatti T 50", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80710", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Citroen 15 CV", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80763", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Citroen 2 CV", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80762", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Citroen 2CV AZU-B 250 Fourgonnette", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80766", notes: "Catalogo Heller 1:24 — Veicoli Commerciali" },
  { name: "Citroen 2CV Charleston", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80764", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Citroen B14 Normande", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80715", notes: "Catalogo Heller 1:24 — Auto Storiche" },
  { name: "Citroen C4 \"Splendid Hotel\"", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80718", notes: "Catalogo Heller 1:24 — Auto Storiche" },
  { name: "Citroen C4 Fire Brigade", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80719", notes: "Catalogo Heller 1:24 — Veicoli Emergenza" },
  { name: "Citroen HY + 15CV - Urban Barn Find", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80786", notes: "Catalogo Heller 1:24 — Set Doppio" },
  { name: "Citroen Mehari Gendarmerie", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80768", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Citroen Trefle", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80711", notes: "Catalogo Heller 1:24 — Auto Storiche" },
  { name: "Ferguson Petit Gris (TE-20)", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 81401", notes: "Catalogo Heller 1:24 — Trattori Agricoli" },
  { name: "Massey Ferguson 2680", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 81402", notes: "Catalogo Heller 1:24 — Trattori Agricoli" },
  { name: "Peugeot 205 GTI", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80705", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Renault 4 F4 Fourgonnette", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80758", notes: "Catalogo Heller 1:24 — Veicoli Commerciali" },
  { name: "Renault 4 TL/GTL Sun Roof", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80760", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Renault 4CV - Boutique Edition", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80761", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Renault 4TL/GTL", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80756", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Renault Estafette", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80742", notes: "Catalogo Heller 1:24 — Veicoli Commerciali" },
  { name: "Renault Estafette Gendarmerie", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80743", notes: "Catalogo Heller 1:24 — Veicoli Emergenza" },
  { name: "Renault Estafette Highroof", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80744", notes: "Catalogo Heller 1:24 — Veicoli Commerciali" },
  { name: "Renault R8 Gordini", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80700", notes: "Catalogo Heller 1:24 — Auto Stradali" },
  { name: "Talbot Lago Record", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80723", notes: "Catalogo Heller 1:24 — Auto Storiche" },
  { name: "Truck LB-141", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80778", notes: "Catalogo Heller 1:24 — Camion" },
  { name: "Car Transporter Trailer", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80780", notes: "Catalogo Heller 1:24 — Rimorchi" },
  { name: "Goods Trailer", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 80781", notes: "Catalogo Heller 1:24 — Rimorchi" },
  { name: "Trailer 3to", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 81403", notes: "Catalogo Heller 1:24 — Rimorchi Agricoli" },
  { name: "Bagged Bundle - French Vehicle Triple Pack", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 82701", notes: "Catalogo Heller 1:24 — Bundle" },
  { name: "Bagged Bundle - Sapeurs-Pompiers", brand: "Heller", scale: "1:24", category: "Auto Stradali", kitCode: "Heller 82702", notes: "Catalogo Heller 1:24 — Bundle" },

  // ===========================================================================
  // SCALA 1:24 — SPORT CAR, RALLY & FORMULA 1
  // ===========================================================================
  { name: "Alpine A110 (1600S)", brand: "Heller", scale: "1:24", category: "Rally", kitCode: "Heller 80731", notes: "Catalogo Heller 1:24 — Rally" },
  { name: "Citroen C4 WRC", brand: "Heller", scale: "1:24", category: "Rally", kitCode: "Heller 80755", notes: "Catalogo Heller 1:24 — Rally WRC" },
  { name: "Citroen DS3 WRC", brand: "Heller", scale: "1:24", category: "Rally", kitCode: "Heller 80757", notes: "Catalogo Heller 1:24 — Rally WRC" },
  { name: "Peugeot 205 EV 2 (Turbo 16)", brand: "Heller", scale: "1:24", category: "Rally", kitCode: "Heller 80717", notes: "Catalogo Heller 1:24 — Rally Gruppo B" },
  { name: "Renault R5 Turbo", brand: "Heller", scale: "1:24", category: "Rally", kitCode: "Heller 80716", notes: "Catalogo Heller 1:24 — Rally" },
  { name: "Lancia Beta Montecarlo Turbo", brand: "Heller", scale: "1:24", category: "Sport Car", kitCode: "Heller 80706", notes: "Catalogo Heller 1:24 — Endurance Gr.5" },
  { name: "Lancia Beta Montecarlo Turbo Short Tail", brand: "Heller", scale: "1:24", category: "Sport Car", kitCode: "Heller 80707", notes: "Catalogo Heller 1:24 — Endurance Gr.5" },
  { name: "Peugeot 905 EV 1", brand: "Heller", scale: "1:24", category: "Sport Car", kitCode: "Heller 80725", notes: "Catalogo Heller 1:24 — Le Mans Prototipo" },
  { name: "Gordini Racing Set", brand: "Heller", scale: "1:24", category: "Sport Car", kitCode: "Heller 80789", notes: "Catalogo Heller 1:24 — Set Corse" },
  { name: "Talbot Lago Grand Prix", brand: "Heller", scale: "1:24", category: "Formula 1", kitCode: "Heller 80724", notes: "Catalogo Heller 1:24 — Grand Prix Storica" },

  // ===========================================================================
  // SCALA 1:24 — DIORAMI & FIGURE
  // ===========================================================================
  { name: "Diorama Splendid Hotel", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 81201", notes: "Catalogo Heller 1:24 — Diorama" },
  { name: "Diorama Cities of Europe", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 81202", notes: "Catalogo Heller 1:24 — Diorama" },
  { name: "Sunset Orchard Farm Set", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 81205", notes: "Catalogo Heller 1:24 — Set Fattoria" },
  { name: "Bagged Bundle - Farm Set", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 82703", notes: "Catalogo Heller 1:24 — Bundle Fattoria" },
  { name: "Car Mechanics I", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 80791", notes: "Catalogo Heller 1:24 — Figure Meccanici" },
  { name: "Car Mechanics II", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 80792", notes: "Catalogo Heller 1:24 — Figure Meccanici" },
  { name: "Racing Team", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 80793", notes: "Catalogo Heller 1:24 — Figure Box Corse" },
  { name: "1970s City People", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 82751", notes: "Catalogo Heller 1:24 — Figure Civili" },
  { name: "Farmers", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 82752", notes: "Catalogo Heller 1:24 — Figure Agricole" },
  { name: "Firefighters", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 82753", notes: "Catalogo Heller 1:24 — Figure Pompieri" },
  { name: "French Gendarmerie Officers", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 82754", notes: "Catalogo Heller 1:24 — Figure Gendarmerie" },
  { name: "Grocer Family", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 82755", notes: "Catalogo Heller 1:24 — Figure Civili" },
  { name: "Road Workers", brand: "Heller", scale: "1:24", category: "Diorami", kitCode: "Heller 82756", notes: "Catalogo Heller 1:24 — Figure Operai" },

  // ===========================================================================
  // SCALA 1:35 — MEZZI MILITARI & DIORAMI
  // ===========================================================================
  { name: "Gepard", brand: "Heller", scale: "1:35", category: "Mezzi Militari", kitCode: "Heller 81140", notes: "Catalogo Heller 1:35 — Mezzi Militari" },
  { name: "GMC CCKW 353", brand: "Heller", scale: "1:35", category: "Mezzi Militari", kitCode: "Heller 81122", notes: "Catalogo Heller 1:35 — Camion Militare" },
  { name: "Leclerc T5/T6", brand: "Heller", scale: "1:35", category: "Mezzi Militari", kitCode: "Heller 81142", notes: "Catalogo Heller 1:35 — Carro Armato" },
  { name: "US 1/4 Ton Truck 'n Trailer", brand: "Heller", scale: "1:35", category: "Mezzi Militari", kitCode: "Heller 81131", notes: "Catalogo Heller 1:35 — Jeep & Rimorchio" },
  { name: "VAB 4x4 Ukraine", brand: "Heller", scale: "1:35", category: "Mezzi Militari", kitCode: "Heller 81149", notes: "Catalogo Heller 1:35 — Blindato Ruotato" },
  { name: "VAB 6x6", brand: "Heller", scale: "1:35", category: "Mezzi Militari", kitCode: "Heller 81143", notes: "Catalogo Heller 1:35 — Blindato Ruotato" },
  { name: "VBCI", brand: "Heller", scale: "1:35", category: "Mezzi Militari", kitCode: "Heller 81147", notes: "Catalogo Heller 1:35 — Blindato Fanteria" },
  { name: "French Mountain Troops", brand: "Heller", scale: "1:35", category: "Diorami", kitCode: "Heller 81148", notes: "Catalogo Heller 1:35 — Figure Militari" },
  { name: "Diorama Normandie", brand: "Heller", scale: "1:35", category: "Diorami", kitCode: "Heller 81251", notes: "Catalogo Heller 1:35 — Base Diorama" },
  { name: "Socle Diorama Campagne", brand: "Heller", scale: "1:35", category: "Diorami", kitCode: "Heller 81255", notes: "Catalogo Heller 1:35 — Base Diorama" },
  { name: "Socle Diorama Desert", brand: "Heller", scale: "1:35", category: "Diorami", kitCode: "Heller 81256", notes: "Catalogo Heller 1:35 — Base Diorama" },

  // ===========================================================================
  // SCALA 1:43 — AUTO STRADALI, SPORT CAR, RALLY & DIORAMI
  // ===========================================================================
  { name: "Porsche 928", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80151", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Alfa Romeo Alfasud", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80152", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Alpine A310", brand: "Heller", scale: "1:43", category: "Sport Car", kitCode: "Heller 80153", notes: "Catalogo Heller 1:43 — Sport Car" },
  { name: "BMW 630 CS", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80154", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Citroen 11 CV", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80155", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Citroen DS 19", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80156", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Jaguar XJ-S", brand: "Heller", scale: "1:43", category: "Sport Car", kitCode: "Heller 80157", notes: "Catalogo Heller 1:43 — Sport Car" },
  { name: "Mercedes-Benz 450 SL", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80158", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Mini", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80159", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Peugeot 203", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80160", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Peugeot 403", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80161", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Range Rover", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80162", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Renault 4 CV", brand: "Heller", scale: "1:43", category: "Auto Stradali", kitCode: "Heller 80163", notes: "Catalogo Heller 1:43 — Auto Stradali" },
  { name: "Mercedes C9", brand: "Heller", scale: "1:43", category: "Sport Car", kitCode: "Heller 80171", notes: "Catalogo Heller 1:43 — Endurance Gruppo C" },
  { name: "Peugeot 905", brand: "Heller", scale: "1:43", category: "Sport Car", kitCode: "Heller 80172", notes: "Catalogo Heller 1:43 — Endurance Gruppo C" },
  { name: "Porsche 962", brand: "Heller", scale: "1:43", category: "Sport Car", kitCode: "Heller 80173", notes: "Catalogo Heller 1:43 — Endurance Gruppo C" },
  { name: "Citroen C4 WRC Speed", brand: "Heller", scale: "1:43", category: "Rally", kitCode: "Heller 80174", notes: "Catalogo Heller 1:43 — Rally WRC" },
  { name: "Ford Focus WRC '01", brand: "Heller", scale: "1:43", category: "Rally", kitCode: "Heller 80175", notes: "Catalogo Heller 1:43 — Rally WRC" },
  { name: "Subaru Impreza WRC '02", brand: "Heller", scale: "1:43", category: "Rally", kitCode: "Heller 80176", notes: "Catalogo Heller 1:43 — Rally WRC" },
  { name: "Lancia Delta S4", brand: "Heller", scale: "1:43", category: "Rally", kitCode: "Heller 80177", notes: "Catalogo Heller 1:43 — Rally Gruppo B" },
  { name: "Peugeot 205 Turbo Rallye", brand: "Heller", scale: "1:43", category: "Rally", kitCode: "Heller 80178", notes: "Catalogo Heller 1:43 — Rally Gruppo B" },
  { name: "Peugeot 206 WRC '03", brand: "Heller", scale: "1:43", category: "Rally", kitCode: "Heller 80179", notes: "Catalogo Heller 1:43 — Rally WRC" },
  { name: "Renault R5 Turbo", brand: "Heller", scale: "1:43", category: "Rally", kitCode: "Heller 80180", notes: "Catalogo Heller 1:43 — Rally" },
  { name: "Piste Desert (Base Diorama)", brand: "Heller", scale: "1:43", category: "Diorami", kitCode: "Heller 80190", notes: "Catalogo Heller 1:43 — Base Diorama Rally" },

  // ===========================================================================
  // SCALA 1:48 — AEREI / VELIVOLI & ELICOTTERI
  // ===========================================================================
  { name: "Ecureuil H125 (AS 350 B3) Air Zermatt", brand: "Heller", scale: "1:48", category: "Aerei / Velivoli", kitCode: "Heller 80421", notes: "Catalogo Heller 1:48 — Elicotteri" },
  { name: "Mirage 2000 C", brand: "Heller", scale: "1:48", category: "Aerei / Velivoli", kitCode: "Heller 80425", notes: "Catalogo Heller 1:48 — Aerei Militari" },
  { name: "Mirage IV P", brand: "Heller", scale: "1:48", category: "Aerei / Velivoli", kitCode: "Heller 80492", notes: "Catalogo Heller 1:48 — Aerei Militari" },
  { name: "Pilatus PC-6 B2/H2 Turbo Porter", brand: "Heller", scale: "1:48", category: "Aerei / Velivoli", kitCode: "Heller 80422", notes: "Catalogo Heller 1:48 — Aerei" },
  { name: "SA 342 Gazelle", brand: "Heller", scale: "1:48", category: "Aerei / Velivoli", kitCode: "Heller 80423", notes: "Catalogo Heller 1:48 — Elicotteri" },

  // ===========================================================================
  // SCALA 1:72 — AEREI / VELIVOLI & ELICOTTERI
  // ===========================================================================
  { name: "Bloch 174", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80260", notes: "Catalogo Heller 1:72 — Aerei Storici" },
  { name: "Boeing 707-330B Lufthansa", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80452", notes: "Catalogo Heller 1:72 — Aerei Civili" },
  { name: "Breguet 693/2 - Heller Museum", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80261", notes: "Catalogo Heller 1:72 — Serie Museum" },
  { name: "C-2A Greyhound \"The Last\"", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80388", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "Canadair CL-215", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80370", notes: "Catalogo Heller 1:72 — Aerei Antincendio" },
  { name: "Canadair CL-415", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80373", notes: "Catalogo Heller 1:72 — Aerei Antincendio" },
  { name: "Concorde Air France", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80498", notes: "Catalogo Heller 1:72 — Aerei Supersonici" },
  { name: "E-2C Hawkeye", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80386", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "E-2C Hawkeye Marine Nationale", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80387", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "E-3B Awacs", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80497", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "F-16A (MLU) - NATO Alliance", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80290", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "F-16A (MLU) - Ukraine", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80291", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "F6F Hellcat", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80227", notes: "Catalogo Heller 1:72 — Aerei WWII" },
  { name: "F-86F Sabre / Canadair CL-13 B Sabre VI", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80228", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "FW 190 A5/A8/F8", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80230", notes: "Catalogo Heller 1:72 — Aerei WWII" },
  { name: "Ja-37 Jaktviggen", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80324", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "Ju-52/3m", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80380", notes: "Catalogo Heller 1:72 — Aerei WWII" },
  { name: "L-749 Constellation Air France", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80310", notes: "Catalogo Heller 1:72 — Aerei Civili" },
  { name: "Saab J-32 Lansen", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80325", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "Liore & Olivier 45 - Heller Museum", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80326", notes: "Catalogo Heller 1:72 — Serie Museum" },
  { name: "MD 450 Ouragan", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80250", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "Messerschmitt Bf 109 K-4", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80232", notes: "Catalogo Heller 1:72 — Aerei WWII" },
  { name: "Mirage 2000 C", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80321", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "Mirage 2000 N", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80322", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "Mirage III E", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80323", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "P-40 Kitty Hawk", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80233", notes: "Catalogo Heller 1:72 — Aerei WWII" },
  { name: "P-51 Mustang", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80234", notes: "Catalogo Heller 1:72 — Aerei WWII" },
  { name: "Potez 540 - Heller Museum", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80327", notes: "Catalogo Heller 1:72 — Serie Museum" },
  { name: "SA 316 Alouette III Gendarmerie", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80286", notes: "Catalogo Heller 1:72 — Elicotteri" },
  { name: "Saab 91 Safir", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80251", notes: "Catalogo Heller 1:72 — Aerei" },
  { name: "Spitfire", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80235", notes: "Catalogo Heller 1:72 — Aerei WWII" },
  { name: "SU-27 UB/P Ukraine", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80395", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "Super Constellation TWA", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80312", notes: "Catalogo Heller 1:72 — Aerei Civili" },
  { name: "Super Etendard", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80288", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "Super Puma AS 332 M1", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80344", notes: "Catalogo Heller 1:72 — Elicotteri" },
  { name: "T-28 Fennec / Trojan", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80252", notes: "Catalogo Heller 1:72 — Aerei" },
  { name: "Saab J-29 Tunnan", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80253", notes: "Catalogo Heller 1:72 — Aerei Militari" },
  { name: "UH-72A Lakota", brand: "Heller", scale: "1:72", category: "Aerei / Velivoli", kitCode: "Heller 80289", notes: "Catalogo Heller 1:72 — Elicotteri" },

  // ===========================================================================
  // SCALA 1:72 — MEZZI MILITARI & DIORAMI / FIGURE
  // ===========================================================================
  { name: "AMX 30/105", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79890", notes: "Catalogo Heller 1:72 — Mezzi Militari" },
  { name: "GMC CCKW 353", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79891", notes: "Catalogo Heller 1:72 — Mezzi Militari" },
  { name: "LCVP Landing Craft Vehicle & Personnel", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79892", notes: "Catalogo Heller 1:72 — Mezzo da Sbarco" },
  { name: "Leopard 2A4", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79893", notes: "Catalogo Heller 1:72 — Carro Armato" },
  { name: "M142 HIMARS (High Mobility Artillery Rocket System)", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79894", notes: "Catalogo Heller 1:72 — Artiglieria" },
  { name: "M4 Sherman D-Day", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79895", notes: "Catalogo Heller 1:72 — Carro Armato WWII" },
  { name: "M4A2 Sherman \"Division Leclerc\"", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79896", notes: "Catalogo Heller 1:72 — Carro Armato WWII" },
  { name: "Panzerhaubitze 2000 (PzH 2000)", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79897", notes: "Catalogo Heller 1:72 — Artiglieria Semovente" },
  { name: "Somua S35", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79898", notes: "Catalogo Heller 1:72 — Carro Armato WWII" },
  { name: "US 1/4 Ton Truck & Trailer", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79899", notes: "Catalogo Heller 1:72 — Jeep & Rimorchio" },
  { name: "VAB 4x4", brand: "Heller", scale: "1:72", category: "Mezzi Militari", kitCode: "Heller 79900", notes: "Catalogo Heller 1:72 — Blindato Ruotato" },
  { name: "Normandy Airwar (Set Diorama)", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 80470", notes: "Catalogo Heller 1:72 — Diorama D-Day" },
  { name: "Omaha Beach (Set Diorama)", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 80471", notes: "Catalogo Heller 1:72 — Diorama D-Day" },
  { name: "Sainte-Mère-Eglise (Set Diorama)", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 80472", notes: "Catalogo Heller 1:72 — Diorama D-Day" },
  { name: "British Infantry", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49601", notes: "Catalogo Heller 1:72 — Figure Militari" },
  { name: "British Infantry 8th Army", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49602", notes: "Catalogo Heller 1:72 — Figure Militari" },
  { name: "British Commandos", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49603", notes: "Catalogo Heller 1:72 — Figure Militari" },
  { name: "British Paratroopers", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49604", notes: "Catalogo Heller 1:72 — Figure Militari" },
  { name: "French Infantry", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49605", notes: "Catalogo Heller 1:72 — Figure Militari" },
  { name: "German Infantry", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49606", notes: "Catalogo Heller 1:72 — Figure Militari" },
  { name: "German Panzergrenadiers", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49607", notes: "Catalogo Heller 1:72 — Figure Militari" },
  { name: "German Luftwaffe Personnel", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49608", notes: "Catalogo Heller 1:72 — Figure Aviazione" },
  { name: "Russian Infantry", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49609", notes: "Catalogo Heller 1:72 — Figure Militari" },
  { name: "US Air Force Personnel", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49610", notes: "Catalogo Heller 1:72 — Figure Aviazione" },
  { name: "US Infantry", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49611", notes: "Catalogo Heller 1:72 — Figure Militari" },
  { name: "US Paratroopers", brand: "Heller", scale: "1:72", category: "Diorami", kitCode: "Heller 49612", notes: "Catalogo Heller 1:72 — Figure Militari" },

  // ===========================================================================
  // SCALA 1:75, 1:96, 1:100, 1:125, 1:144, 1:150, 1:200, 1:400, 1:650
  // NAVI / VELIERI, AEREI DI LINEA, SPAZIO & MONUMENTI
  // ===========================================================================
  { name: "Nina", brand: "Heller", scale: "1:75", category: "Navi / Sottomarini", kitCode: "Heller 80814", notes: "Catalogo Heller 1:75 — Caravella Storica" },
  { name: "Pinta", brand: "Heller", scale: "1:75", category: "Navi / Sottomarini", kitCode: "Heller 80815", notes: "Catalogo Heller 1:75 — Caravella Storica" },
  { name: "Santa Maria", brand: "Heller", scale: "1:75", category: "Navi / Sottomarini", kitCode: "Heller 80816", notes: "Catalogo Heller 1:75 — Caravella Storica" },
  { name: "Bagged Bundle - Christopher Columbus Trio", brand: "Heller", scale: "1:75", category: "Navi / Sottomarini", kitCode: "Heller 82704", notes: "Catalogo Heller 1:75 — Trio Caravelle" },
  { name: "Golden Hind", brand: "Heller", scale: "1:96", category: "Navi / Sottomarini", kitCode: "Heller 80820", notes: "Catalogo Heller 1:96 — Veliero Storico" },
  { name: "HMS Victory", brand: "Heller", scale: "1:100", category: "Navi / Sottomarini", kitCode: "Heller 80897", notes: "Catalogo Heller 1:100 — Veliero Storico" },
  { name: "Soleil Royal", brand: "Heller", scale: "1:100", category: "Navi / Sottomarini", kitCode: "Heller 80899", notes: "Catalogo Heller 1:100 — Veliero Storico" },
  { name: "Airbus A380 Air France", brand: "Heller", scale: "1:125", category: "Aerei / Velivoli", kitCode: "Heller 80499", notes: "Catalogo Heller 1:125 — Aerei Civili" },
  { name: "Airbus A320 Air France", brand: "Heller", scale: "1:125", category: "Aerei / Velivoli", kitCode: "Heller 80455", notes: "Catalogo Heller 1:125 — Aerei Civili" },
  { name: "Concorde Air France", brand: "Heller", scale: "1:125", category: "Aerei / Velivoli", kitCode: "Heller 80456", notes: "Catalogo Heller 1:125 — Aerei Supersonici" },
  { name: "Lockheed L-1011 Tristar", brand: "Heller", scale: "1:125", category: "Aerei / Velivoli", kitCode: "Heller 80457", notes: "Catalogo Heller 1:125 — Aerei Civili" },
  { name: "Ariane 5", brand: "Heller", scale: "1:125", category: "Sci-Fi / Gunpla", kitCode: "Heller 80458", notes: "Catalogo Heller 1:125 — Lanciatore Spaziale" },
  { name: "Thonier Armor", brand: "Heller", scale: "1:125", category: "Navi / Sottomarini", kitCode: "Heller 80614", notes: "Catalogo Heller 1:125 — Imbarcazione" },
  { name: "A-10 Thunderbolt II", brand: "Heller", scale: "1:144", category: "Aerei / Velivoli", kitCode: "Heller 80200", notes: "Catalogo Heller 1:144 — Aerei Militari" },
  { name: "Le Glorieux", brand: "Heller", scale: "1:150", category: "Navi / Sottomarini", kitCode: "Heller 80892", notes: "Catalogo Heller 1:150 — Veliero Storico" },
  { name: "Le Superbe", brand: "Heller", scale: "1:150", category: "Navi / Sottomarini", kitCode: "Heller 80893", notes: "Catalogo Heller 1:150 — Veliero Storico" },
  { name: "Flying Cloud", brand: "Heller", scale: "1:200", category: "Navi / Sottomarini", kitCode: "Heller 80615", notes: "Catalogo Heller 1:200 — Veliero" },
  { name: "Galion", brand: "Heller", scale: "1:200", category: "Navi / Sottomarini", kitCode: "Heller 80616", notes: "Catalogo Heller 1:200 — Veliero" },
  { name: "Smit Rotterdam / Smit London", brand: "Heller", scale: "1:200", category: "Navi / Sottomarini", kitCode: "Heller 80620", notes: "Catalogo Heller 1:200 — Rimorchiatore" },
  { name: "Titanic Searcher \"Le Suroit\"", brand: "Heller", scale: "1:200", category: "Navi / Sottomarini", kitCode: "Heller 80621", notes: "Catalogo Heller 1:200 — Nave Oceanografica" },
  { name: "Twin Set Jean Bart + Utrecht", brand: "Heller", scale: "1:200", category: "Navi / Sottomarini", kitCode: "Heller 80622", notes: "Catalogo Heller 1:200 — Twin Set Navale" },
  { name: "Twin Set Roc Amadour + Bordasteinur", brand: "Heller", scale: "1:200", category: "Navi / Sottomarini", kitCode: "Heller 80623", notes: "Catalogo Heller 1:200 — Twin Set Pescherecci" },
  { name: "Twin Set Volontaire + Marie Jeanne", brand: "Heller", scale: "1:200", category: "Navi / Sottomarini", kitCode: "Heller 80624", notes: "Catalogo Heller 1:200 — Twin Set Navale" },
  { name: "Charles de Gaulle (Portaerei)", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81090", notes: "Catalogo Heller 1:400 — Portaerei" },
  { name: "Escorteurs Rapides E 50", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81041", notes: "Catalogo Heller 1:400 — Nave Militare" },
  { name: "Escorteurs Rapides E 52", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81042", notes: "Catalogo Heller 1:400 — Nave Militare" },
  { name: "Frégate La Fayette", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81043", notes: "Catalogo Heller 1:400 — Fregata" },
  { name: "Jeanne d'Arc", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81044", notes: "Catalogo Heller 1:400 — Portaelicotteri" },
  { name: "Twin Set Bismarck + Tirpitz", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81085", notes: "Catalogo Heller 1:400 — Corazzate WWII" },
  { name: "Twin Set Marceau + Destroyer Z31", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81086", notes: "Catalogo Heller 1:400 — Cacciatorpediniere" },
  { name: "Submarine S/M Redoutable", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81045", notes: "Catalogo Heller 1:400 — Sottomarino Nucleare" },
  { name: "U-Boat Type VII C", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81046", notes: "Catalogo Heller 1:400 — Sottomarino WWII" },
  { name: "Victor Schoelcher - Commandant Riviere", brand: "Heller", scale: "1:400", category: "Navi / Sottomarini", kitCode: "Heller 81047", notes: "Catalogo Heller 1:400 — Nave Militare" },
  { name: "Tour Eiffel", brand: "Heller", scale: "1:650", category: "Altro", kitCode: "Heller 80699", notes: "Catalogo Heller 1:650 — Monumento" }
];
