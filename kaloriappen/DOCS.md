# Kaloriappen

## Installera

1. Gå till Inställningar > Appar > Installera app i Home Assistant.
2. Välj **Förråd** (Repositories) i menyn uppe till höger och lägg till adressen till det här GitHub-repot.
3. Stäng rutan, ladda om sidan och öppna **Kaloriappen** längst ner i butiken.
4. Installera, starta och slå på **Visa i sidofältet**. Första bygget tar några minuter.
5. Fyll i dina uppgifter under **Mål**, välj inköpslista och telefon där, och kryssa i det du äter under **Mat**.

## Så fungerar det

- **Målet** räknas med Mifflin-St Jeor gånger aktivitet plus överskott. Efter två veckor och minst tre vägningar föreslår appen en ändring utifrån vikten.
- **Förslagen** väger in vad som är kvar av målet, vad du brukar logga, favoriter, vad som finns hemma och vad som snart går ut.
- **Inköpslistan** räknar fram vad som saknas för de närmaste dagarna. När du bockar av en vara hamnar den under Hemma med ett bäst före-datum.
- **Synken** går åt båda håll ungefär en gång i minuten. Det du säger till röstassistenten eller lägger till i Home Assistants lista kommer in i appen.
- Datumen är uppskattningar från inköpsdagen. Förpackningens datum gäller, och du kan ändra det under Hemma.

## Logga sådant som inte finns i appen

Tryck på **Logga något annat** under I dag.

- **Sök** letar i den öppna databasen Open Food Facts. Du kan skriva ett namn eller siffrorna under streckkoden.
- **Fråga AI** uppskattar en måltid du beskriver med egna ord. Det kräver en AI-tjänst i Home Assistant med en AI-uppgift (AI task).
- **Skriv själv** om du redan vet värdena.

När du lägger till en råvara söker appen också i Livsmedelsverkets livsmedelsdatabas. Namnlistan sparas lokalt i en månad.

