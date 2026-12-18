CAMPUSRIDE — Mini-projet de covoiturage étudiant
================================================

TECHNOLOGIES
- HTML5 : structure des pages (accueil, connexion, inscription).
- CSS3 : mise en page responsive pour ordinateur, tablette et mobile.
- JavaScript : validation des formulaires, affichage dynamique des trajets,
  réservations simulées, avis, espace personnel et interactions.
- AJAX avec Fetch API : requêtes asynchrones vers les services cartographiques.

LANCEMENT
1. Décompressez le dossier CampusRide.
2. Ouvrez le dossier dans Visual Studio Code.
3. Lancez index.html avec l'extension Live Server (recommandé).
4. Créez un compte via « Rejoindre CampusRide » puis connectez-vous.

Le site doit être lancé sur localhost (Live Server) plutôt qu'en ouvrant le fichier
par double-clic. La géolocalisation du navigateur nécessite un contexte sécurisé
(HTTPS ou localhost) et l'autorisation de l'utilisateur.

FONCTIONNALITÉS
- Recherche et filtrage des trajets par départ, destination, date et places.
- Publication d'un trajet après connexion.
- Détails du trajet dans une fenêtre intégrée à la page.
- Réservation simulée avec choix du point de rendez-vous sur une carte.
- Mise à jour des places disponibles et annulation d'une réservation.
- Espace personnel : trajets proposés et réservations.
- Avis sur le site ou sur un conducteur (un conducteur ne peut pas s'évaluer lui-même).
- Calcul de distance et de durée estimées.

AJAX / API CARTOGRAPHIQUES
- Nominatim (OpenStreetMap) : recherche des coordonnées des villes.
- Photon : service de secours pour la recherche des villes.
- OSRM : calcul de l'itinéraire routier, de la distance et de la durée estimées.
- Leaflet + tuiles OpenStreetMap : carte interactive pour choisir un lieu de rendez-vous.

Les appels sont réalisés avec fetch() et async/await. Les résultats de géocodage
sont mis en cache dans LocalStorage afin d'éviter de répéter les mêmes requêtes.
Ces services nécessitent une connexion Internet et peuvent être temporairement
indisponibles ; le site affiche alors un message d'erreur et permet de réessayer.

DONNÉES ET LIMITES
- Les trajets, comptes, réservations et avis sont conservés dans LocalStorage.
- Les comptes de démonstration sont créés par l'utilisateur via le formulaire.
- Les profils et avis initiaux sont des exemples de démonstration.
- Il n'existe pas de serveur ni de base de données dans cette version front-end.
- Les mots de passe sont stockés localement sans hachage : ne pas utiliser de
  données personnelles réelles ni déployer cette version comme service public.
- Aucune réservation réelle ni aucun paiement ne sont effectués.

TEST RAPIDE
1. Créez un compte et connectez-vous.
2. Publiez un trajet avec une date future.
3. Utilisez « Calculer » pour tester les appels AJAX (connexion Internet requise).
4. Depuis un autre compte de démonstration, réservez une place et choisissez un point.
5. Vérifiez la diminution du nombre de places dans les trajets disponibles.
6. Annulez la réservation depuis « Mon espace » et vérifiez que la place est restaurée.


AUDIT DE PRESENTATION — VERSION AMELIOREE
- Espacements et largeurs harmonises entre les sections.
- Cartes, formulaires, boutons et titres utilisent une hierarchie visuelle coherente.
- Mise en page adaptee aux ecrans mobiles et tablettes.
- Les avis initiaux sont identifies comme avis de demonstration.
- La publication d'un avis necessite une session connectee, comme indique dans la FAQ.
- Le projet reste une demonstration front-end : les donnees sont conservees localement dans le navigateur.
