# Filibus Chartres

Nächste Busse, Verspätungen und Fahrzeuge des Filibus-Netzes (Chartres, Frankreich), gelesen aus dem offenen Echtzeit-Feed des Netzes. Kein Konto und kein API-Schlüssel: der Dienst wird über die Cloud erreicht.

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suche **Filibus Chartres** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist: die Integration erscheint in der Liste.

## Konfiguration

- **Beobachtete Haltestelle**: die GTFS-`stop_id` deiner Haltestelle (siehe `stops.txt` in den [Filibus-Open-Data](https://transport.data.gouv.fr/datasets/reseau-filibus)), z. B. `0:FRICH2A`. Optional.
- **Linienfilter**: zählt nur die Fahrzeuge einer Linie (`A`, `2`...). Optional.
- **Annäherungsschwelle** und **Verspätungsschwelle**: Minuten für die Szenen-Auslöser.
- **Aktualisierungsintervall**: wie oft der Feed gelesen wird (mindestens eine Minute).

Die Schaltfläche **Filibus-Feed testen** prüft, ob der Feed antwortet.

## Verwendung

Die Integration erstellt ein Gerät, **Filibus Chartres**, mit drei Sensoren: Fahrzeuge im Einsatz, mittlere Verspätung (Minuten) und Minuten bis zum nächsten Bus an der beobachteten Haltestelle. Füge sie deinen Dashboards hinzu.

## Szenen und Dashboards

- Auslöser: **Bus nähert sich** (nächster Bus innerhalb der Schwelle, Variablen `stop` und `minutes`) und **Netz verspätet** (mittlere Verspätung erreicht die Schwelle, Variable `delay`). Jeder feuert einmal, wenn die Bedingung beginnt.
- Aktion: **Filibus-Daten aktualisieren** liest den Feed sofort und liefert `vehicles`, `average_delay` und `next_arrival` (-1, wenn kein Bus zur Haltestelle fährt).
- Widget: **Filibus-Netz** zeigt die drei Werte, Haltestelle und Linie sowie eine Schaltfläche zum Aktualisieren.

## Hilfe

Eine Frage oder ein Problem? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-filibus-chartres/issues).