Söktexten skickas till Open Food Facts, och AI-frågor till den AI-tjänst du har valt. Inget annat från appen skickas med. Data från [Open Food Facts](https://openfoodfacts.org) har licensen ODbL och läggs in av frivilliga, så rimlighetskolla värdena. Värden för vanliga råvaror kommer från Livsmedelsverkets livsmedelsdatabas.

## Bilder, röst och notiser

- **Bilder** kräver en AI-tjänst som kan läsa bilder. Bilden läggs i mappen `media/kaloriappen` medan AI:n svarar och tas sedan bort. Streckkoder läses av i telefonen.
- **Röst** slås på under Mål. Säg till exempel "jag drack en chokladshake". Använder du en AI som röstassistent behöver **Hantera kommandon lokalt först** vara på. Du får en notis med vad som loggades.
- **Egen automation** kan logga genom att skicka händelsen `kaloriappen_logga` med `text: en chokladshake`.
- **Affären** måste finnas som zon i Home Assistant, och telefonen måste dela plats. Skapa zonen under Inställningar > Områden, etiketter och zoner.

## Tillskott och medicin

Lägg in det du tar under **Mål > Tillskott och medicin**. Välj klockslag, måltider eller båda.

- Klockslag ger en notis som du kan bocka av direkt, eller skjuta upp en halvtimme.
- Måltider ger en fråga när du loggar maten. Loggar du inget kommer en påminnelse när måltiden brukar vara över.
- Påminnelserna fortsätter när appen är pausad.
- Kryssa i **Dra av från det jag har hemma** för att hålla koll på lagret. När det räcker mindre än en vecka hamnar det på inköpslistan, och när du bockar av köpet fylls lagret på. För medicin är listan avstängd från början, och du får veta det i påminnelsen i stället.
- En ny förpackning antas hålla i två år.
- Medicinens namn visas bara i notiser om du slår på det. Det skickas aldrig till AI-tjänsten eller sensorerna.

Appen är en minneslapp och kontrollerar inte doser eller om något passar ihop. Den är beroende av att Home Assistant, internet och telefonens notiser fungerar, så använd den inte som enda påminnelse för medicin som är viktig att ta i tid.

## Apple Watch

1. Öppna Home Assistant-appen på din iPhone och gå till Inställningar > Companion-app > Sensorer > Apple Health-sensorer.
2. Slå på aktiv energi, viloenergi, träningsminuter och steg, och godkänn i rutan från Apple Hälsa.
3. Kaloriappen hittar sensorerna själv. Annars väljer du dem under Mål > Apple Watch.

Värdena kommer när telefonen skickar dem, inte direkt. Efter fem dagar vet appen vad som är vanligt för dig. Rör du dig då minst 100 kcal mer höjs målet med halva skillnaden, högst 500 kcal. Hårda pass och extra rörelse räknas inte dubbelt.

Slå även på sömnlängd i samma lista för att se sömn och aptit. Jämförelsen visas när det finns minst tio nätter med matlogg, varav några korta.

## Högtalaren svarar

Slå på det under Mål > Extra och välj en högtalare. Fråga sedan Assist på svenska:

- hur många kalorier har jag kvar
- hur många kalorier har jag ätit
- hur mycket protein har jag ätit
- vad ska jag äta, eller vad ska jag äta före träningen
- vad ska jag dricka

Assist kan först svara kort, och sedan läses svaret upp. Använder du en AI som röstassistent behöver den hantera kommandon lokalt först.

## Panelkort

Slå på kortet under Mål > Extra och ladda om Home Assistant. Välj sedan Lägg till kort på din panel och sök på Kaloriappen, eller skriv:

```yaml
type: custom:kaloriappen-kort
```

Kortets kod hämtas via jsDelivr från det här repot. När du stänger av det tas resursen bort. Knappen som loggar direkt fungerar bara för administratörer.

## Sensorer

| Sensor | Innehåll |
|---|---|
| `sensor.kaloriappen_atit` | Kalorier ätna i dag |
| `sensor.kaloriappen_kvar` | Kalorier kvar. Attributet `efter_schemat` visar hur mycket du ligger efter |
| `sensor.kaloriappen_protein` | Protein i dag |
| `sensor.kaloriappen_balans` | Ätet minus förbränt hittills i dag, om klockan är ansluten |
| `sensor.kaloriappen_vatten` | Vätska i dag, från vatten, loggade drycker och mat |
| `sensor.kaloriappen_forslag` | Nästa måltid |
| `sensor.kaloriappen_shake` | Bästa shaken just nu |
| `sensor.kaloriappen_inkop` | Antal varor att köpa, med namnen i `varor` |
| `sensor.kaloriappen_doser` | Antal tillskott och mediciner kvar att ta i dag, utan namn |
| `sensor.kaloriappen_gar_ut` | Antal varor som går ut inom två dagar |

### Kort till en panel

```yaml
type: entities
title: Kalorier
entities:
  - sensor.kaloriappen_kvar
  - sensor.kaloriappen_forslag
  - sensor.kaloriappen_shake
  - sensor.kaloriappen_gar_ut
```

### Egen automation för inköpslistan vid affären

Skapa en zon för affären och byt ut `person.jag`, `zone.affaren` och telefonens namn.

```yaml
alias: Inköpslista vid affären
triggers:
  - trigger: zone
    entity_id: person.jag
    zone: zone.affaren
    event: enter
conditions:
  - condition: numeric_state
    entity_id: sensor.kaloriappen_inkop
    above: 0
actions:
  - action: notify.mobile_app_min_telefon
    data:
      title: Att handla
      message: "{{ state_attr('sensor.kaloriappen_inkop', 'varor') | join(', ') }}"
```

## Data

Allt sparas lokalt i appens datamapp och följer med i Home Assistants säkerhetskopior.
