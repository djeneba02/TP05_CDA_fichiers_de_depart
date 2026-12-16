// Les Paniers Solidaires du Val · commande v0.2 · règles de validation
// Fonctions pures : elles ne touchent ni la page ni le réseau.
// Le même fichier sert dans le navigateur et sur le serveur.

// Coût d'un panier pour l'association, en centimes (pas de décimales)
const TAILLES = {
  S: { libelle: "S", cout: 600 },
  M: { libelle: "M", cout: 800 },
  L: { libelle: "L", cout: 1000 }
};
const STOCK = { S: 40, M: 50, L: 30 };          // paniers que le producteur peut livrer cette semaine
const MAX_PAR_FAMILLE = 2;
const CRENEAUX = ["17h-18h", "18h-19h"];
const RE_NOM = /^[\p{L}][\p{L}' -]*$/u;          // lettres (accents compris), espaces, tirets, apostrophes

// ============================ PARTIE A ======================================

// Modèle complet : lisez-le, il sert d'exemple pour les trois fonctions suivantes.
function validerFamille(v) {
  v = v.trim();
  if (v === "") return "Indiquez le nom de la famille.";
  if (v.length < 2) return "Le nom de la famille doit contenir au moins 2 lettres.";
  if (!RE_NOM.test(v)) return "Le nom ne doit contenir que des lettres, espaces, tirets et apostrophes.";
  return "";
}

// TODO A3 : la taille doit être une clé de TAILLES (S, M ou L).
// Message : "Choisissez une taille de panier : S, M ou L."
// Piège : "toString" est une propriété de tout objet. Utilisez Object.hasOwn(TAILLES, v).
function validerTaille(v) {
  if (!Object.hasOwn(TAILLES, v)) return "Choisissez une taille de panier : S, M ou L.";
  return ""; // à remplacer
}

// TODO A3 : le nombre de paniers est un entier de 1 à MAX_PAR_FAMILLE.
// Messages, dans cet ordre :
//   vide (espaces compris)  -> "Indiquez le nombre de paniers."
//   pas un entier           -> "Le nombre de paniers doit être un entier."
//   moins de 1              -> "Commandez au moins 1 panier."
//   plus de MAX_PAR_FAMILLE -> "Une famille ne peut pas commander plus de 2 paniers."
// Indice : String(v).trim(), Number(v), Number.isInteger(n).
function validerQuantite(v) {
  v = String(v).trim();
  if (v === "") return "Indiquez le nombre de paniers.";
  const n = Number(v);
  if (!Number.isInteger(n)) return "Le nombre de paniers doit être un entier.";
  if (n < 1) return "Commandez au moins 1 panier.";
  if (n > MAX_PAR_FAMILLE) return "Une famille ne peut pas commander plus de 2 paniers.";
  return ""; // à remplacer
}

// TODO A3 : le créneau doit être dans CRENEAUX. Message : "Choisissez un créneau de retrait."
function validerCreneau(v) {
  if (!CRENEAUX.includes(v)) return "Choisissez un créneau de retrait.";
  return ""; // à remplacer
}

// ============================ PARTIE B ======================================

// Une clé de comparaison : sans espaces autour, sans majuscules, sans accents.
// Ainsi « Traoré » et « traore » désignent la même famille. (fournie)
function cleFamille(nom) {
  return nom.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

// TODO B2 : renvoie la commande déjà enregistrée pour cette famille (ou undefined).
// On compare avec cleFamille, et on ignore la commande dont l'id vaut `sauf` (celle qu'on modifie).
// Indice : commandes.find(...)

function commandeDeLaFamille(commandes, famille, sauf) {

const existante = commandeDeLaFamille(
  commandes,
  d.famille,
  sauf
);

if (existante) {
  erreurs.famille =
    "La famille " + d.famille.trim() +
    " a déjà une commande cette semaine.";
}

if (erreurs.taille === undefined &&
    erreurs.quantite === undefined) {

  const reste = stockRestant(
    commandes,
    d.taille,
    sauf
  );

  const quantite = Number(d.quantite);

  if (quantite > reste) {
    if (reste <= 0) {
      erreurs.taille =
        "Plus de paniers de taille " + d.taille +
        " cette semaine.";
    } else {
      erreurs.taille =
        "Il ne reste que " + reste +
        " panier(s) de taille " + d.taille + ".";
    }
  }
}

  return commandes.find(commande =>
    cleFamille(commande.famille) === cleFamille(famille)
    && commande.id !== sauf
  );
}


// TODO B2 : nombre de paniers de cette taille encore disponibles = STOCK[taille] moins
// la somme des quantités déjà commandées pour cette taille (sans compter la commande `sauf`).
// Indice : filter puis reduce.

function stockRestant(commandes, taille, sauf) {
  const commandesTaille = commandes.filter(commande =>
    commande.taille === taille && commande.id !== sauf
  );

  const total = commandesTaille.reduce((somme, commande) => {
    return somme + commande.quantite;
  }, 0);

  return STOCK[taille] - total;
}


// TODO B1a : ce que le trésorier envoie au producteur le lundi : le nombre de paniers par taille.
// Résultat attendu pour une liste vide : { S: 0, M: 0, L: 0 }

function totauxParTaille(commandes) {
  return commandes.reduce((total, commande) => {
    total[commande.taille] += commande.quantite;
    return total;
  }, { S: 0, M: 0, L: 0 });
}


// TODO B1a : ce que les paniers coûtent à l'association, en centimes
// (somme de TAILLES[taille].cout x quantité). Indice : reduce.
 function coutTotal(commandes) {
  return commandes.reduce((total, commande) => {
    return total + TAILLES[commande.taille].cout * commande.quantite;
  }, 0);
}

// Valide toute la commande : renvoie un objet { champ: message }, vide si tout va bien
function validerCommande(recu, commandes, sauf) {
  // Le serveur ne maîtrise pas ce qu'il reçoit : on force chaque champ en texte
  const d = {};
  for (const champ of ["famille", "taille", "quantite", "creneau"]) d[champ] = String(recu?.[champ] ?? "");
  const erreurs = {};
  const verif = (champ, message) => { if (message) erreurs[champ] = message; };

  // TODO A4 : une ligne verif(...) par champ, avec les quatre fonctions de la partie A.
  verif("famille", validerFamille(d.famille));
  verif("taille", validerTaille(d.taille));
  verif("quantite", validerQuantite(d.quantite));
  verif("creneau", validerCreneau(d.creneau));

  // TODO B2 : deux règles qui dépendent des commandes déjà enregistrées.
  // 1. Une famille ne commande qu'une fois par semaine. Si la famille a déjà une commande :
  //    erreurs.famille = "La famille Diop a déjà une commande cette semaine."  (le nom saisi, sans espaces autour)
  // 2. Le stock : on ne teste que si la taille et la quantité sont valides. Si la quantité dépasse le reste :
  //    reste <= 0 -> erreurs.taille = "Plus de paniers de taille M cette semaine."
  //    sinon      -> erreurs.taille = "Il ne reste que 1 panier(s) de taille M."

  return erreurs;
}

if (typeof module !== "undefined") {
  module.exports = { TAILLES, STOCK, MAX_PAR_FAMILLE, CRENEAUX, validerFamille, validerTaille, validerQuantite, validerCreneau, cleFamille, commandeDeLaFamille, stockRestant, totauxParTaille, coutTotal, validerCommande };
}
