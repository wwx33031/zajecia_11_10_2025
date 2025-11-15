# Personal Finance Tracker

Aplikacja webowa do śledzenia finansów osobistych napisana w HTML, CSS i JavaScript.

## Opis projektu

Personal Finance Tracker to intuicyjna aplikacja umożliwiająca użytkownikom:

- Rejestrowanie przychodów i wydatków
- Kategoryzowanie transakcji
- Generowanie raportów finansowych
- Wizualizację danych w formie wykresów
- Eksport danych do CSV i PDF

## Funkcjonalności

### Podstawowe

- ✅ Dodawanie transakcji (przychody/wydatki)
- ✅ Kategoryzowanie transakcji
- ✅ Wyświetlanie listy transakcji z sortowaniem i filtrowaniem
- ✅ Podsumowanie finansowe (saldo, przychody, wydatki)
- ✅ Responsywny design

### Zaawansowane

- ✅ Motyw ciemny/jasny
- ✅ Wykresy kołowe (rozkład wydatków po kategoriach)
- ✅ Wykresy liniowe (trendy finansowe w czasie)
- ✅ Eksport danych do CSV
- ✅ Eksport raportów do PDF (drukowanie)
- ✅ Lokalne przechowywanie danych

## TODO:

- Zmiana koloru interfejsu

## Architektura projektu

### Struktura plików

```
personal-finance-tracker/
├── index.html              # Główna strona aplikacji
├── README.md              # Dokumentacja
├── css/
│   ├── styles.css         # Główne style CSS
│   ├── components.css     # Style komponentów
│   └── themes.css         # Zmienne motywów
└── js/
    ├── app.js            # Główna logika aplikacji
    ├── storage.js        # Obsługa localStorage
    ├── ui.js             # Manipulacja DOM i interfejs użytkownika
    ├── charts.js         # Generowanie wykresów Chart.js
    └── export.js         # Funkcje eksportu danych
```

### Technologie

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Biblioteki**: Chart.js (wykresy)
- **Storage**: Browser localStorage
- **Responsive**: CSS Grid/Flexbox

## Instalacja i uruchomienie

1. Sklonuj repozytorium:

```bash
git clone <repository-url>
cd personal-finance-tracker
```

2. Otwórz aplikację w przeglądarce:

```bash
# Otwórz plik index.html w przeglądarce
open index.html
# lub
# Uruchom lokalny serwer
python -m http.server 8000
# Następnie otwórz http://localhost:8000
```

## Użytkowanie

### Dodawanie transakcji

1. Wypełnij formularz:
   - Kwota (wymagane)
   - Opis (wymagany)
   - Kategoria (wymagany)
   - Data (wymagany)
   - Typ (przychód/wydatek)

### Filtrowanie i sortowanie

- Użyj filtrów kategorii i dat do zawężenia wyników
- Sortuj transakcje po dacie lub kwocie

### Wizualizacja danych

- Zobacz podsumowanie finansowe w sekcji "Podsumowanie"
- Analizuj wydatki w wykresach kołowych
- Śledź trendy w wykresach liniowych

### Eksport danych

- **CSV**: Pobierz wszystkie transakcje w formacie CSV
- **PDF**: Wydrukuj raport finansowy

## Historia commitów

Projekt został zrealizowany zgodnie z metodyką incremental development:

1. **feat: add .gitignore file** - Podstawowa konfiguracja projektu
2. **feat: add main HTML structure** - Struktura HTML z formularzami i sekcjami
3. **feat: add main CSS styles** - Responsywny CSS z motywami
4. **feat: add component-specific CSS styles** - Style komponentów
5. **feat: add theme system** - System motywów ciemny/jasny
6. **feat: add storage module** - Moduł localStorage
7. **feat: add UI module** - Interfejs użytkownika
8. **feat: add charts module** - Wizualizacja danych
9. **feat: add export module** - Funkcje eksportu
10. **feat: add main application module** - Koordynacja aplikacji

## Kryteria zaliczenia

Projekt spełnia wszystkie wymagania:

- ✅ Szczegółowa specyfikacja projektu (30 pkt)
- ✅ Tablica Trello z zadaniami (30 pkt)
- ✅ Repozytorium Git (30 pkt)
- ✅ Prezentacja projektu (10 pkt)

## Rozszerzenia przyszłe

- Backend API dla synchronizacji między urządzeniami
- Uwierzytelnianie użytkowników
- Więcej typów wykresów
- Import danych z banków
- Powiadomienia push
- Aplikacja mobilna (PWA)

## Autor

Projekt zrealizowany w ramach przedmiotu "Języki i Paradygmaty Programowania"

## Licencja

Projekt edukacyjny - wszystkie prawa zastrzeżone.
