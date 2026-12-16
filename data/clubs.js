const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* ===== DATOS ===== */
const RAW=`Real Madrid|RMA|España|LaLiga|92,90,87|#fff,#d8d8e8,0|#1c1f3a,#f5c518,0
FC Barcelona|BAR|España|LaLiga|90,89,84|#a50044,#004d98,1|#f4d03f,#222,0
Atlético de Madrid|ATM|España|LaLiga|84,85,87|#e5252b,#fff,1|#1b2a6b,#e5252b,0
Sevilla|SEV|España|LaLiga|78,78,77|#fff,#d4141c,0|#111,#d4141c,0
Valencia|VAL|España|LaLiga|74,75,74|#fff,#111,0|#f58a07,#111,0
Manchester City|MCI|Inglaterra|Premier|93,92,88|#6cabdd,#fff,0|#5a1b6b,#f5c518,0
Manchester United|MUN|Inglaterra|Premier|80,79,77|#da291c,#111,0|#fff,#111,0
Liverpool|LIV|Inglaterra|Premier|90,88,86|#c8102e,#fff,0|#1f2a44,#f5c518,0
Arsenal|ARS|Inglaterra|Premier|88,87,88|#e4122b,#fff,0|#f5c518,#1f2a44,0
Chelsea|CHE|Inglaterra|Premier|82,83,80|#034694,#fff,0|#f5c518,#111,0
Juventus|JUV|Italia|Serie A|82,82,86|#fff,#111,1|#1f2a44,#f5c518,0
AC Milan|MIL|Italia|Serie A|83,82,81|#e4001b,#111,1|#fff,#e4001b,0
Inter de Milán|INT|Italia|Serie A|86,85,87|#0a3a8a,#111,1|#fff,#0a3a8a,0
Napoli|NAP|Italia|Serie A|82,81,80|#12a0d7,#fff,0|#fff,#12a0d7,0
Roma|ROM|Italia|Serie A|78,78,79|#8e1f2f,#f0bc42,0|#fff,#8e1f2f,0
Bayern Múnich|BAY|Alemania|Bundesliga|93,89,85|#dc052d,#fff,0|#1f2a44,#dc052d,0
Borussia Dortmund|BVB|Alemania|Bundesliga|85,81,76|#fde100,#111,0|#111,#fde100,0
Bayer Leverkusen|B04|Alemania|Bundesliga|86,85,80|#e32221,#111,0|#111,#e32221,0
Boca Juniors|BOC|Argentina|Liga Arg.|74,73,75|#0b2e7b,#f5c518,4|#f5c518,#0b2e7b,0
River Plate|RIV|Argentina|Liga Arg.|77,76,74|#fff,#e31b23,2|#111,#e31b23,0
Racing Club|RAC|Argentina|Liga Arg.|72,72,71|#7fc9ee,#fff,1|#fff,#7fc9ee,0
Independiente|IND|Argentina|Liga Arg.|70,70,70|#d4141c,#fff,0|#fff,#d4141c,0
PSG|PSG|Francia|Ligue 1|90,86,82|#0a1f5c,#d4141c,5|#fff,#0a1f5c,0
Ajax|AJX|Países Bajos|Eredivisie|76,77,73|#fff,#d4141c,5|#1f2a44,#6cabdd,0
Benfica|BEN|Portugal|Primeira|79,78,78|#e31b23,#fff,0|#fff,#e31b23,0
Flamengo|FLA|Brasil|Brasileirão|78,77,75|#d4141c,#111,4|#fff,#d4141c,0
Tottenham|TOT|Inglaterra|Premier|84,83,80|#fff,#132257,0|#1f2a44,#fff,0
Athletic Club|ATH|España|LaLiga|77,77,77|#e5252b,#fff,1|#111,#e5252b,0
Lazio|LAZ|Italia|Serie A|76,76,75|#87ceeb,#fff,0|#fff,#87ceeb,0
Porto|POR|Portugal|Primeira|77,77,78|#0b3d91,#fff,1|#fff,#0b3d91,0
Sporting CP|SCP|Portugal|Primeira|76,76,76|#0a7a3d,#fff,4|#fff,#0a7a3d,0
Palmeiras|PAL|Brasil|Brasileirão|77,76,76|#0a7a3d,#fff,0|#fff,#0a7a3d,0
Santos|SAN|Brasil|Brasileirão|79,78,75|#fff,#111,0|#111,#fff,0
São Paulo|SAO|Brasil|Brasileirão|78,78,77|#fff,#e0202a,1|#e0202a,#111,0
Corinthians|COR|Brasil|Brasileirão|77,78,78|#fff,#111,0|#111,#fff,0
Fluminense|FLU|Brasil|Brasileirão|78,78,77|#7a0a2b,#0a7a3a,1|#fff,#7a0a2b,0
Atlético Mineiro|CAM|Brasil|Brasileirão|79,77,76|#111,#fff,1|#fff,#111,0
Grêmio|GRE|Brasil|Brasileirão|77,76,76|#0a8fd8,#111,1|#111,#0a8fd8,0
Botafogo|BOT|Brasil|Brasileirão|78,77,76|#111,#fff,1|#fff,#111,0
Internacional|INR|Brasil|Brasileirão|77,77,76|#e0202a,#fff,0|#fff,#e0202a,0
Peñarol|PEN|Uruguay|Liga Uru.|76,75,75|#f7d417,#111,1|#111,#f7d417,0||assets/crests/PEN.webp
Nacional|NAC|Uruguay|Liga Uru.|75,74,75|#fff,#1b3f9b,0|#1b3f9b,#fff,0||assets/crests/NAC.webp
Colo-Colo|COL|Chile|Liga Chi.|74,73,74|#fff,#111,0|#111,#fff,0||assets/crests/COL.webp
Universidad de Chile|UCH|Chile|Liga Chi.|73,72,72|#1b3f9b,#e0202a,0|#fff,#1b3f9b,0||assets/crests/UCH.webp
Atlético Nacional|ANA|Colombia|Liga Col.|75,74,74|#fff,#0a7a3a,1|#0a7a3a,#fff,0||assets/crests/ANA.webp
Millonarios|MLL|Colombia|Liga Col.|73,73,72|#1b3f9b,#fff,0|#fff,#1b3f9b,0||assets/crests/MLL.webp
LDU Quito|LDU|Ecuador|Liga Ecu.|72,72,72|#fff,#1b3f9b,0|#1b3f9b,#fff,0||assets/crests/LDU.webp
Barcelona SC|BSC|Ecuador|Liga Ecu.|71,70,71|#f7d417,#111,0|#111,#f7d417,0||assets/crests/BSC.webp
Olimpia|OLI|Paraguay|Liga Par.|72,71,72|#fff,#111,1|#111,#fff,0||assets/crests/OLI.webp
Cerro Porteño|CER|Paraguay|Liga Par.|71,70,71|#1b3f9b,#e0202a,1|#fff,#1b3f9b,0||assets/crests/CER.webp
Alianza Lima|ALI|Perú|Liga Per.|70,69,69|#1b3f9b,#fff,1|#fff,#1b3f9b,0||assets/crests/ALI.webp
Universitario|UNI|Perú|Liga Per.|70,69,70|#fff,#e8c34f,0|#e8c34f,#111,0||assets/crests/UNI.webp
San Lorenzo|SLO|Argentina|Liga Arg.|74,73,73|#1b3f9b,#e0202a,1|#fff,#1b3f9b,0
Estudiantes|EST|Argentina|Liga Arg.|75,74,74|#fff,#e0202a,1|#e0202a,#fff,0
Vélez Sarsfield|VEL|Argentina|Liga Arg.|75,74,74|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Celtic|CEL|Escocia|Premiership|73,72,72|#0a7a3a,#fff,1|#fff,#0a7a3a,0||assets/crests/CEL.webp
Galatasaray|GAL|Turquía|Süper Lig|75,74,73|#e0202a,#f7d417,1|#f7d417,#e0202a,0
Olympique de Marsella|OLM|Francia|Ligue 1|75,74,73|#fff,#0a8fd8,0|#0a8fd8,#fff,0
Mónaco|MON|Francia|Ligue 1|74,74,72|#e0202a,#fff,1|#fff,#e0202a,0
PSV|PSV|Países Bajos|Eredivisie|76,75,74|#e0202a,#fff,1|#fff,#e0202a,0
Feyenoord|FEY|Países Bajos|Eredivisie|75,74,73|#e0202a,#fff,0|#111,#e0202a,0
Atalanta|ATA|Italia|Serie A|79,78,76|#1b3f9b,#111,1|#fff,#1b3f9b,0
Villarreal|VIL|España|LaLiga|75,75,74|#f7d417,#1b3f9b,0|#1b3f9b,#f7d417,0
Newcastle|NEW|Inglaterra|Premier|78,77,76|#fff,#111,1|#111,#0a8fd8,0
Aston Villa|AVL|Inglaterra|Premier|78,77,76|#7a0a2b,#0a8fd8,0|#fff,#7a0a2b,0
West Ham|WHU|Inglaterra|Premier|77,77,76|#7a263a,#1bb1e7,0|#fff,#7a263a,0
Brighton|BHA|Inglaterra|Premier|76,77,74|#0057b8,#fff,1|#f5c518,#111,0
Crystal Palace|CRY|Inglaterra|Premier|75,75,75|#1b458f,#c4122e,1|#fff,#1b458f,0
Everton|EVE|Inglaterra|Premier|73,73,74|#003399,#fff,0|#f5c518,#003399,0
Real Sociedad|RSO|España|LaLiga|79,79,78|#0b4fa0,#fff,1|#fff,#0b4fa0,0
Real Betis|BET|España|LaLiga|77,77,75|#0bb363,#fff,1|#fff,#0bb363,0
Celta de Vigo|RCV|España|LaLiga|74,73,72|#8ac3ee,#fff,0|#fff,#8ac3ee,0
Osasuna|OSA|España|LaLiga|72,72,73|#d91a21,#0a1d4a,0|#0a1d4a,#d91a21,0
Girona|GIR|España|LaLiga|75,74,72|#e30613,#fff,1|#fff,#e30613,0
Fiorentina|FIO|Italia|Serie A|75,74,73|#6a2a8a,#fff,0|#fff,#6a2a8a,0
Bologna|BOL|Italia|Serie A|74,73,72|#a51c30,#1b3f9b,1|#fff,#a51c30,0
Torino|TOR|Italia|Serie A|72,72,72|#7a0a2b,#fff,0|#fff,#7a0a2b,0
Udinese|UDI|Italia|Serie A|72,71,71|#fff,#111,1|#111,#fff,0
Génova|GEN|Italia|Serie A|71,71,71|#a51c30,#1b3f9b,1|#fff,#a51c30,0
Vasco da Gama|VAS|Brasil|Brasileirão|75,74,73|#fff,#111,1|#111,#fff,0
Cruzeiro|CRU|Brasil|Brasileirão|75,74,73|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Lanús|LAN|Argentina|Liga Arg.|71,71,71|#7a0a2b,#fff,0|#fff,#7a0a2b,0
Talleres|TAL|Argentina|Liga Arg.|71,70,71|#1b3f9b,#fff,1|#fff,#1b3f9b,0
Rosario Central|ROC|Argentina|Liga Arg.|72,71,71|#f7d417,#1b3f9b,1|#1b3f9b,#f7d417,0
Newell's Old Boys|NEL|Argentina|Liga Arg.|71,70,70|#e0202a,#111,1|#111,#e0202a,0
Argentinos Juniors|ARJ|Argentina|Liga Arg.|70,70,70|#e0202a,#fff,1|#fff,#e0202a,0
RB Leipzig|RBL|Alemania|Bundesliga|83,82,81|#fff,#e0202a,0|#e0202a,#fff,0
Eintracht Fráncfort|SGE|Alemania|Bundesliga|79,78,77|#111,#e0202a,0|#e0202a,#111,0
VfB Stuttgart|STU|Alemania|Bundesliga|80,79,78|#fff,#e0202a,0|#e0202a,#fff,0
VfL Wolfsburg|WOB|Alemania|Bundesliga|75,74,73|#0a7a3a,#fff,0|#fff,#0a7a3a,0
Borussia Mönchengladbach|BMG|Alemania|Bundesliga|76,75,74|#fff,#0a7a3a,0|#0a7a3a,#fff,0
Werder Bremen|SVW|Alemania|Bundesliga|74,73,72|#0a7a3a,#fff,0|#fff,#0a7a3a,0
SC Friburgo|SCF|Alemania|Bundesliga|76,75,74|#e0202a,#111,0|#111,#e0202a,0
TSG Hoffenheim|TSG|Alemania|Bundesliga|75,74,73|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Unión Berlín|FCU|Alemania|Bundesliga|73,72,71|#e0202a,#fff,0|#fff,#e0202a,0
Olympique de Lyon|OLY|Francia|Ligue 1|78,77,76|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Lille|LIL|Francia|Ligue 1|77,76,75|#e0202a,#1b3f9b,0|#1b3f9b,#e0202a,0
Niza|NIC|Francia|Ligue 1|75,74,73|#e0202a,#111,0|#111,#e0202a,0
Lens|LEN|Francia|Ligue 1|76,75,74|#f7d417,#e0202a,0|#e0202a,#f7d417,0
Rennes|REN|Francia|Ligue 1|76,75,74|#e0202a,#111,0|#111,#e0202a,0
Estrasburgo|STR|Francia|Ligue 1|72,71,70|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Nantes|NAN|Francia|Ligue 1|72,71,70|#f7d417,#0a7a3a,0|#0a7a3a,#f7d417,0
Toulouse|TOU|Francia|Ligue 1|72,71,70|#6a2a8a,#fff,0|#fff,#6a2a8a,0
Brest|BRE|Francia|Ligue 1|72,71,70|#e0202a,#fff,0|#fff,#e0202a,0
Leeds United|LEE|Inglaterra|Premier|74,73,72|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Leicester City|LEI|Inglaterra|Championship|73,72,71|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Southampton|SOU|Inglaterra|Championship|72,71,70|#e0202a,#fff,0|#fff,#e0202a,0
Sunderland|SUN|Inglaterra|Premier|72,71,70|#e0202a,#fff,1|#fff,#e0202a,0
Burnley|BUR|Inglaterra|Premier|72,71,70|#7a0a2b,#1b3f9b,0|#1b3f9b,#7a0a2b,0
Norwich City|NOR|Inglaterra|Championship|70,69,68|#f7d417,#0a7a3a,0|#0a7a3a,#f7d417,0
Sheffield United|SHU|Inglaterra|Championship|70,69,68|#e0202a,#fff,0|#fff,#e0202a,0
Middlesbrough|MID|Inglaterra|Championship|70,69,68|#e0202a,#fff,0|#fff,#e0202a,0
Watford|WAT|Inglaterra|Championship|69,68,67|#f7d417,#111,0|#111,#f7d417,0
West Bromwich Albion|WBA|Inglaterra|Championship|70,69,68|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Swansea City|SWA|Inglaterra|Championship|69,68,67|#fff,#111,0|#111,#fff,0
Coventry City|COV|Inglaterra|Championship|69,68,67|#0a8fd8,#fff,0|#fff,#0a8fd8,0
Almería|ALM|España|Segunda|71,70,69|#e0202a,#fff,0|#fff,#e0202a,0
Cádiz|CAD|España|Segunda|69,68,67|#f7d417,#1b3f9b,0|#1b3f9b,#f7d417,0
Elche|ELC|España|LaLiga|71,70,69|#fff,#0a7a3a,4|#0a7a3a,#fff,0
Granada|GRA|España|Segunda|70,69,68|#e0202a,#fff,0|#fff,#e0202a,0
Levante|LEV|España|LaLiga|71,70,70|#e0202a,#1b3f9b,1|#1b3f9b,#e0202a,0
Real Oviedo|OVI|España|LaLiga|70,70,69|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Real Zaragoza|ZAR|España|Segunda|69,68,67|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Sporting de Gijón|SPG|España|Segunda|69,68,67|#e0202a,#fff,0|#fff,#e0202a,0
Racing de Santander|RSA|España|Segunda|68,67,66|#0a7a3a,#fff,0|#fff,#0a7a3a,0
Deportivo La Coruña|DEP|España|Segunda|69,68,67|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Málaga|MAL|España|Segunda|69,68,67|#0a8fd8,#fff,0|#fff,#0a8fd8,0
Eibar|EIB|España|Segunda|68,67,66|#1b3f9b,#7a0a2b,0|#7a0a2b,#1b3f9b,0
Parma|PAR|Italia|Serie A|72,71,70|#fff,#f7d417,0|#f7d417,#fff,0
Palermo|PLM|Italia|Serie B|71,70,69|#6a2a8a,#fff,0|#fff,#6a2a8a,0
Sampdoria|SAM|Italia|Serie B|71,70,69|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Venezia|VEN|Italia|Serie B|70,69,68|#0a7a3a,#111,0|#111,#0a7a3a,0
Cremonese|CRE|Italia|Serie A|71,70,69|#e0202a,#888,1|#fff,#e0202a,0
Spezia|SPE|Italia|Serie B|68,67,66|#fff,#111,0|#111,#fff,0
Bari|BRI|Italia|Serie B|69,68,67|#fff,#e0202a,0|#e0202a,#fff,0
Pisa|PIS|Italia|Serie A|70,70,69|#1b3f9b,#111,1|#111,#1b3f9b,0
Cesena|CES|Italia|Serie B|67,66,65|#fff,#111,0|#111,#fff,0
Modena|MOD|Italia|Serie B|67,66,65|#f7d417,#1b3f9b,0|#1b3f9b,#f7d417,0
Brescia|BRS|Italia|Serie B|68,67,66|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Frosinone|FRO|Italia|Serie B|67,66,65|#f7d417,#1b3f9b,0|#1b3f9b,#f7d417,0
Hamburgo|HSV|Alemania|Bundesliga|73,72,71|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Schalke 04|S04|Alemania|2. Bundesliga|72,71,70|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Hannover 96|H96|Alemania|2. Bundesliga|69,68,67|#0a7a3a,#111,0|#111,#0a7a3a,0
Hertha Berlín|BH1|Alemania|2. Bundesliga|70,69,68|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Fortuna Düsseldorf|F95|Alemania|2. Bundesliga|69,68,67|#e0202a,#fff,0|#fff,#e0202a,0
Colonia|KOE|Alemania|Bundesliga|72,71,70|#fff,#e0202a,0|#e0202a,#fff,0
Núremberg|FCN|Alemania|2. Bundesliga|68,67,66|#e0202a,#111,0|#111,#e0202a,0
Karlsruher SC|KSC|Alemania|2. Bundesliga|67,66,65|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Kaiserslautern|FCK|Alemania|2. Bundesliga|68,67,66|#e0202a,#fff,0|#fff,#e0202a,0
St. Pauli|STP|Alemania|Bundesliga|71,70,70|#7a0a2b,#fff,0|#fff,#7a0a2b,0
Paderborn|SC1|Alemania|2. Bundesliga|67,66,65|#1b3f9b,#111,0|#111,#1b3f9b,0
Magdeburgo|MAG|Alemania|2. Bundesliga|67,66,65|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Saint-Étienne|STE|Francia|Ligue 1|72,71,70|#0a7a3a,#fff,0|#fff,#0a7a3a,0
Burdeos|BOR|Francia|Ligue 2|70,69,68|#1c2a4a,#fff,0|#fff,#1c2a4a,0
Metz|MET|Francia|Ligue 1|71,70,69|#7a0a2b,#fff,0|#fff,#7a0a2b,0
Auxerre|AUX|Francia|Ligue 1|72,71,70|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Angers|ANG|Francia|Ligue 1|70,70,69|#111,#fff,1|#fff,#111,0
Le Havre|HAV|Francia|Ligue 1|70,69,69|#0a8fd8,#1b3f9b,0|#1b3f9b,#0a8fd8,0
Lorient|LOR|Francia|Ligue 1|71,70,69|#f28c28,#111,0|#fff,#f28c28,0
Montpellier|MTP|Francia|Ligue 2|69,68,67|#1b3f9b,#f28c28,0|#f28c28,#1b3f9b,0
Caen|CAE|Francia|Ligue 2|67,66,65|#1b3f9b,#0a8fd8,0|#fff,#1b3f9b,0
Guingamp|GUI|Francia|Ligue 2|67,66,65|#e0202a,#111,0|#111,#e0202a,0
Troyes|TRO|Francia|Ligue 2|67,66,65|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Amiens|AMI|Francia|Ligue 2|66,65,64|#fff,#111,0|#111,#fff,0
Bahia|BAH|Brasil|Brasileirão|75,74,73|#1b3f9b,#e0202a,1|#fff,#1b3f9b,0
Fortaleza|FOR|Brasil|Brasileirão|75,74,73|#1b3f9b,#e0202a,4|#fff,#1b3f9b,0
Athletico Paranaense|CAP|Brasil|Série B Brasil|74,73,73|#e0202a,#111,2|#fff,#e0202a,0
RB Bragantino|RBB|Brasil|Brasileirão|74,73,72|#fff,#e0202a,0|#111,#fff,0
Vitória|VIT|Brasil|Brasileirão|72,71,71|#e0202a,#111,4|#fff,#e0202a,0
Juventude|ECJ|Brasil|Brasileirão|71,70,70|#0a7a3a,#fff,1|#fff,#0a7a3a,0
Criciúma|CRI|Brasil|Série B Brasil|70,69,69|#f7d417,#111,4|#fff,#111,0
Goiás|GOI|Brasil|Série B Brasil|70,70,69|#0a7a3a,#fff,0|#fff,#0a7a3a,0
Coritiba|CTB|Brasil|Série B Brasil|71,70,70|#0a7a3a,#fff,4|#fff,#0a7a3a,0
Sport Recife|SPT|Brasil|Brasileirão|72,71,70|#e0202a,#111,4|#fff,#e0202a,0
Ceará|CEA|Brasil|Brasileirão|71,70,70|#111,#fff,1|#fff,#111,0
América-MG|AMG|Brasil|Série B Brasil|70,69,69|#0a7a3a,#111,1|#fff,#0a7a3a,0
Huracán|HUR|Argentina|Liga Arg.|72,71,71|#fff,#e0202a,0|#e0202a,#fff,0
Godoy Cruz|GOD|Argentina|Liga Arg.|72,71,71|#1b3f9b,#fff,1|#fff,#1b3f9b,0
Defensa y Justicia|DYJ|Argentina|Liga Arg.|72,71,70|#0a7a3a,#f7d417,0|#f7d417,#0a7a3a,0
Gimnasia LP|GEL|Argentina|Liga Arg.|71,70,70|#fff,#1b3f9b,4|#1b3f9b,#fff,0
Belgrano|BEL|Argentina|Liga Arg.|71,70,70|#7fc9ee,#fff,0|#111,#7fc9ee,0
Banfield|BAN|Argentina|Liga Arg.|70,70,69|#0a7a3a,#fff,2|#fff,#0a7a3a,0
Tigre|TIG|Argentina|Primera Nac.|69,68,68|#1b3f9b,#e0202a,4|#fff,#1b3f9b,0
Platense|PLA|Argentina|Liga Arg.|71,70,70|#fff,#6b4226,4|#6b4226,#fff,0
Atlético Tucumán|ATT|Argentina|Primera Nac.|69,68,68|#7fc9ee,#fff,1|#111,#7fc9ee,0
Unión|UNN|Argentina|Liga Arg.|71,70,70|#e0202a,#fff,1|#111,#e0202a,0
Instituto|INS|Argentina|Primera Nac.|68,68,67|#e0202a,#fff,1|#fff,#e0202a,0
Colón|CLN|Argentina|Primera Nac.|69,68,68|#e0202a,#111,3|#fff,#e0202a,0
AZ Alkmaar|AZA|Países Bajos|Eredivisie|74,73,72|#e0202a,#fff,0|#111,#e0202a,0
FC Twente|TWE|Países Bajos|Eredivisie|73,73,72|#e0202a,#fff,0|#fff,#e0202a,0
FC Utrecht|UTR|Países Bajos|Eredivisie|71,71,70|#e0202a,#fff,2|#fff,#e0202a,0
SC Braga|BRA|Portugal|Primeira|75,74,73|#e0202a,#fff,0|#fff,#e0202a,0
Vitória SC|VSC|Portugal|Primeira|72,72,71|#fff,#111,0|#111,#fff,0
Famalicão|FAM|Portugal|Primeira|70,70,70|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Rangers|RAN|Escocia|Premiership|73,72,72|#1b3f9b,#fff,0|#fff,#1b3f9b,0||assets/crests/RAN.webp
Hearts|HEA|Escocia|Premiership|69,69,68|#7a0a2b,#fff,0|#fff,#7a0a2b,0||assets/crests/HEA.webp
Aberdeen|ABE|Escocia|Premiership|69,68,68|#e0202a,#fff,0|#fff,#e0202a,0||assets/crests/ABE.webp
Fenerbahçe|FEN|Turquía|Süper Lig|76,75,74|#f7d417,#1b3f9b,1|#fff,#1b3f9b,0
Beşiktaş|BES|Turquía|Süper Lig|74,73,72|#111,#fff,1|#fff,#111,0
Trabzonspor|TRA|Turquía|Süper Lig|72,72,71|#7a0a2b,#7fc9ee,1|#fff,#7a0a2b,0
Defensor Sporting|DFS|Uruguay|Liga Uru.|71,70,70|#6a2a8a,#fff,0|#fff,#6a2a8a,0||assets/crests/DFS.webp
Danubio|DAN|Uruguay|Liga Uru.|70,69,69|#fff,#111,2|#111,#fff,0||assets/crests/DAN.webp
Universidad Católica|UCA|Chile|Liga Chi.|72,72,71|#fff,#1b3f9b,4|#1b3f9b,#fff,0||assets/crests/UCA.webp
Palestino|PLS|Chile|Liga Chi.|70,70,69|#fff,#0a7a3a,1|#0a7a3a,#e0202a,0||assets/crests/PLS.webp
América de Cali|AMC|Colombia|Liga Col.|72,71,71|#e0202a,#fff,0|#fff,#e0202a,0||assets/crests/AMC.webp
Junior|JUN|Colombia|Liga Col.|72,71,70|#e0202a,#fff,1|#1b3f9b,#fff,0||assets/crests/JUN.webp
Independiente del Valle|IDV|Ecuador|Liga Ecu.|74,73,72|#1b3f9b,#111,1|#ff4d8d,#111,0||assets/crests/IDV.webp
Emelec|EME|Ecuador|Liga Ecu.|70,70,70|#1b3f9b,#fff,2|#fff,#1b3f9b,0||assets/crests/EME.webp
Libertad|LIB|Paraguay|Liga Par.|72,71,71|#111,#fff,1|#fff,#111,0||assets/crests/LIB.webp
Guaraní|GUA|Paraguay|Liga Par.|70,69,69|#f7d417,#111,1|#fff,#111,0||assets/crests/GUA.webp
Sporting Cristal|SCR|Perú|Liga Per.|71,70,70|#7fc9ee,#fff,0|#fff,#7fc9ee,0||assets/crests/SCR.webp
Melgar|MEL|Perú|Liga Per.|70,69,69|#e0202a,#111,3|#fff,#e0202a,0||assets/crests/MEL.webp
Bolívar|BLV|Bolivia|Liga Bol.|71,70,69|#7fc9ee,#fff,0|#1b3f9b,#7fc9ee,0||assets/crests/BLV.webp
The Strongest|THS|Bolivia|Liga Bol.|70,69,69|#f7d417,#111,1|#111,#f7d417,0||assets/crests/THS.webp
Caracas|CAR|Venezuela|Liga Ven.|69,68,68|#e0202a,#111,0|#fff,#e0202a,0||assets/crests/CAR.webp
Deportivo Táchira|DTA|Venezuela|Liga Ven.|69,69,68|#f7d417,#111,1|#111,#f7d417,0||assets/crests/DTA.webp
Fulham|FUL|Inglaterra|Premier|76,76,75|#fff,#111,0|#111,#fff,0
Brentford|BRE2|Inglaterra|Premier|75,75,74|#e0202a,#fff,1|#111,#e0202a,0
Bournemouth|BOU|Inglaterra|Premier|75,75,74|#e0202a,#111,1|#fff,#e0202a,0
Wolverhampton|WOL|Inglaterra|Premier|74,74,73|#f58a07,#111,0|#111,#f58a07,0
Nottingham Forest|NFO|Inglaterra|Premier|76,75,75|#e0202a,#fff,0|#fff,#e0202a,0
Ipswich Town|IPS|Inglaterra|Championship|71,70,70|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Stoke City|STK|Inglaterra|Championship|69,68,68|#e0202a,#fff,1|#fff,#e0202a,0
Blackburn Rovers|BLB|Inglaterra|Championship|69,68,68|#1b3f9b,#fff,3|#e0202a,#111,0
Hull City|HUL|Inglaterra|Championship|68,68,67|#f58a07,#111,1|#fff,#111,0
Millwall|MIL2|Inglaterra|Championship|68,68,68|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Preston North End|PNE|Inglaterra|Championship|68,67,67|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Queens Park Rangers|QPR|Inglaterra|Championship|68,67,67|#1b3f9b,#fff,4|#fff,#1b3f9b,0
Bristol City|BRC|Inglaterra|Championship|68,68,67|#e0202a,#fff,0|#fff,#e0202a,0
Sheffield Wednesday|SHW|Inglaterra|Championship|68,67,67|#1b3f9b,#fff,1|#fff,#1b3f9b,0
Derby County|DER|Inglaterra|Championship|68,67,67|#fff,#111,0|#111,#fff,0
Portsmouth|POM|Inglaterra|Championship|67,67,66|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Rayo Vallecano|RAY|España|LaLiga|74,74,73|#fff,#e0202a,2|#111,#e0202a,0
Getafe|GET|España|LaLiga|73,73,74|#1b3f9b,#fff,0|#e0202a,#fff,0
Mallorca|MLL2|España|LaLiga|74,73,74|#e0202a,#111,0|#fff,#e0202a,0
Espanyol|ESP|España|LaLiga|73,72,72|#1b3f9b,#fff,1|#fff,#1b3f9b,0
Deportivo Alavés|ALA|España|LaLiga|72,72,72|#1b3f9b,#fff,1|#fff,#1b3f9b,0
Leganés|LEG|España|Segunda|70,70,70|#fff,#1b3f9b,1|#0a7a3a,#fff,0
Las Palmas|LPA|España|Segunda|71,70,69|#f7d417,#1b3f9b,0|#1b3f9b,#f7d417,0
Real Valladolid|VLL|España|Segunda|70,69,69|#6a2a8a,#fff,1|#fff,#6a2a8a,0
Tenerife|TEN|España|Segunda|68,68,67|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Albacete|ALB|España|Segunda|68,67,67|#fff,#e0202a,0|#111,#fff,0
Burgos|BUR2|España|Segunda|68,67,68|#fff,#111,0|#e0202a,#fff,0
Huesca|HUE|España|Segunda|68,67,67|#1b3f9b,#7a0a2b,1|#fff,#7a0a2b,0
Mirandés|MIR|España|Segunda|68,67,67|#e0202a,#111,0|#fff,#e0202a,0
Córdoba|COR2|España|Segunda|68,67,66|#0a7a3a,#fff,1|#fff,#0a7a3a,0
Castellón|CAS|España|Segunda|67,67,66|#111,#fff,1|#fff,#111,0
Cartagena|CAR2|España|Segunda|67,66,66|#111,#fff,1|#e0202a,#fff,0
Como|COM|Italia|Serie A|73,73,72|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Sassuolo|SAS|Italia|Serie A|73,72,71|#0a7a3a,#111,1|#fff,#0a7a3a,0
Cagliari|CAG|Italia|Serie A|72,71,71|#7a0a2b,#1b3f9b,3|#fff,#7a0a2b,0
Lecce|LEC|Italia|Serie A|71,71,70|#f7d417,#e0202a,1|#fff,#e0202a,0
Hellas Verona|VER|Italia|Serie A|71,71,71|#1b3f9b,#f7d417,0|#f7d417,#1b3f9b,0
Empoli|EMP|Italia|Serie B|70,70,70|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Monza|MNZ|Italia|Serie B|70,70,69|#e0202a,#fff,0|#fff,#e0202a,0
Salernitana|SAL2|Italia|Serie B|69,68,68|#7a0a2b,#fff,0|#fff,#7a0a2b,0
Catanzaro|CTZ|Italia|Serie B|68,68,67|#e0202a,#f7d417,1|#fff,#e0202a,0
Juve Stabia|JST|Italia|Serie B|68,67,67|#f7d417,#1b3f9b,1|#fff,#1b3f9b,0
Reggiana|REG|Italia|Serie B|67,67,67|#7a0a2b,#fff,0|#fff,#7a0a2b,0
Südtirol|SUD|Italia|Serie B|67,67,67|#fff,#e0202a,0|#e0202a,#fff,0
Mantova|MAN|Italia|Serie B|67,66,66|#fff,#e0202a,2|#e0202a,#fff,0
Carrarese|CRR|Italia|Serie B|67,66,66|#f7d417,#1b3f9b,4|#fff,#1b3f9b,0
Cittadella|CIT|Italia|Serie B|67,67,66|#7a0a2b,#fff,0|#fff,#7a0a2b,0
Cosenza|COS|Italia|Serie B|67,66,66|#1b3f9b,#e0202a,1|#fff,#1b3f9b,0
Mainz 05|M05|Alemania|Bundesliga|75,74,74|#e0202a,#fff,0|#fff,#e0202a,0
FC Augsburgo|FCA|Alemania|Bundesliga|73,72,72|#fff,#e0202a,0|#111,#0a7a3a,0
Heidenheim|HDH|Alemania|Bundesliga|72,72,71|#e0202a,#1b3f9b,0|#fff,#1b3f9b,0
VfL Bochum|BOC2|Alemania|Bundesliga|71,71,70|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Holstein Kiel|KIE|Alemania|Bundesliga|71,70,70|#1b3f9b,#e0202a,0|#fff,#1b3f9b,0
Darmstadt 98|DAR|Alemania|2. Bundesliga|69,68,68|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Greuther Fürth|SGF|Alemania|2. Bundesliga|68,68,67|#fff,#0a7a3a,4|#0a7a3a,#fff,0
Elversberg|ELV|Alemania|2. Bundesliga|69,68,68|#fff,#111,0|#111,#fff,0
Eintracht Braunschweig|EBS|Alemania|2. Bundesliga|67,67,66|#f7d417,#1b3f9b,0|#1b3f9b,#f7d417,0
Preußen Münster|PRM|Alemania|2. Bundesliga|67,66,66|#0a7a3a,#111,0|#fff,#0a7a3a,0
SSV Ulm|ULM|Alemania|2. Bundesliga|67,66,66|#fff,#111,0|#111,#fff,0
Jahn Regensburg|JAH|Alemania|2. Bundesliga|66,66,65|#e0202a,#fff,0|#fff,#e0202a,0
Arminia Bielefeld|DSC|Alemania|2. Bundesliga|68,67,67|#1b3f9b,#111,0|#fff,#1b3f9b,0
Dynamo Dresde|DYN|Alemania|2. Bundesliga|68,67,67|#f7d417,#111,0|#111,#f7d417,0
Hansa Rostock|ROS|Alemania|2. Bundesliga|67,67,66|#1b3f9b,#fff,0|#fff,#1b3f9b,0
VfL Osnabrück|OSN|Alemania|2. Bundesliga|66,66,65|#6a2a8a,#fff,0|#fff,#6a2a8a,0
Paris FC|PFC|Francia|Ligue 1|72,71,70|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Stade de Reims|SDR|Francia|Ligue 1|73,72,72|#e0202a,#fff,0|#fff,#e0202a,0
Clermont Foot|CLF|Francia|Ligue 2|68,68,67|#7a0a2b,#1b3f9b,0|#fff,#7a0a2b,0
Grenoble|GRE2|Francia|Ligue 2|68,67,67|#1b3f9b,#fff,0|#fff,#1b3f9b,0
Stade Lavallois|LAV|Francia|Ligue 2|68,67,67|#f58a07,#111,0|#fff,#f58a07,0
Rodez|ROD|Francia|Ligue 2|67,67,66|#e0202a,#f7d417,0|#fff,#e0202a,0
Dunkerque|DUN|Francia|Ligue 2|68,68,67|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Pau FC|PAU|Francia|Ligue 2|67,67,66|#f7d417,#1b3f9b,0|#1b3f9b,#f7d417,0
SC Bastia|BAS|Francia|Ligue 2|68,67,67|#1b3f9b,#fff,0|#fff,#1b3f9b,0
FC Annecy|ANN|Francia|Ligue 2|67,67,66|#e0202a,#fff,0|#fff,#e0202a,0
AC Ajaccio|ACA|Francia|Ligue 2|67,67,66|#fff,#e0202a,1|#111,#fff,0
Red Star|RED|Francia|Ligue 2|67,66,66|#0a7a3a,#fff,0|#fff,#0a7a3a,0
Martigues|MAR|Francia|Ligue 2|66,65,65|#f7d417,#7a0a2b,0|#fff,#7a0a2b,0
Valenciennes|VAL2|Francia|Ligue 2|67,66,66|#e0202a,#fff,0|#fff,#e0202a,0
Sochaux|SOC|Francia|Ligue 2|68,67,67|#f7d417,#1b3f9b,0|#1b3f9b,#f7d417,0
AS Nancy|NAN2|Francia|Ligue 2|67,67,66|#fff,#e0202a,0|#e0202a,#fff,0
Mirassol|MRS|Brasil|Brasileirão|72,71,71|#f7d417,#0a7a3a,0|#fff,#f7d417,0
Atlético Goianiense|ACG|Brasil|Série B Brasil|70,70,69|#e0202a,#111,4|#fff,#e0202a,0
Cuiabá|CUI|Brasil|Série B Brasil|70,70,69|#0a7a3a,#f7d417,0|#fff,#0a7a3a,0
Avaí|AVA|Brasil|Série B Brasil|69,69,68|#1b3f9b,#fff,1|#fff,#1b3f9b,0
Chapecoense|CHA|Brasil|Série B Brasil|69,68,68|#0a7a3a,#fff,0|#fff,#0a7a3a,0
Novorizontino|NOV|Brasil|Série B Brasil|70,69,69|#f7d417,#111,4|#111,#f7d417,0
Vila Nova|VIL2|Brasil|Série B Brasil|69,69,68|#e0202a,#fff,0|#fff,#e0202a,0
Operário-PR|OPE|Brasil|Série B Brasil|69,68,68|#111,#fff,4|#fff,#111,0
CRB|CRB|Brasil|Série B Brasil|69,68,68|#e0202a,#fff,4|#fff,#e0202a,0
Paysandu|PAY|Brasil|Série B Brasil|69,68,68|#7fc9ee,#fff,1|#111,#7fc9ee,0
Remo|REM|Brasil|Série B Brasil|69,68,68|#1c2a4a,#fff,0|#fff,#1c2a4a,0
Ponte Preta|PON|Brasil|Série B Brasil|68,68,67|#fff,#111,2|#111,#fff,0
Guarani-SP|GSP|Brasil|Série B Brasil|68,68,67|#0a7a3a,#fff,0|#fff,#0a7a3a,0
Botafogo-SP|BSP|Brasil|Série B Brasil|68,67,67|#fff,#e0202a,4|#111,#e0202a,0
Amazonas|AMA|Brasil|Série B Brasil|68,67,67|#f7d417,#111,0|#111,#f7d417,0
Ferroviária|FER|Brasil|Série B Brasil|68,67,67|#7a0a2b,#fff,0|#fff,#7a0a2b,0
Ferro Carril Oeste|FCO|Argentina|Primera Nac.|68,68,67|#0a7a3a,#fff,0|#fff,#0a7a3a,0
Quilmes|QUI|Argentina|Primera Nac.|68,68,67|#fff,#1b3f9b,0|#1b3f9b,#fff,0
Chacarita Juniors|CHJ|Argentina|Primera Nac.|68,67,67|#111,#e0202a,1|#fff,#e0202a,0
San Martín Tucumán|SMT|Argentina|Primera Nac.|69,68,68|#fff,#e0202a,1|#111,#e0202a,0
Nueva Chicago|NCH|Argentina|Primera Nac.|68,67,67|#0a7a3a,#111,1|#fff,#0a7a3a,0
Atlanta|ATL|Argentina|Primera Nac.|67,67,66|#f7d417,#1b3f9b,1|#1b3f9b,#f7d417,0
Temperley|TEM|Argentina|Primera Nac.|67,67,66|#7fc9ee,#fff,0|#fff,#7fc9ee,0
Aldosivi|ALD|Argentina|Primera Nac.|68,68,67|#f7d417,#0a7a3a,1|#fff,#0a7a3a,0
San Martín SJ|SMJ|Argentina|Primera Nac.|69,68,68|#0a7a3a,#111,1|#fff,#0a7a3a,0
Gimnasia Mendoza|GME|Argentina|Primera Nac.|68,68,67|#fff,#111,1|#111,#fff,0
Patronato|PAT|Argentina|Primera Nac.|68,67,67|#e0202a,#111,1|#fff,#e0202a,0
Arsenal de Sarandí|ARS2|Argentina|Primera Nac.|67,67,66|#7fc9ee,#e0202a,2|#fff,#7fc9ee,0
Almirante Brown|ALM2|Argentina|Primera Nac.|67,66,66|#f7d417,#111,1|#111,#f7d417,0
Deportivo Morón|MOR|Argentina|Primera Nac.|67,67,66|#fff,#e0202a,4|#e0202a,#fff,0
Estudiantes RC|ERC|Argentina|Primera Nac.|67,67,66|#7fc9ee,#fff,0|#fff,#7fc9ee,0
Gimnasia Jujuy|GIJ|Argentina|Primera Nac.|67,67,66|#7fc9ee,#fff,1|#fff,#7fc9ee,0
Club Brujas|BRU|Bélgica|Jupiler Pro|76,75,74|#1b3f9b,#111,1|#fff,#1b3f9b,0||assets/crests/BRU.webp
RSC Anderlecht|AND|Bélgica|Jupiler Pro|74,73,72|#6a2a8a,#fff,0|#fff,#6a2a8a,0||assets/crests/AND.webp
Union Saint-Gilloise|USG|Bélgica|Jupiler Pro|74,73,73|#f7d417,#1b3f9b,0|#1b3f9b,#f7d417,0||assets/crests/USG.webp
KRC Genk|GNK|Bélgica|Jupiler Pro|73,72,71|#1b3f9b,#fff,0|#fff,#1b3f9b,0||assets/crests/GNK.webp
Antigua GFC|ATG|Guatemala|Liga Nacional GUA|69,68,66|#16a34a,#fff,1|#6a2a8a,#fff,0|#16a34a,#fff,3|assets/crests/ATG.webp
Aurora FC|AUR|Guatemala|Liga Nacional GUA|62,58,56|#f7d417,#111,1|#fff,#111,0|#f7d417,#111,3|assets/crests/AUR.webp
Cobán Imperial|COB|Guatemala|Liga Nacional GUA|60,59,58|#2563eb,#fff,0|#fff,#2563eb,0|#2563eb,#fff,3|assets/crests/COB.webp
Comunicaciones|CMS|Guatemala|Liga Nacional GUA|60,63,60|#fff,#111,0|#1b3f9b,#f7d417,0|#2563eb,#fff,3|assets/crests/CMS.webp
Guastatoya|GUA2|Guatemala|Liga Nacional GUA|64,61,60|#16a34a,#f7d417,1|#111,#f7d417,0|#16a34a,#f7d417,3|assets/crests/GUA2.webp
Malacateco|MCT|Guatemala|Liga Nacional GUA|54,56,57|#dc2626,#fff,0|#111,#fff,0|#dc2626,#fff,3|assets/crests/MCT.webp
Marquense|MRQ|Guatemala|Liga Nacional GUA|56,57,59|#f7d417,#16a34a,0|#111,#f7d417,0|#f7d417,#dc2626,3|assets/crests/MRQ.webp
Deportivo Mixco|MIX|Guatemala|Liga Nacional GUA|68,65,62|#ffb6c1,#111,0|#166534,#ffb6c1,0|#ffb6c1,#111,3|assets/crests/MIX.webp
CSD Municipal|MUN2|Guatemala|Liga Nacional GUA|67,68,70|#dc2626,#2563eb,0|#2563eb,#fff,0|#dc2626,#2563eb,3|assets/crests/MUN2.webp
San Pedro|SPD|Guatemala|Liga Nacional GUA|60,60,61|#dc2626,#f7d417,0|#9333ea,#f7d417,0|#dc2626,#f7d417,3|assets/crests/SPD.webp
Suchitepéquez|SUC|Guatemala|Liga Nacional GUA|56,52,51|#2563eb,#fff,2|#fff,#2563eb,0|#2563eb,#fff,2|assets/crests/SUC.webp
Xelajú MC|XEL|Guatemala|Liga Nacional GUA|70,67,65|#dc2626,#2563eb,2|#2563eb,#dc2626,0|#dc2626,#2563eb,2|assets/crests/XEL.webp
CD Olimpia|OLI2|Honduras|Liga Nacional HON|71,70,69|#fff,#fff,0|#dc2626,#fff,0|#fff,#2563eb,3|assets/crests/OLI2.webp
FC Motagua|MOT|Honduras|Liga Nacional HON|69,69,68|#1e3a5f,#fff,0|#7dd3fc,#1e3a5f,0|#1e3a5f,#fff,3|assets/crests/MOT.webp
CD Marathón|MRT|Honduras|Liga Nacional HON|67,68,69|#16a34a,#fff,0|#fff,#16a34a,0|#16a34a,#fff,3|assets/crests/MRT.webp
Real España|RES|Honduras|Liga Nacional HON|68,68,67|#f7d417,#111,1|#111,#f7d417,0|#f7d417,#111,3|assets/crests/RES.webp
Platense (Honduras)|PLA2|Honduras|Liga Nacional HON|55,56,56|#fff,#16a34a,0|#16a34a,#fff,0|#fff,#16a34a,3|assets/crests/PLA2.webp
Olancho FC|OLA|Honduras|Liga Nacional HON|61,60,60|#84cc16,#2563eb,0|#2563eb,#84cc16,0|#84cc16,#2563eb,3|assets/crests/OLA.webp
CD Choloma|CHO|Honduras|Liga Nacional HON|56,56,56|#dc2626,#111,1|#111,#dc2626,0|#dc2626,#111,3|assets/crests/CHO.webp
Juticalpa FC|JUT|Honduras|Liga Nacional HON|52,52,52|#16a34a,#fff,4|#fff,#16a34a,0|#16a34a,#fff,4|assets/crests/JUT.webp
Lobos UPNFM|LOB|Honduras|Liga Nacional HON|57,59,58|#ff6b00,#2563eb,0|#2563eb,#ff6b00,0|#ff6b00,#2563eb,3|assets/crests/LOB.webp
Génesis Policía Nacional|GPN|Honduras|Liga Nacional HON|59,60,60|#7dd3fc,#1e3a5f,0|#1e3a5f,#7dd3fc,0|#7dd3fc,#1e3a5f,3|assets/crests/GPN.webp
Atlético Independiente (Siguatepeque)|ATI|Honduras|Liga Nacional HON|56,57,57|#dc2626,#111,0|#111,#dc2626,0|#dc2626,#111,3|assets/crests/ATI.webp
Estrella Roja FC|ESR|Honduras|Liga Nacional HON|56,56,55|#dc2626,#fff,0|#fff,#dc2626,0|#dc2626,#fff,3|assets/crests/ESR.webp
Águila|AGU|El Salvador|Liga Primera ESA|64,60,59|#ff6b00,#111,1|#111,#ff6b00,0|#ff6b00,#111,3|assets/crests/AGU.webp
Alianza FC (El Salvador)|ALZ|El Salvador|Liga Primera ESA|62,63,62|#fff,#7dd3fc,0|#7dd3fc,#fff,0|#fff,#2563eb,3|assets/crests/ALZ.webp
Atlético Balboa|BAL|El Salvador|Liga Primera ESA|58,57,56|#dc2626,#111,0|#111,#dc2626,0|#dc2626,#111,3|assets/crests/BAL.webp
Cacahuatique|CAC|El Salvador|Liga Primera ESA|56,55,54|#dc2626,#2563eb,0|#2563eb,#dc2626,0|#dc2626,#2563eb,3|assets/crests/CAC.webp
CD FAS|FAS|El Salvador|Liga Primera ESA|65,64,65|#2563eb,#dc2626,3|#fff,#2563eb,0|#dc2626,#2563eb,3|assets/crests/FAS.webp
Luis Ángel Firpo|LAF|El Salvador|Liga Primera ESA|64,64,65|#fff,#2563eb,4|#2563eb,#fff,0|#2563eb,#dc2626,3|assets/crests/LAF.webp
Fuerte San Francisco|FSF|El Salvador|Liga Primera ESA|52,53,53|#2563eb,#fff,0|#fff,#2563eb,0|#2563eb,#fff,3|assets/crests/FSF.webp
INCA-Aruba|INC|El Salvador|Liga Primera ESA|52,53,52|#2563eb,#f7d417,0|#f7d417,#2563eb,0|#2563eb,#f7d417,3|assets/crests/INC.webp
Inter Santa Tecla|IST|El Salvador|Liga Primera ESA|61,62,62|#111,#84cc16,0|#84cc16,#111,0|#111,#84cc16,3|assets/crests/IST.webp
Isidro Metapán|ISM|El Salvador|Liga Primera ESA|63,61,62|#2563eb,#fff,0|#fff,#2563eb,0|#2563eb,#fff,3|assets/crests/ISM.webp
Municipal Limeño|LIM|El Salvador|Liga Primera ESA|59,60,60|#f7d417,#2563eb,0|#2563eb,#f7d417,0|#f7d417,#2563eb,3|assets/crests/LIM.webp
Platense (El Salvador)|PLA3|El Salvador|Liga Primera ESA|56,56,56|#f7d417,#111,4|#111,#f7d417,0|#f7d417,#111,3|assets/crests/PLA3.webp
ART Municipal Jalapa|JAL|Nicaragua|Liga Primera NCA|56,57,57|#f7d417,#16a34a,0|#16a34a,#f7d417,0|#f7d417,#16a34a,3|assets/crests/JAL.webp
Diriangén FC|DIR|Nicaragua|Liga Primera NCA|64,63,63|#fff,#111,1|#111,#fff,0|#111,#fff,3|assets/crests/DIR.webp
Club Sport Sébaco|SEB|Nicaragua|Liga Primera NCA|59,58,59|#fff,#16a34a,0|#16a34a,#fff,0|#16a34a,#fff,3|assets/crests/SEB.webp
Managua FC|MGA|Nicaragua|Liga Primera NCA|62,61,60|#2563eb,#f7d417,0|#f7d417,#2563eb,0|#2563eb,#f7d417,3|assets/crests/MGA.webp
Matagalpa FC|MTG|Nicaragua|Liga Primera NCA|56,56,56|#f7d417,#16a34a,0|#16a34a,#f7d417,0|#f7d417,#16a34a,3|assets/crests/MTG.webp
Rancho Santana FC|RST|Nicaragua|Liga Primera NCA|53,54,53|#ff6b00,#111,0|#111,#ff6b00,0|#ff6b00,#111,3|assets/crests/RST.webp
Real Estelí|RLE|Nicaragua|Liga Primera NCA|65,64,64|#fff,#dc2626,1|#dc2626,#fff,0|#dc2626,#fff,3|assets/crests/RLE.webp
San Marcos FC|SMF|Nicaragua|Liga Primera NCA|55,55,54|#f7d417,#111,0|#111,#f7d417,0|#f7d417,#111,3|assets/crests/SMF.webp
UNAN Managua|UNM|Nicaragua|Liga Primera NCA|59,59,58|#dc2626,#f7d417,0|#2563eb,#f7d417,0|#dc2626,#f7d417,3|assets/crests/UNM.webp
Walter Ferretti|WAF|Nicaragua|Liga Primera NCA|52,54,53|#dc2626,#111,1|#111,#dc2626,0|#dc2626,#111,3|assets/crests/WAF.webp
LD Alajuelense|LDA|Costa Rica|Liga FPD CRC|72,72,70|#111,#dc2626,1|#fff,#dc2626,0|#dc2626,#111,3|assets/crests/LDA.webp
CS Cartaginés|CTG|Costa Rica|Liga FPD CRC|67,66,68|#2563eb,#fff,0|#fff,#2563eb,0|#2563eb,#fff,3|assets/crests/CTG.webp
CS Herediano|HER|Costa Rica|Liga FPD CRC|69,68,68|#dc2626,#f7d417,1|#f7d417,#dc2626,0|#dc2626,#f7d417,3|assets/crests/HER.webp
Deportivo Saprissa|SAP|Costa Rica|Liga FPD CRC|70,71,69|#7a003c,#fff,0|#fff,#7a003c,0|#7a003c,#fff,3|assets/crests/SAP.webp
Sporting FC|SFC|Costa Rica|Liga FPD CRC|60,62,61|#111,#fff,0|#fff,#111,0|#111,#fff,3|assets/crests/SFC.webp
Puntarenas FC|PUN|Costa Rica|Liga FPD CRC|60,60,59|#ff6b00,#111,0|#111,#ff6b00,0|#ff6b00,#111,3|assets/crests/PUN.webp
Pérez Zeledón|PZE|Costa Rica|Liga FPD CRC|57,57,58|#2563eb,#7dd3fc,0|#fff,#2563eb,0|#2563eb,#7dd3fc,3|assets/crests/PZE.webp
AD San Carlos|SCA|Costa Rica|Liga FPD CRC|55,56,56|#dc2626,#2563eb,0|#2563eb,#dc2626,0|#dc2626,#2563eb,3|assets/crests/SCA.webp
Inter San Carlos|ISC|Costa Rica|Liga FPD CRC|60,59,56|#166534,#ffd700,0|#ffd700,#166534,0|#166534,#ffd700,3|assets/crests/ISC.webp
Escorpiones de Belén|ESC|Costa Rica|Liga FPD CRC|56,55,54|#f7d417,#2563eb,0|#2563eb,#f7d417,0|#2563eb,#f7d417,3|assets/crests/ESC.webp
Plaza Amador|PAZ|Panamá|LPF PAN|69,69,69|#2563eb,#dc2626,0|#dc2626,#2563eb,0|#2563eb,#dc2626,3|assets/crests/PAZ.webp
Alianza FC (Panamá)|ALP|Panamá|LPF PAN|56,57,57|#16a34a,#fff,1|#fff,#16a34a,0|#16a34a,#fff,3|assets/crests/ALP.webp
UMECIT FC|UME|Panamá|LPF PAN|62,63,63|#2563eb,#7dd3fc,0|#7dd3fc,#fff,0|#1e3a5f,#7dd3fc,3|assets/crests/UME.webp
Deportivo Árabe Unido|DAU|Panamá|LPF PAN|65,65,65|#2563eb,#fff,0|#fff,#2563eb,0|#2563eb,#fff,3|assets/crests/DAU.webp
Tauro FC|TAU|Panamá|LPF PAN|61,62,61|#fff,#111,1|#111,#fff,0|#111,#fff,3|assets/crests/TAU.webp
Sporting San Miguelito|SSM|Panamá|LPF PAN|59,60,60|#111,#dc2626,1|#dc2626,#111,0|#dc2626,#111,3|assets/crests/SSM.webp
San Francisco FC|SFR|Panamá|LPF PAN|64,64,64|#dc2626,#fff,0|#fff,#dc2626,0|#dc2626,#fff,3|assets/crests/SFR.webp
Veraguas United|VGU|Panamá|LPF PAN|61,62,61|#1e3a5f,#7dd3fc,0|#7dd3fc,#1e3a5f,0|#1e3a5f,#7dd3fc,3|assets/crests/VGU.webp
CAI (Independiente)|CAI|Panamá|LPF PAN|60,60,61|#111,#b89b5e,0|#b89b5e,#111,0|#111,#b89b5e,3|assets/crests/CAI.webp
CD Universitario|CDU|Panamá|LPF PAN|55,56,56|#2563eb,#f7d417,0|#f7d417,#2563eb,0|#2563eb,#f7d417,3|assets/crests/CDU.webp
Herrera FC|HRR|Panamá|LPF PAN|54,55,54|#f7d417,#2563eb,0|#2563eb,#f7d417,0|#f7d417,#2563eb,3|assets/crests/HRR.webp
Unión Coclé|UCO|Panamá|LPF PAN|51,50,49|#dc2626,#fff,0|#fff,#dc2626,0|#dc2626,#fff,3|assets/crests/UCO.webp`;
const T=RAW.split('\n').map((l,i)=> {
  const [n,a,c,lg,r,h,w,cr,img]=l.split('|'),[at,mi,de]=r.split(',').map(Number),k=s=> {
    const [x,y,p]=s.split(',');return{a:x,b:y,p:+p}
  };return{id:i,n,a,c,lg,at,mi,de,ov:Math.round((at+mi+de)/3),h:k(h),w:k(w),cr:cr?k(cr):null,img:img||null}
});
initTeamNames(T);
const rgb=h=> {
  h=h.slice(1);
  if(h.length==3)h=[...h].map(c=>c+c).join('');
  return[0,2,4].map(i=>parseInt(h.substr(i,2),16))
};
const cd=(a,b)=>Math.hypot(...rgb(a).map((v,i)=>v-rgb(b)[i]));
const kcss=k=> {
  const{a,b,p}=k;
  return[a,`repeating-linear-gradient(90deg,${a} 0 5px,${b} 5px 10px)`,`linear-gradient(115deg,${a} 0 38%,${b} 38% 62%,${a} 62%)`,`linear-gradient(90deg,${a} 50%,${b} 50%)`,`linear-gradient(${a} 0 35%,${b} 35% 65%,${a} 65%)`,`linear-gradient(90deg,${a} 0 38%,${b} 38% 62%,${a} 62%)`][p]
};
const lum=c=> {
  let h=c.replace('#','');
  if(h.length==3)h=h.replace(/./g,'$&$&');
  const n=parseInt(h,16);
  return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11
};
const crest=(t,k)=> {
  if(t.img)return`<img class=crest src="${t.img}" alt="">`;
  let o=t.cr||k||t.h,{a,b,p}=o;
  if(!t.cr&&p==0&&lum(a)>=225) {
    const nw=[...new Set([t.h.b,t.w.a,t.w.b].map(x=>x.toLowerCase()))].filter(c=>lum(c)<225);
    a=nw[0]||'#1b3f9b';
    b=nw[1]||'#fff';
    p=[3,5,4][t.id%3]
  }
  return`<span class=crest style="background:${kcss({a,b,p})}"></span>`
};
const DK= {
  up:'KeyW',left:'KeyA',down:'KeyS',right:'KeyD',pass:'Space',shoot:'KeyJ',long:'KeyK',drib:'KeyL',run:'ShiftLeft',swap:'Tab',slide:'KeyE',tac:'KeyT'
};
const KN= {
  up:'Arriba',left:'Izquierda',down:'Abajo',right:'Derecha',pass:'Pase',shoot:'Disparo',long:'Pase largo',drib:'Regate',run:'Correr',swap:'Cambiar jugador',slide:'Barrida',tac:'Táctica'
};
let S={music:.35,sfx:.7,diff:1,mins:5,speed:1,tac:1,rep:1,fx:1,crowd:1,keys:{...DK}};
try{Object.assign(S,JSON.parse(localStorage.fe||'{}'))}catch(e){}if((S.v||0)<4) {
  S.v=4
}
S.keys={...DK,...S.keys};
if(S.tac==null)S.tac=1;
if(S.rep==null)S.rep=1;
if(S.fx==null)S.fx=1;
if(S.crowd==null)S.crowd=1;
const save=()=>{try{localStorage.fe=JSON.stringify(S)}catch(e){}};
document.addEventListener('change',save);
addEventListener('beforeunload',save);
