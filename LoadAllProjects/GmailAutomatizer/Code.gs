/**
 * Projde emaily s labelem "emaily-aplikační" a ty, které nejsou v doručené poště,
 * označí labelem "Projekty hromadné"
 */
function processApplicationEmails() {
  try {
    // Získání labelů
    const applicationLabel = GmailApp.getUserLabelByName("emaily-aplikační");
    if (!applicationLabel) {
      Logger.log('Label "emaily-aplikační" nebyl nalezen');
      return;
    }

    // Získání nebo vytvoření labelu "Projekty hromadné"
    let bulkProjectsLabel = GmailApp.getUserLabelByName("Projekty hromadné");
    if (!bulkProjectsLabel) {
      bulkProjectsLabel = GmailApp.createLabel("Projekty hromadné");
      Logger.log('Vytvořen nový label "Projekty hromadné"');
    }

    // Získání všech konverzací s labelem "emaily-aplikační"
    const threads = applicationLabel.getThreads();
    Logger.log(`Nalezeno ${threads.length} konverzací s labelem "emaily-aplikační"`);

    let processedCount = 0;
    let labeledCount = 0;

    // Procházení všech konverzací
    for (const thread of threads) {
      processedCount++;

      // Kontrola, zda je konverzace v doručené poště
      const isInInbox = thread.isInInbox();

      if (!isInInbox) {
        // Pokud NENÍ v doručené poště, přidat label "Projekty hromadné"
        thread.addLabel(bulkProjectsLabel);
        labeledCount++;
        Logger.log(`Konverzace "${thread.getFirstMessageSubject()}" označena jako "Projekty hromadné"`);
      } else {
        Logger.log(`Konverzace "${thread.getFirstMessageSubject()}" je v doručené poště - přeskočeno`);
      }
    }

    Logger.log(`\nShrnutí:`);
    Logger.log(`Zpracováno konverzací: ${processedCount}`);
    Logger.log(`Označeno labelem "Projekty hromadné": ${labeledCount}`);
    Logger.log(`V doručené poště (přeskočeno): ${processedCount - labeledCount}`);

  } catch (error) {
    Logger.log(`Chyba: ${error.toString()}`);
    throw error;
  }
}

/**
 * Pomocná funkce pro testování - vypíše prvních 10 konverzací
 */
function testListApplicationEmails() {
  const applicationLabel = GmailApp.getUserLabelByName("emaily-aplikační");
  if (!applicationLabel) {
    Logger.log('Label "emaily-aplikační" nebyl nalezen');
    return;
  }

  const threads = applicationLabel.getThreads(0, 10);
  Logger.log(`Prvních 10 konverzací s labelem "emaily-aplikační":\n`);

  for (let i = 0; i < threads.length; i++) {
    const thread = threads[i];
    Logger.log(`${i + 1}. ${thread.getFirstMessageSubject()}`);
    Logger.log(`   V doručené poště: ${thread.isInInbox()}`);
    Logger.log(`   Datum: ${thread.getLastMessageDate()}`);
    Logger.log(`   Počet zpráv: ${thread.getMessageCount()}\n`);
  }
}

/**
 * Funkce pro automatické spouštění - můžete nastavit jako trigger
 * Zpracovává emaily po dávkách, aby se předešlo timeoutu
 */
function processApplicationEmailsBatch() {
  const BATCH_SIZE = 100; // Počet konverzací zpracovaných najednou

  try {
    const applicationLabel = GmailApp.getUserLabelByName("emaily-aplikační");
    if (!applicationLabel) {
      Logger.log('Label "emaily-aplikační" nebyl nalezen');
      return;
    }

    let bulkProjectsLabel = GmailApp.getUserLabelByName("Projekty hromadné");
    if (!bulkProjectsLabel) {
      bulkProjectsLabel = GmailApp.createLabel("Projekty hromadné");
    }

    const threads = applicationLabel.getThreads(0, BATCH_SIZE);
    let labeledCount = 0;

    for (const thread of threads) {
      if (!thread.isInInbox()) {
        thread.addLabel(bulkProjectsLabel);
        labeledCount++;
      }
    }

    Logger.log(`Zpracováno ${threads.length} konverzací, označeno ${labeledCount}`);

  } catch (error) {
    Logger.log(`Chyba: ${error.toString()}`);
    throw error;
  }
}
