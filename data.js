/* ==========================================================================
   KEVISUAL : tout le contenu du site
   --------------------------------------------------------------------------
   C’est le seul fichier à modifier au quotidien.
   Une ligne vide ("") = l’élément n’apparaît pas sur le site.
   ========================================================================== */

const CONTACT = {
  email: "kevin.niflore@gmail.com",
  instagram: "kxvton_",
  whatsapp: "",  // ← ton numéro au format international, sans espace ni +, ex. "33612345678"
  youtube: "",   // ex. "https://www.youtube.com/@kevisual"
  tiktok: "",    // ex. "https://www.tiktok.com/@kevisual"
  linkedin: "",  // ex. "https://www.linkedin.com/in/kevin-niflore"
  booking: "",   // lien Calendly pour réserver un appel
  // Les demandes du formulaire arrivent dans ta boîte via FormSubmit.
  // À la toute première demande, FormSubmit t’envoie un email d’activation :
  // clique sur « Activate Form », c’est réglé pour toujours.
  formEndpoint: "https://formsubmit.co/ajax/kevin.niflore@gmail.com",
};

/* Mentions légales (obligatoires pour un pro en France) */
const LEGAL = {
  name: "Kevin Niflore",
  status: "Entrepreneur individuel, nom commercial Kevisual",
  siret: "",     // ← ton numéro SIRET (14 chiffres)
  city: "Paris",
  host: "GitHub Pages, GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis",
};

/* Avis clients : la section apparaît dès qu’il y en a un.
   Exemple :
   { quote: "Il a compris ce que je voulais raconter avant moi.", name: "Jessy Pigury", role: "Bodybuilder" },
*/
const TESTIMONIALS = [
  { quote: "Franchement, c’est vraiment cool : en une vidéo, tu as su comprendre la DA et te caler sur ça.", name: "Brutus le Robuste", role: "Powerlifteur, top 6 mondial en -120 kg", project: "brutus",
    avatar: "https://unavatar.io/youtube/BRUTUSLEROBUSTE?fallback=false" },
  { quote: "Magnifique vidéo, trop bien. Meilleure vidéo de la salle : les plans, la musique, le rythme, trop bien.", name: "Jessy Pigury", role: "Bodybuilder, top 3 européen en Men’s Physique", project: "jessy-pigury",
    avatar: "https://unavatar.io/youtube/JessyPigury?fallback=false" },
  { quote: "Super content de la collaboration, que des bons retours sur les vidéos qu’on a faites ensemble.", name: "Rico", role: "Powerlifter, chaîne Richmond Lifts", project: "rico",
    avatar: "https://unavatar.io/youtube/ricopowerlifting?fallback=false" },
];

/* Showreel : colle ici le chemin de ton mini showreel (ex. "assets/videos/showreel.mp4").
   Vide = la section n’apparaît pas. */
const SHOWREEL = "";

/* Avant / après : rush brut à gauche, image finale à droite (même cadrage).
   start : position de départ du curseur, en %, pour tomber sur le sujet. */
const BEFORE_AFTER = [
  { label: "Match de Salman", start: 31, before: "assets/images/avant-apres-salman-brut.jpg", after: "assets/images/avant-apres-salman-final.jpg",
    caption: "Match de foot filmé pour le reel de Salman. Rush brut, puis image finale : étalonnage, recadrage et habillage du replay." },
  { label: "Rico, en salle", start: 72, before: "assets/images/avant-apres-rico-brut.jpg", after: "assets/images/avant-apres-rico-final.jpg",
    caption: "Séance de Rico. Rush brut, puis étalonnage final, plus dense et plus contrasté pour l’ambiance de la salle." },
];

/* --------------------------------------------------------------------------
   FORMATS COURTS : reels verticaux (9:16), lus directement sur le site.
   src : la vidéo .mp4 (720 × 1280 conseillé, quelques Mo maximum).
   poster : l’image affichée avant la lecture (540 × 960).
   project : facultatif, l’identifiant d’un projet ci-dessous ; le reel
             apparaît alors aussi dans son étude de cas.
   sound : true si la vidéo a du son (sinon elle est lue en muet).
   L’ordre ici = l’ordre sur la page.
   -------------------------------------------------------------------------- */
