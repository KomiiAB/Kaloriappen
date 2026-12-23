# Handla

En inköpslista som är snabb att öppna, fylla på och bocka av. Den visar en vanlig lista i Home Assistant, så allt syns även där.

## Kom igång

1. Starta appen och slå på **Visa i sidofältet**.
2. Appen väljer samma lista som Kaloriappen. Du kan byta lista med kugghjulet.
3. Kaloriappen måste ha en lista vald under **Mål > Home Assistant > Synka inköpslistan med** för att maten ska komma med.

## Använda listan

- Skriv en vara och tryck Lägg till. Flera på en gång går bra med komma emellan: `toapapper, batterier, schampo`.
- Tryck på en rad för att bocka av den. Tryck igen under **I korgen** för att lägga tillbaka den.
- Tryck på de tre punkterna för att ändra text, byta avdelning eller ta bort. Appen minns avdelningen till nästa gång.
- Tappar telefonen täckningen i butiken sparas ändringarna i telefonen och skickas när den är tillbaka. Listan behöver ha hunnit öppnas först.
- Mat som bockas av här hamnar under Hemma i Kaloriappen inom någon minut.

## Ikon på hemskärmen (iPhone)

Öppna kugghjulet och kopiera länken. Skapa sedan en genväg i appen Genvägar med åtgärden **Öppna URL:er**, klistra in länken och välj **Lägg till på hemskärmen**.

## Vem ser appen?

Bara administratörer ser den i sidofältet. Vill du att fler ska se den går det att ändra med `panel_admin: false` i config.yaml.
