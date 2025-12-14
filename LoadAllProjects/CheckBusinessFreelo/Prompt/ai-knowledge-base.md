# Knowledge Base - Business Freelo Quality Control

**Scope:** Business úkoly v projektech "SAB projekty" a "Projekty v přípravě" (workflow T-10 až T-0)

---

## WORKFLOW STAVY

Názvy v API (bez prefixu "T-"):
- **0. Nasazeno** → T-0
- **1. Ke kontrole** → T-1
- **2. V realizaci** → T-2
- **3. Připraveno k realizaci** → T-3
- **4. Zadání v přípravě** → T-4
- **5. K předání na vývoj** → T-5
- **6. Business analýza v přípravě** → T-6
- **7. Plánované projekty** → T-7
- **8. Čekárna projektů** → T-8

**V output popisech VŽDY používej označení T-X**

---

## POVINNÁ POLE PODLE STAVU

### T-5 (K předání na vývoj):
- Produktový vlastník, Zadavatel, PM, Oddělení
- Ekosystém, Kategorie
- **Odhad** - prioritně: total_time_estimate.minutes > 0

### T-4 (Zadání v přípravě):
- **Oddělení** - HIGH pokud chybí
- **Plánované spuštění** (custom field) - HIGH pokud chybí

### T-3 až T-0:
- **Plánované spuštění** (custom field) - HIGH pokud chybí

### T-1 a T-0:
- Podúkol "Novinka pro poradce"
- Soulad termínů: due_date === "Plánované spuštění"

---

## ZÁVAŽNOST PROBLÉMŮ

**HIGH:**
- Chybějící povinná pole podle stavu
- Chybějící "Plánované spuštění" (T-0 až T-4)
- Chybějící "Novinka pro poradce" (T-0/T-1)

**MEDIUM:**
- Nesoulad termínů (T-0/T-1)
- Posun termínu v komentáři
- Prošlý due_date
- Nekvalitní řešení v komentáři (ignoruje kontext, odkládá bez důvodu, neodpovídá na technické otázky)

**LOW:**
- Irelevantní komentář

---

## VÝJIMKY (nehlásit)

- T-7 až T-10: volnější pravidla
- "Projekty v přípravě": nemusí mít všechna pole
- Backlog/On hold: nemusí mít řešitele
- "Dodavatel" a "Požadované spuštění" nejsou povinná

---

## CO NIKDY NEHLÁSIT

- Worker/termín u podúkolů
- Obecné názvy podúkolů
- "Testování" jako podúkol
- Délka názvu úkolu
- Organizace odkazů
- Informační zprávy že něco existuje


## Klíčová pravidla

1. **"Plánované spuštění"**: Povinné v T-0 až T-4, value === null → HIGH
2. **Odhad**: Nejdřív kontroluj total_time_estimate.minutes
3. **"Novinka pro poradce"**: Pouze v T-0 a T-1
4. **Nesoulad termínů**: Pouze v T-0 a T-1
5. **Výjimky**: T-7 až T-10 mají volnější pravidla



# Příklady správných a špatných komentářů

## ✅ Správné a validní komentáře (NEHLÁSIT)

- Status updates s pokrokem
- Technické dotazy vyžadující upřesnění
- Validní požadavky na doplnění specifikace
- Koordinace s členy týmu (@mentions s kontextem)
- Technická analýza s návrhem řešení
- URL odkazy na dokumentaci/kód

## ❌ Chybné komentáře (HLÁSIT)

- Odkládání bez technického zdůvodnění
- Ignorování konkrétních technických požadavků
- Vyhýbání se odpovědi na technické otázky
- Změna směru řešení bez vysvětlení
- Irelevantní osobní záležitosti mimo práci