const SHORTS = [
  { src: "assets/videos/courts/foot-rush-montage.mp4", poster: "assets/images/courts/foot-rush-montage.jpg",
    title: "Du rush au montage : un match de foot", client: "Vlog foot de Salman", project: "salman" },
  { src: "assets/videos/courts/rico-records.mp4", poster: "assets/images/courts/rico-records.jpg",
    title: "Records et street lifting", client: "Rico", project: "rico" },
  { src: "assets/videos/courts/coaching-avant-apres.mp4", poster: "assets/images/courts/coaching-avant-apres.jpg",
    title: "Avant, après : mots-clés animés", client: "Coach sportif" },
  { src: "assets/videos/courts/tuto-habillage-match.mp4", poster: "assets/images/courts/tuto-habillage-match.jpg",
    title: "L’habillage TV d’un match, étape par étape", client: "Tuto After Effects", project: "salman", sound: true },
  { src: "assets/videos/courts/rico-rush-montage.mp4", poster: "assets/images/courts/rico-rush-montage.jpg",
    title: "Du rush au montage : séance street lifting", client: "Rico", project: "rico" },
  { src: "assets/videos/courts/coaching-rush-montage.mp4", poster: "assets/images/courts/coaching-rush-montage.jpg",
    title: "Coaching : rush, montage et timeline", client: "Coach sportif" },
  { src: "assets/videos/courts/rico-ludo-jingle.mp4", poster: "assets/images/courts/rico-ludo-jingle.jpg",
    title: "Le jingle Rico x Ludo", client: "Intro YouTube, avec la timeline", project: "rico", sound: true },
  { src: "assets/videos/courts/rico-fiche-athlete.mp4", poster: "assets/images/courts/rico-fiche-athlete.jpg",
    title: "Fiche athlète animée", client: "Rico", project: "rico" },
];

/* --------------------------------------------------------------------------
   VIDÉOS
   Pour en ajouter une : copie une ligne et colle l’identifiant
   (dans youtu.be/AbC123xYz, l’identifiant est AbC123xYz).
   title : facultatif. Vide, le site va chercher le vrai titre sur YouTube.
   start : seconde où démarre l’extrait joué au survol (évite les intros).
   views : facultatif, nombre de vues affiché sous la vidéo (ex. 48000 → « 48 k vues »).
   -------------------------------------------------------------------------- */
const VIDEOS = {
  "Kqm7CpOPufU": { project: "brutus", title: "Un été pour EXPLOSER mes JAMBES !!", start: 40 },
  "ZmGHuuWwXLo": { project: "brutus", title: "Il BENCH 174 kg à 53 kg de PDC… -120 kg vs -53 kg BENCH BATTLE !!", start: 60 },
  "_uHM1FaVdf0": { project: "jessy-pigury", title: "", start: 30 },
  "QR28obZyuTo": { project: "jessy-pigury", title: "SÉANCE PECS ÉNORMES EN 45 MINUTES ! (40 days out)", start: 30 },
  "UWrj_SOGZvU": { project: "jessy-pigury", title: "", start: 30 },
  "mvPQsY6gHqE": { project: "eliam", title: "7 jours avant les Mondiaux… et J’Y CROIS ENCORE", start: 30 },
  "msDuTbL3m4E": { project: "eliam", title: "", start: 30 },
  "5DmLiws7RkQ": { project: "fitbymedusa", title: "", start: 30 },
  "fTYmQUEAJ5k": { project: "fitbymedusa", title: "ON FOUT LE BORDEL DANS LE SUD", start: 30 },
  "G_ChgpkSWNY": { project: "fitbymedusa", title: "", start: 30 },
  "ti-Q6ejBndA": { project: "rico", title: "UN POWERLIFTER PEUT-IL DEVENIR STREETLIFTER ? (ft. @LudoAdamantium)", start: 30 },
  "ZDy9sd01Dfo": { project: "rico", title: "", start: 30 },
};

/* --------------------------------------------------------------------------
   PROJETS : l’ordre ici = l’ordre sur la page.
   cover.youtube : la vidéo affichée (et jouée en extrait au survol).
   cover.image : une image à la place (pour un projet sans vidéo YouTube).
   preview : facultatif, un extrait .mp4 à toi (ex. "assets/videos/brutus.mp4"),
             plus fluide que l’extrait YouTube, et il se lance aussi sur téléphone.
   clip : facultatif, un extrait plus long lu sur le site, avec ses commandes
          (utile quand la vidéo complète n’est pas sur YouTube).
   -------------------------------------------------------------------------- */
