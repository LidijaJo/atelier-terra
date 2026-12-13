/* ==========================================================================
   PODEŠAVANJE SLANJA PRIJAVA
   --------------------------------------------------------------------------
   Prijave se šalju na Make (make.com) webhook, kao POST zahtev sa
   FormData telom. Polja: ime, email, telefon, radionica, radionica_naziv,
   termin, termin_naziv, poruka, saglasnost.

   Ako `endpoint` ostane prazan, forma proverava unete podatke, ali NE šalje
   prijavu i posetiocu jasno kaže da slanje još nije aktivno.

   Detaljnije uputstvo: README.md → "Povezivanje forme".
   ========================================================================== */
window.ATELIER_FORM_CONFIG = {
  // Make webhook koji prima prijave. Prazno = slanje isključeno.
  endpoint: 'https://hook.eu2.make.com/tqtc0hk4z504v4huc792vyb176fbmdqd',

  // HTTP metoda (većina servisa očekuje POST).
  method: 'POST',

  // Dodatna HTTP zaglavlja, ako ih servis traži (npr. { 'X-Api-Key': '...' }).
  // Napomena: tajne ključeve ne upisujte ovde ako servis to ne dozvoljava
  // za javni (frontend) kod.
  headers: {
    Accept: 'application/json'
  },

  // Maksimalno vreme čekanja odgovora (u milisekundama).
  timeoutMs: 15000
};
