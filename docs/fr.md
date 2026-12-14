# Filibus Chartres

Prochains bus, retards et véhicules du réseau Filibus (Chartres), lus dans le flux temps réel ouvert du réseau. Pas de compte ni de clé d'API : le service est joint par le cloud.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Filibus Chartres** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

- **Arrêt suivi** : le `stop_id` GTFS de votre arrêt (voir `stops.txt` dans les [données ouvertes Filibus](https://transport.data.gouv.fr/datasets/reseau-filibus)), ex. `0:FRICH2A`. Facultatif.
- **Filtre de ligne** : ne compte que les véhicules d'une ligne (`A`, `2`...). Facultatif.
- **Seuil d'approche** et **Seuil de retard** : minutes utilisées par les déclencheurs de scène.
- **Intervalle de rafraîchissement** : fréquence de lecture du flux (une minute minimum).

Le bouton **Tester le flux Filibus** vérifie que le flux répond.

## Utilisation

L'intégration crée un appareil, **Filibus Chartres**, avec trois capteurs : véhicules en service, retard moyen (minutes) et minutes avant le prochain bus à l'arrêt suivi. Ajoutez-les à vos tableaux de bord.

## Scènes et tableaux de bord

- Déclencheurs : **Bus qui approche** (prochain bus dans le seuil d'approche, variables `stop` et `minutes`) et **Réseau en retard** (le retard moyen atteint le seuil, variable `delay`). Chacun part une fois quand la condition commence.
- Action : **Actualiser les données Filibus** lit le flux immédiatement et renvoie `vehicles`, `average_delay` et `next_arrival` (-1 si aucun bus ne va vers l'arrêt).
- Widget : **Réseau Filibus** affiche les trois valeurs, l'arrêt et la ligne suivis, et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-filibus-chartres/issues).