const PROJECTS = [
  {
    id: "brutus",
    name: "Brutus le Robuste",
    kind: "Post-production, force athlétique",
    tagline: "Du rythme, de la couleur et du son sur une vidéo qu’il avait déjà tournée.",
    headline: "Donner du rythme, de la couleur et du son à une vidéo qu’il avait déjà tournée.",
    clientLabel: "Client",
    client: "Powerlifteur, top 6 mondial en -120 kg",
    period: "2026",
    role: "Montage, étalonnage et sound design",
    cover: { youtube: "Kqm7CpOPufU" },
    context: [
      "Brutus le Robuste est powerlifteur, classé top 6 mondial dans la catégorie -120 kg, et créateur de contenu suivi pour ses vidéos autour de la force athlétique.",
      "Pour ce projet, le tournage était déjà réalisé par ses soins : la collaboration portait uniquement sur la post-production.",
    ],
    goal: "Transformer des rushes existants en une vidéo au rythme soigné, avec une image et un son à la hauteur du contenu.",
    approach: "Un montage qui sert le rythme et l’humour de la vidéo, un étalonnage qui unifie les plans, et un sound design pensé pour renforcer chaque moment fort.",
    roleNote: "Sur ce projet, je n’ai pas assuré le tournage : mon intervention a porté sur le montage, l’étalonnage et le sound design.",
    stats: [],
    videos: ["Kqm7CpOPufU", "ZmGHuuWwXLo"],
    links: { youtube: "https://www.youtube.com/@BRUTUSLEROBUSTE", instagram: "https://www.instagram.com/brutuslerobuste" },
  },
  {
    id: "salman",
    name: "Salman",
    kind: "Vlog foot, football amateur",
    tagline: "5 h 24 de rushs, 2 caméras, 1 vlog de 42 minutes.",
    headline: "Filmer un match amateur comme une retransmission télé.",
    clientLabel: "Client",
    client: "Joueur de Combs-la-Ville (CACV), vlog foot",
    period: "",    // ← à compléter, ex. "2026"
    role: "Tournage, montage, étalonnage et motion design",
    cover: { image: "assets/images/salman-couverture.jpg", alt: "Habillage télé d’un match amateur : carte « BUT ! » animée et tableau des scores" },
    preview: "assets/videos/salman.mp4",
    clip: { src: "assets/videos/salman-episode-3.mp4", poster: "assets/images/salman-episode-3.jpg", title: "Épisode 3, l’habillage du match" },
    context: [
      "Salman joue à Combs-la-Ville (CACV), en football amateur. Son vlog suit la saison de l’équipe, un match par épisode.",
      "L’épisode 3 couvre la 3ᵉ journée de championnat, Combs-la-Ville contre Fontainebleau, filmée à deux caméras (Lumix et Sony FX3).",
    ],
    goal: "Donner à un match amateur l’allure d’une retransmission télé, pour que chaque épisode se regarde comme un vrai match.",
    approach: "Synchronisation des deux caméras, étalonnage du S-Log3, ralentis sur les buts et une timeline rangée au cordeau. Tout l’habillage est créé de zéro dans After Effects : titre d’épisode, composition de l’équipe, score et chrono en direct, carte « BUT ! », replays et score final.",
    stats: [
      { value: "5 h 24", label: "de rushs à trier" },
      { value: "2", label: "caméras synchronisées" },
      { value: "42 min", label: "de vlog à l’arrivée" },
    ],
    videos: [],
    links: {},
  },
  {
    id: "jessy-pigury",
    name: "Jessy Pigury",
    kind: "Documentaire sportif, bodybuilding",
    tagline: "Raconter une saison de compétition, pas seulement la filmer.",
    headline: "Raconter une saison de compétition, pas seulement la filmer.",
    clientLabel: "Client",
    client: "Bodybuilder, top 3 européen en Men’s Physique",
    period: "2024 à 2026",
    role: "Cadrage, montage, étalonnage et narration",
    cover: { youtube: "QR28obZyuTo" },
    context: [
      "Jessy Pigury est un bodybuilder classé top 3 européen en Men’s Physique. Sa chaîne YouTube documente ses préparations, ses entraînements et ses compétitions.",
      "Avant la collaboration, ses vidéos étaient une succession de plans d’entraînement, sans fil conducteur d’un épisode à l’autre.",
    ],
    goal: "Transformer des séquences de préparation en épisodes structurés, émotionnels et cohérents, que son audience attend comme un rendez-vous.",
    approach: "Construire chaque vidéo autour d’une progression narrative (contexte, tension, obstacle, résolution), avec un étalonnage constant qui rend chaque épisode immédiatement reconnaissable.",
    stats: [
      { value: "30+", label: "vidéos réalisées" },
      { value: "+6 000", label: "abonnés observés pendant la collaboration" },
      { value: "~200", label: "abonnés observés par vidéo, en moyenne" },
    ],
    videos: ["_uHM1FaVdf0", "QR28obZyuTo", "UWrj_SOGZvU"],
    links: { youtube: "https://www.youtube.com/@JessyPigury", instagram: "https://www.instagram.com/jessy.pigury" },
  },
  {
    id: "eliam",
    name: "Eliam",
    kind: "Route vers les Mondiaux, powerlifting",
    tagline: "Sept jours avant les Mondiaux : filmer la pression, pas seulement la performance.",
    headline: "Sept jours avant les Mondiaux : filmer la pression, pas seulement la performance.",
    clientLabel: "Client",
    client: "Powerlifter, top 5 mondial en -105 kg",
    period: "2026",
    role: "Cadrage, montage et narration",
    cover: { youtube: "mvPQsY6gHqE" },
    context: [
      "Eliam est un powerlifter classé dans le top 5 mondial de sa catégorie (-105 kg). Sa route vers les Championnats du monde méritait une image à la hauteur de son niveau sportif.",
      "L’enjeu : documenter les derniers jours de préparation sans casser l’authenticité de son quotidien d’athlète.",
    ],
    goal: "Capturer la tension d’une préparation mondiale en un temps très court, et donner envie de suivre la suite dès la première vidéo.",
    approach: "Un montage resserré autour des moments de vérité (la barre, le doute, la décision) plutôt qu’un simple enchaînement de séances.",
    stats: [
      { value: "3", label: "vidéos réalisées" },
      { value: "+900", label: "abonnés observés pendant la collaboration" },
      { value: "~300", label: "abonnés observés par vidéo, en moyenne" },
    ],
    videos: ["mvPQsY6gHqE", "msDuTbL3m4E"],
    links: { youtube: "https://www.youtube.com/@105eliam", instagram: "https://www.instagram.com/105eliam" },
  },
  {
    id: "icam",
    name: "ICAM Grand Paris Sud",
    kind: "Communication institutionnelle",
    tagline: "Donner un visage crédible à une école d’ingénieurs.",
    headline: "Donner un visage crédible à une école d’ingénieurs.",
    clientLabel: "Client",
    client: "École d’ingénieurs à Carré Sénart",
    period: "2025 à 2026",
    role: "Interviews, reportage, captation d’événements et montage",
    cover: null,
    highlights: [
      "Des posts LinkedIn plus soignés et cohérents",
      "Des contenus réutilisés en entretiens et pendant les visites",
      "Des événements et formations mis en valeur durablement",
    ],
    context: [
      "L’ICAM Grand Paris Sud forme des ingénieurs à Carré Sénart. L’école avait besoin de mieux valoriser ses événements, ses formations et ses projets, auprès des étudiants comme des partenaires.",
      "La collaboration couvre notamment la captation du séminaire FAIM 2026 et des contenus institutionnels.",
    ],
    goal: "Produire des contenus assez soignés pour représenter l’école, et assez polyvalents pour servir sur LinkedIn, en entretiens et pendant les visites.",
    approach: "Des interviews posées, un reportage au plus près du terrain, et un montage sobre qui laisse la parole aux intervenants.",
    stats: [
      { value: "5+", label: "projets livrés" },
      { value: "LinkedIn", label: "des posts plus soignés et cohérents" },
      { value: "Réutilisés", label: "en entretiens, en visites et lors d’événements" },
    ],
    videos: [],
    soon: "Extrait disponible sur demande",
    note: "Les vidéos institutionnelles de cette collaboration sont diffusées sur les canaux de l’école. Un extrait peut être présenté sur demande.",
    links: { site: "https://www.icam.fr" },
  },
  {
    id: "fitbymedusa",
    name: "FitByMedusa",
    kind: "Vlogs fitness et compétition",
    tagline: "Un rythme de montage à la hauteur de l’intensité des séances.",
    headline: "Un rythme de montage à la hauteur de l’intensité des séances.",
    clientLabel: "Cliente",
    client: "Créatrice fitness, chaîne MEDUSA",
    period: "2024 à 2026",
    role: "Cadrage et montage",
    cover: { youtube: "fTYmQUEAJ5k" },
    context: [
      "FitByMedusa crée du contenu fitness et lifestyle : entraînements, compétitions, événements de la communauté force.",
      "Son audience attend de l’énergie : le montage devait la restituer sans jamais devenir illisible.",
    ],
    goal: "Donner un format immédiatement identifiable à des contenus tournés dans des conditions très variées : salles, meets, déplacements.",
    approach: "Des coupes rapides calées sur l’intensité des séances, une structure d’épisode répétable, et une continuité visuelle d’une vidéo à l’autre.",
    stats: [
      { value: "15+", label: "vidéos réalisées" },
      { value: "+10 000", label: "abonnés observés pendant la collaboration" },
      { value: "~667", label: "abonnés observés par vidéo, en moyenne" },
    ],
    videos: ["5DmLiws7RkQ", "fTYmQUEAJ5k", "G_ChgpkSWNY"],
    links: { youtube: "https://www.youtube.com/@medusa.execute", tiktok: "https://www.tiktok.com/@fitbymedusa" },
  },
  {
    // À compléter : période (et résultats d’audience si tu les as).
    id: "rico",
    name: "Rico",
    preview: "assets/videos/rico.mp4",
    kind: "YouTube, force athlétique",
    tagline: "Un powerlifter peut-il devenir streetlifter ?",
    headline: "Filmer une séance de street lifting comme un défi, du teaser au bilan.",
    clientLabel: "Client",
    client: "Powerlifter et créateur, chaîne Richmond Lifts",
    period: "",    // ← à compléter, ex. "2026"
    role: "Tournage, montage, étalonnage et motion design",
    cover: { youtube: "ti-Q6ejBndA" },
    context: [
      "Rico, alias Richmond Lifts, est powerlifter : 320 kg au squat, 210 kg au développé couché et 350 kg au soulevé de terre. Sur YouTube, il partage son quotidien dans la force athlétique.",
      "Pour « Rico x Ludo, Street Lifting », il passe une séance entière avec Ludo Adamantium, spécialiste du street lifting : muscle-up, tractions lestées et dips lestés.",
    ],
    goal: "Faire d’une longue séance d’entraînement un épisode qu’on suit comme un défi, sans couper une seule répétition décisive.",
    approach: "Un teaser qui pose l’enjeu sans dévoiler les résultats, puis la séance en trois chapitres. Étalonnage sur mesure du S-Log3 de la Sony FX3, ralentis sur les moments clés, coupes calées sur la musique, et un habillage animé dans After Effects : jingle, cartes de chapitre, compteurs de répétitions, tampons « validé » ou « raté », conseils de Ludo à l’écran.",
    stats: [
      { value: "72", label: "éléments de motion design animés" },
      { value: "3", label: "chapitres, du muscle-up aux dips à 100 kg" },
      { value: "14", label: "conseils de Ludo mis en forme à l’écran" },
    ],
    videos: ["ti-Q6ejBndA", "ZDy9sd01Dfo"],
    links: { youtube: "https://www.youtube.com/@ricopowerlifting" },
  },
  {
    id: "alice",
    name: "Alice",
    kind: "Documentaire, transhumance",
    tagline: "28 brebis, de Marseille à Barcelonnette.",
    headline: "Suivre une bergère et ses 28 brebis sur les chemins de la transhumance, de Marseille à Barcelonnette.",
    clientLabel: "Cliente",
    client: "Bergère, association Les Moutons Marseillais",
    period: "2026",
    role: "Réalisation, tournage et montage",
    cover: { image: "assets/images/alice-transhumance.jpg", alt: "Alice, bergère, assise dans une forêt de pins pendant la transhumance" },
    context: [
      "Alice est bergère au sein des Moutons Marseillais, une association d’éco-pâturage. Chaque année, elle conduit un troupeau de 28 brebis sur les chemins de la transhumance, de Marseille jusqu’à Barcelonnette.",
      "Ce documentaire suit son quotidien sur cette route : la marche, le troupeau, le rythme imposé par le terrain et les bêtes.",
    ],
    goal: "Donner à voir la réalité d’un métier de terrain souvent méconnu, à hauteur de femme et de troupeau, sans mise en scène.",
    approach: "Un tournage au plus près du troupeau et du terrain, dans l’esprit du documentaire d’observation : peu d’interventions, le temps de la marche comme fil conducteur.",
    roleNote: "Sur ce projet, j’ai assuré l’ensemble de la production : repérage, tournage sur plusieurs jours de marche, puis montage.",
    stats: [],
    videos: [],
    soon: "Documentaire en cours de montage",
    note: "Le documentaire complet sera ajouté ici dès que le montage sera finalisé.",
    links: {},
  },
];
