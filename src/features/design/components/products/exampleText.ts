/**
 * Every catalog entry is an example: stock photo (not the brand's product) and
 * an indicative price that no supplier has confirmed. Say so next to the card.
 */
import type { LocalText } from "../../rules/types";

export const EXAMPLE_TEXT = {
  badge: { ro: "Exemplu", en: "Example", nl: "Voorbeeld" },
  note: {
    ro: "Produse exemplu: fotografiile sunt generice, nu arată produsul mărcii, iar prețurile sunt orientative, neconfirmate de furnizori.",
    en: "Example products: photos are generic stock images, not the brand's product, and prices are indicative, not confirmed by suppliers.",
    nl: "Voorbeeldproducten: de foto's zijn algemene stockbeelden, niet het product van het merk, en de prijzen zijn indicatief en niet door leveranciers bevestigd.",
  },
} satisfies Record<string, LocalText>;
