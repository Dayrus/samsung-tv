# Samsung Smart TV pour Domotique — v1.0.0

Contrôle local de télévisions Samsung Tizen. Protocoles vérifiés sur le modèle de référence QE65Q67AAUXXC (2021). Nécessite le cœur Domotique avec la migration 028 et la capacité Samsung TV. Ni SmartThings ni MQTT ne sont nécessaires.

## Installation

- Option recommandée : dans Domotique, page **Modules > Installer ou mettre à jour un module > Installer Samsung Smart TV**. La copie du module est fournie avec le cœur.
- Option GitHub : publier domotique.module.json et index.mjs à la racine d'un dépôt dédié, créer le tag v1.0.0, puis utiliser l'installation habituelle par dépôt et tag. Ne pas installer les deux variantes simultanément (même identifiant de module).

Configure une à quatre TV. Pour chacune, renseigne une IPv4 privée et, pour Wake-on-LAN, la MAC utilisée sur le réseau. Le broadcast est facultatif (255.255.255.255 par défaut ; pour un réseau 192.168.1.0/24, 192.168.1.255 peut être préférable).
Enregistre les réglages, active le module, allume la TV et clique sur **Appairer la télévision**. Accepte rapidement la demande Domotique sur son écran. Le token et l'empreinte TLS sont conservés chiffrés côté worker. Un changement d'adresse IP ou de certificat nécessite un nouvel appairage. Ne pas supprimer data/modules-key.bin.

Les appareils sont créés uniquement lorsqu'une IP est renseignée. Les identifiants sont conservés si un réglage change, pour ne pas casser les cartes et scénarios. Renommer les appareils dans la page Appareils. Si une TV optionnelle est retirée, ses anciens états restent historiques et sa disponibilité devient fausse.

## Commandes

Créer une carte Bouton et choisir l'appareil Samsung puis l'action désirée (ou une carte Interrupteur, avec l'état Allumée). Les mêmes actions sont utilisables dans les automatisations, scénarios et Node-RED en mode Exécution directe. Aucune commande ne dépend de MQTT.

- ON par Wake-on-LAN, OFF, bascule alimentation.
- Télécommande : volume, muet, navigation, menu, accueil, sources, lecture, chiffres et chaînes.
- Volume absolu de 0 à 100 et mode muet via UPnP.
- Ouvrir ou fermer une application en fournissant son identifiant numérique comme texte.
- Commande personnalisée KEY_* (compatibilité variable selon le modèle).
- Sélection directe HDMI1/2/3 non fonctionnelle sur le modèle de référence ; utiliser HDMI ou le menu Source.

| Application | ID |
|---|---|
| YouTube | 111299001912 |
| Netflix | 3201907018807 |
| Prime Video | 3201910019365 |
| Disney+ (à vérifier suivant le modèle) | 3202204027038 |
| Spotify (à vérifier) | 3201606009684 |

Les états sont collectés toutes les 15 secondes environ et une collecte est programmée après chaque commande. Un échec réseau rend la TV indisponible et présumée éteinte ; cela ne distingue pas une TV éteinte d'une panne réseau. Les valeurs non mesurables conservent leur dernière valeur connue. Une application en cours d'exécution n'est pas forcément visible à l'écran. Les commandes envoyées ne prouvent pas que la TV a réalisé l'action ; lire les états pour confirmer lorsque l'information est disponible.

## Architecture / sécurité

Le module externe exporte collect(config, context) et execute(config, command, context). Son manifeste déclare actions et samsungTv: true. Le worker exécute les commandes dans une file SQLite bornée, en dehors du serveur web. La capacité dédiée du cœur autorise uniquement les opérations Samsung prédéfinies sur les appareils configurés. Les tokens ne sont pas transmis au module externe, et les communications authentifiées passent par WSS/HTTPS 8002 avec empreinte TLS vérifiée après le premier appairage, sans désactiver la validation TLS de l'application. L'API d'information utilise HTTP 8001 ; UPnP utilise HTTP 9197 ; WOL UDP 9. Aucun port de la TV ne doit être exposé sur Internet.

Le protocole Samsung n'est pas une API universelle garantie. Valider notamment le volume absolu, l'allumage et les applications sur chaque modèle.
