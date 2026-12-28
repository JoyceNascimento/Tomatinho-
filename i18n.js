// Tomatinho: idiomas (PT, EN, ES). O texto em português é a chave.
(function () {
  const W = [ // [pt, en, es]
    ['Pular', 'Skip', 'Saltar'], ['Continuar', 'Continue', 'Continuar'], ['Cancelar', 'Cancel', 'Cancelar'], ['Fechar', 'Close', 'Cerrar'],
    ['Oi! Eu sou o Tomatinho.', "Hi! I'm Tomatinho.", '¡Hola! Soy Tomatinho.'],
    ['Vou te ajudar nas compras do mês, sem estresse e sem esquecer nada.', "I'll help with your monthly shopping, stress-free and without forgetting anything.", 'Te ayudo con las compras del mes, sin estrés y sin olvidar nada.'],
    ['Sua lista vira um pé de tomate', 'Your list becomes a tomato vine', 'Tu lista se vuelve una tomatera'],
    ['Cada corredor do mercado é um tomate. Marcou tudo do corredor? Ele amadurece.', 'Each store aisle is a tomato. Checked everything in the aisle? It ripens.', 'Cada pasillo del súper es un tomate. ¿Marcaste todo el pasillo? Madura.'],
    ['Eu cuido da meta e da memória', 'I watch the budget and remember for you', 'Cuido del presupuesto y de la memoria'],
    ['Aviso quando a compra chega a 80% do valor que você quer gastar e lembro do que você costuma esquecer.', 'I warn you at 80% of what you want to spend and remind you of what you usually forget.', 'Aviso cuando la compra llega al 80% de lo que quieres gastar y te recuerdo lo que sueles olvidar.'],
    ['Compre junto, em tempo real', 'Shop together, in real time', 'Compren juntos, en tiempo real'],
    ['Compartilhe a lista com quem mora com você e veja na hora quem marcou cada item.', 'Share the list with the people you live with and see right away who checked each item.', 'Comparte la lista con quien vive contigo y mira al momento quién marcó cada producto.'],
    ['Como posso te chamar?', 'What should I call you?', '¿Cómo te llamo?'], ['Seu nome', 'Your name', 'Tu nombre'],
    ['Começar minha lista', 'Start my list', 'Empezar mi lista'], ['Tenho um backup', 'I have a backup', 'Tengo una copia'],
    ['Já tenho conta ·', 'I have an account ·', 'Ya tengo cuenta ·'], ['Entrar', 'Sign in', 'Entrar'],
    ['Compras do mês', 'Monthly shopping', 'Compras del mes'], ['Lista vazia', 'Empty list', 'Lista vacía'], ['Lista vazinha', 'Empty list', 'Lista vacía'],
    ['Digite um item aqui embaixo. Eu coloco no corredor certo.', "Type an item below. I'll put it in the right aisle.", 'Escribe un producto abajo. Lo pongo en el pasillo correcto.'],
    ['Adicionar item… ex.: 2 leite', 'Add item… e.g. 2 milk', 'Agregar… ej.: 2 leche'], ['Adicionar item', 'Add item', 'Agregar producto'], ['Adicionar', 'Add', 'Agregar'],
    ['Convidar', 'Invite', 'Invitar'], ['Sem meta', 'No budget', 'Sin presupuesto'], ['EDITAR', 'EDIT', 'EDITAR'], ['DEFINIR', 'SET', 'DEFINIR'],
    ['Abrir corredor', 'Open aisle', 'Abrir pasillo'], ['Maduro · pronto', 'Ripe · done', 'Maduro · listo'],
    ['Fechar compra', 'Finish shopping', 'Cerrar compra'], ['Fechar compra agora', 'Finish shopping now', 'Cerrar compra ahora'],
    ['Pé de tomate', 'Tomato vine', 'Tomatera'], ['COMPARAR', 'COMPARE', 'COMPARAR'], ['Comparar', 'Compare', 'Comparar'],
    ['Não tinha no mercado', "Store didn't have it", 'No había en el súper'], ['Editar item', 'Edit item', 'Editar producto'],
    ['Comparar com outra marca', 'Compare with another brand', 'Comparar con otra marca'], ['Apagar da lista', 'Delete from list', 'Borrar de la lista'],
    ['Novo item', 'New item', 'Producto nuevo'], ['Nome', 'Name', 'Nombre'], ['Quantidade', 'Quantity', 'Cantidad'], ['Medida', 'Unit', 'Medida'],
    ['Preço total (R$)', 'Total price (R$)', 'Precio total (R$)'], ['Corredor', 'Aisle', 'Pasillo'],
    ['Adicionar à lista', 'Add to list', 'Agregar a la lista'], ['Salvar alterações', 'Save changes', 'Guardar cambios'],
    ['Ele sai desta lista. Dá para desfazer logo depois.', 'It leaves this list. You can undo right after.', 'Sale de esta lista. Puedes deshacerlo enseguida.'],
    ['Apagar item', 'Delete item', 'Borrar producto'], ['Manter na lista', 'Keep it', 'Mantener'], ['DESFAZER', 'UNDO', 'DESHACER'], ['TROCAR', 'CHANGE', 'CAMBIAR'],
    ['Voltou para a lista!', 'Back on the list!', '¡Volvió a la lista!'], ['Item atualizado.', 'Item updated.', 'Producto actualizado.'],
    ['Acontece! O que eu faço com ele?', 'It happens! What should I do with it?', '¡Pasa! ¿Qué hago con él?'],
    ['Lembrar na próxima compra', 'Remind me next time', 'Recordar en la próxima compra'], ['Tirar da lista', 'Remove from list', 'Quitar de la lista'],
    ['Para a próxima compra', 'For next time', 'Para la próxima compra'], ['Para a próxima compra:', 'For next time:', 'Para la próxima:'],
    ['Não tinha no mercado. Eles voltam sozinhos para a lista quando você fechar esta compra.', "The store didn't have them. They come back to the list when you finish this shopping.", 'No había en el súper. Vuelven solos a la lista cuando cierres esta compra.'],
    ['Voltar agora', 'Bring back', 'Volver ahora'],
    ['Meta desta compra', 'Budget for this shop', 'Presupuesto de esta compra'], ['Eu aviso quando chegar a 80% e quando passar.', "I'll warn you at 80% and when you go over.", 'Aviso al llegar al 80% y cuando te pases.'],
    ['Salvar meta', 'Save budget', 'Guardar'], ['Comprar sem meta', 'Shop without budget', 'Comprar sin presupuesto'], ['Agora não', 'Not now', 'Ahora no'], ['Valor da meta', 'Budget amount', 'Monto'],
    ['Atenção: você chegou a 80% da meta.', "Heads up: you've reached 80% of your budget.", 'Atención: llegaste al 80% del presupuesto.'],
    ['Todos os corredores maduros! Hora de fechar a compra.', 'All aisles ripe! Time to finish shopping.', '¡Todos los pasillos maduros! Hora de cerrar la compra.'],
    ['Quanto você pagou? (R$)', 'How much did you pay? (R$)', '¿Cuánto pagaste? (R$)'], ['Salvar e comemorar', 'Save and celebrate', 'Guardar y celebrar'], ['Ainda não', 'Not yet', 'Todavía no'],
    ['Compra concluída!', 'Shopping done!', '¡Compra lista!'], ['TOMATINHOS', 'TOMATOES', 'TOMATITOS'], ['ECONOMIA', 'SAVED', 'AHORRO'], ['ACIMA', 'OVER', 'EXCESO'], ['GASTO', 'SPENT', 'GASTO'], ['ITENS', 'ITEMS', 'PRODUCTOS'],
    ['Voltar para a lista', 'Back to the list', 'Volver a la lista'], ['Mês que vem a gente acerta!', "We'll nail it next month!", '¡El mes que viene lo logramos!'],
    ['Minhas listas', 'My lists', 'Mis listas'], ['Nova lista… ex.: Churrasco', 'New list… e.g. Barbecue', 'Nueva lista… ej.: Asado'], ['Abrir lista', 'Open list', 'Abrir lista'],
    ['Convidar alguém', 'Invite someone', 'Invitar a alguien'], ['Renomear', 'Rename', 'Renombrar'], ['Apagar lista', 'Delete list', 'Borrar lista'], ['Novo nome da lista', 'New list name', 'Nuevo nombre'],
    ['Buscar na lista', 'Search the list', 'Buscar en la lista'], ['Buscar item', 'Search item', 'Buscar producto'], ['Na sua lista', 'On your list', 'En tu lista'], ['Você costuma comprar', 'You usually buy', 'Sueles comprar'],
    ['Sua lista está vazia. Digite o que procura para adicionar.', 'Your list is empty. Type what you need to add it.', 'Tu lista está vacía. Escribe lo que buscas para agregarlo.'],
    ['O que importa mais na sua escolha?', 'What matters most in your choice?', '¿Qué es lo más importante para ti?'],
    ['O Tomatinho ajusta os destaques da comparação conforme sua prioridade.', 'Tomatinho adjusts the comparison to your priority.', 'Tomatinho ajusta la comparación según tu prioridad.'],
    ['Melhor equilíbrio', 'Best balance', 'Mejor equilibrio'], ['Preço, nutrição e ingredientes juntos', 'Price, nutrition and ingredients together', 'Precio, nutrición e ingredientes juntos'],
    ['Economizar', 'Save money', 'Ahorrar'], ['Menor preço por grama ou litro', 'Lowest price per gram or liter', 'Menor precio por gramo o litro'],
    ['Melhor perfil nutricional', 'Best nutrition', 'Mejor perfil nutricional'], ['Menos açúcar por 100 g', 'Less sugar per 100 g', 'Menos azúcar por 100 g'],
    ['Ingredientes', 'Ingredients', 'Ingredientes'], ['Lista mais curta e sem aditivos', 'Shorter list, no additives', 'Lista más corta y sin aditivos'],
    ['Vamos considerar todos os critérios para encontrar uma opção equilibrada!', "Let's weigh everything to find a balanced pick!", '¡Vamos a considerar todo para encontrar una opción equilibrada!'],
    ['Vou caçar o menor preço por grama pra você!', "I'll hunt the lowest price per gram for you!", '¡Busco el menor precio por gramo para ti!'],
    ['Vou olhar o açúcar com lupa!', "I'll check the sugar with a magnifier!", '¡Miro el azúcar con lupa!'],
    ['Quanto menos ingredientes, melhor. Deixa comigo!', 'Fewer ingredients, better. Leave it to me!', 'Menos ingredientes, mejor. ¡Déjamelo!'],
    ['Escaneie os produtos', 'Scan the products', 'Escanea los productos'],
    ['Aponte a câmera para o código de barras. Eu busco nutrição e ingredientes; você só coloca o preço.', 'Point the camera at the barcode. I look up nutrition and ingredients; you just add the price.', 'Apunta la cámara al código de barras. Busco nutrición e ingredientes; tú solo pones el precio.'],
    ['Escanear código de barras', 'Scan barcode', 'Escanear código de barras'], ['ou digitar os dados', 'or type the details', 'o escribir los datos'], ['+ Mais um produto', '+ One more product', '+ Un producto más'],
    ['Aponte para o código de barras', 'Point at the barcode', 'Apunta al código de barras'], ['ou digite o número do código', 'or type the barcode number', 'o escribe el número del código'],
    ['Preço na prateleira (R$)', 'Shelf price (R$)', 'Precio en góndola (R$)'], ['Nome e marca', 'Name and brand', 'Nombre y marca'], ['Preço R$', 'Price R$', 'Precio R$'],
    ['Tamanho g/ml', 'Size g/ml', 'Tamaño g/ml'], ['Açúcar g/100g', 'Sugar g/100g', 'Azúcar g/100g'], ['Nº ingredientes', 'No. of ingredients', 'Nº ingredientes'],
    ['Remover produto', 'Remove product', 'Quitar producto'], ['Trocar produto', 'Change product', 'Cambiar producto'],
    ['Escaneie 2 produtos e coloque o preço de cada um.', 'Scan 2 products and add the price of each.', 'Escanea 2 productos y pon el precio de cada uno.'],
    ['Sem acesso à câmera. Libere a câmera para este site ou digite o código.', 'No camera access. Allow the camera for this site or type the code.', 'Sin acceso a la cámara. Permite la cámara para este sitio o escribe el código.'],
    ['Não consegui abrir a câmera. Digite o número do código.', "Couldn't open the camera. Type the barcode number.", 'No pude abrir la cámara. Escribe el número del código.'],
    ['Qual leva?', 'Which one?', '¿Cuál llevas?'], ['Levar este', 'Take this one', 'Llevar este'], ['Mudar prioridade', 'Change priority', 'Cambiar prioridad'], ['★ MELHOR', '★ BEST', '★ MEJOR'],
    ['Hmm… deixa eu pensar…', 'Hmm… let me think…', 'Mmm… déjame pensar…'], ['Sem açúcar', 'No sugar', 'Sin azúcar'], ['Sem aditivos', 'No additives', 'Sin aditivos'],
    ['Melhor no critério que você escolheu', 'Best on the criterion you chose', 'Mejor en el criterio elegido'],
    ['Gastos dos últimos meses', 'Spending in recent months', 'Gastos de los últimos meses'], ['Feche sua primeira compra para ver o histórico aqui.', 'Finish your first shopping to see the history here.', 'Cierra tu primera compra para ver el historial aquí.'],
    ['Seu nome (para os lembretes)', 'Your name (for reminders)', 'Tu nombre (para los recordatorios)'], ['Aparência', 'Appearance', 'Apariencia'], ['Auto', 'Auto', 'Auto'], ['Claro', 'Light', 'Claro'], ['Escuro', 'Dark', 'Oscuro'],
    ['Modo daltônico', 'Color-blind mode', 'Modo daltónico'], ['Ligado', 'On', 'Activado'], ['Desligado', 'Off', 'Desactivado'], ['Ligados', 'On', 'Activados'], ['Desligados', 'Off', 'Desactivados'], ['Ligada', 'On', 'Activada'], ['Desligada', 'Off', 'Desactivada'],
    ['Idioma', 'Language', 'Idioma'], ['Sons', 'Sounds', 'Sonidos'], ['Vibração', 'Vibration', 'Vibración'], ['Ver a apresentação', 'See the intro', 'Ver la presentación'],
    ['Salvar backup (arquivo)', 'Save backup (file)', 'Guardar copia (archivo)'], ['Restaurar backup', 'Restore backup', 'Restaurar copia'],
    ['Seus dados ficam só neste aparelho. Use o backup para passar para outro celular.', 'Your data stays on this device. Use the backup to move to another phone.', 'Tus datos quedan solo en este dispositivo. Usa la copia para pasarlos a otro celular.'],
    ['Backup salvo nos seus downloads.', 'Backup saved to your downloads.', 'Copia guardada en tus descargas.'], ['Backup restaurado!', 'Backup restored!', '¡Copia restaurada!'],
    ['Esse arquivo não é um backup do Tomatinho.', "That file isn't a Tomatinho backup.", 'Ese archivo no es una copia de Tomatinho.'],
    ['Restaurar este backup? Ele substitui os dados deste aparelho.', "Restore this backup? It replaces this device's data.", '¿Restaurar esta copia? Reemplaza los datos de este dispositivo.'],
    ['Lista compartilhada', 'Shared list', 'Lista compartida'], ['Entrar para compartilhar', 'Sign in to share', 'Entrar para compartir'],
    ['Parar de compartilhar neste aparelho', 'Stop sharing on this device', 'Dejar de compartir en este dispositivo'], ['Entre com seu e-mail. Eu mando um link e um código, sem senha.', "Sign in with your email. I'll send a link and a code, no password.", 'Entra con tu e-mail. Te envío un enlace y un código, sin contraseña.'],
    ['Seu e-mail', 'Your email', 'Tu e-mail'], ['Enviar link', 'Send link', 'Enviar enlace'], ['Olhe seu e-mail', 'Check your email', 'Revisa tu e-mail'], ['Código', 'Code', 'Código'],
    ['Trocar e-mail', 'Change email', 'Cambiar e-mail'], ['Código inválido ou vencido.', 'Invalid or expired code.', 'Código inválido o vencido.'], ['Pronto, você entrou!', "You're in!", '¡Listo, entraste!'],
    ['Convidar para a lista', 'Invite to the list', 'Invitar a la lista'], ['Quem abrir o link e entrar com o e-mail edita a lista com você, em tempo real.', 'Whoever opens the link and signs in edits the list with you, in real time.', 'Quien abra el enlace y entre con su e-mail edita la lista contigo, en tiempo real.'],
    ['Enviar convite', 'Send invite', 'Enviar invitación'], ['Link copiado!', 'Link copied!', '¡Enlace copiado!'], ['Entrar na lista compartilhada', 'Join the shared list', 'Entrar a la lista compartida'],
    ['Esse convite não funciona mais.', 'This invite no longer works.', 'Esta invitación ya no funciona.'], ['Não consegui abrir a lista compartilhada.', "Couldn't open the shared list.", 'No pude abrir la lista compartida.'],
    ['Você saiu da conta. A lista continua neste aparelho.', 'You signed out. The list stays on this device.', 'Cerraste sesión. La lista sigue en este dispositivo.'],
    ['A lista compartilhada não está ligada neste app.', 'Shared lists are not on in this app.', 'La lista compartida no está activada en esta app.'],
    ['Conectando… tente de novo em alguns segundos.', 'Connecting… try again in a few seconds.', 'Conectando… intenta de nuevo en unos segundos.'],
    ['Sem internet agora. Tente de novo pelo menu ☰.', 'No internet now. Try again from the ☰ menu.', 'Sin internet ahora. Intenta de nuevo desde el menú ☰.'],
    ['Não consegui salvar neste aparelho.', "Couldn't save on this device.", 'No pude guardar en este dispositivo.'], ['Ativa', 'Active', 'Activa'], ['Alguém', 'Someone', 'Alguien'],
    ['Tudo bem! Lembro de novo no mês que vem.', "Okay! I'll remind you again next month.", '¡Está bien! Te recuerdo el mes que viene.'],
    ['Voltar', 'Back', 'Volver'], ['Menu', 'Menu', 'Menú'], ['Trocar de lista', 'Switch list', 'Cambiar de lista'], ['Ligar ou desligar som', 'Sound on or off', 'Activar o desactivar sonido'],
    ['Hortifrúti', 'Produce', 'Frutas y verduras'], ['Padaria', 'Bakery', 'Panadería'], ['Laticínios', 'Dairy', 'Lácteos'], ['Carnes', 'Meat', 'Carnes'], ['Mercearia', 'Pantry', 'Almacén'],
    ['Congelados', 'Frozen', 'Congelados'], ['Bebidas', 'Drinks', 'Bebidas'], ['Limpeza', 'Cleaning', 'Limpieza'], ['Higiene', 'Personal care', 'Higiene'], ['Outros', 'Other', 'Otros'],

    ['Início', 'Home', 'Inicio'], ['Listas', 'Lists', 'Listas'], ['Membros', 'Members', 'Miembros'], ['Insights', 'Insights', 'Resumen'],
    ['Oi!', 'Hi!', '¡Hola!'], ['Bom dia', 'Good morning', 'Buen día'], ['Boa tarde', 'Good afternoon', 'Buenas tardes'], ['Boa noite', 'Good evening', 'Buenas noches'],
    ['Sua lista está vazia. O que vamos comprar?', "Your list is empty. What are we buying?", 'Tu lista está vacía. ¿Qué compramos?'],
    ['Tudo no carrinho. É só fechar a compra.', "Everything's in the cart. Just finish shopping.", 'Todo en el carrito. Solo cierra la compra.'],
    ['Sua lista está pronta para o mercado.', 'Your list is ready for the store.', 'Tu lista está lista para el súper.'],
    ['Próxima compra', 'Next shop', 'Próxima compra'], ['Comece pelo que está faltando', "Start with what's missing", 'Empieza por lo que falta'],
    ['Ir às compras', 'Go shopping', 'Ir de compras'], ['Adicionar itens', 'Add items', 'Agregar productos'],
    ['Defina uma meta', 'Set a budget', 'Define un presupuesto'], ['Eu aviso quando chegar a 80% do valor.', "I'll warn you at 80%.", 'Aviso al llegar al 80%.'],
    ['Missões do mês', "This month's missions", 'Misiones del mes'], ['Anote 5 preços', 'Note 5 prices', 'Anota 5 precios'], ['Compare 1 produto', 'Compare 1 product', 'Compara 1 producto'], ['Feche dentro da meta', 'Finish on budget', 'Cierra dentro del presupuesto'], ['termina hoje', 'ends today', 'termina hoy'],
    ['No carrinho', 'In the cart', 'En el carrito'], ['Definir meta', 'Set budget', 'Definir presupuesto'], ['Tudo no carrinho', 'All in the cart', 'Todo en el carrito'],
    ['Sua lista está vazia', 'Your list is empty', 'Tu lista está vacía'], ['Adicionar item, ex.: 2 leite', 'Add item, e.g. 2 milk', 'Agregar, ej.: 2 leche'],
    ['Tudo no carrinho! Hora de fechar a compra.', 'All in the cart! Time to finish shopping.', '¡Todo en el carrito! Hora de cerrar la compra.'],
    ['Em uso', 'In use', 'En uso'], ['+ Criar lista', '+ Create list', '+ Crear lista'], ['Criar lista', 'Create list', 'Crear lista'], ['Nova lista', 'New list', 'Nueva lista'], ['Nome da lista', 'List name', 'Nombre de la lista'],
    ['Toque numa lista para abrir. Segure para ver mais opções.', 'Tap a list to open it. Hold for more options.', 'Toca una lista para abrirla. Mantén para más opciones.'],
    ['Ex.: Churrasco de sábado', 'E.g. Saturday barbecue', 'Ej.: Asado del sábado'], ['Como você quer começar?', 'How do you want to start?', '¿Cómo quieres empezar?'],
    ['Colar uma lista', 'Paste a list', 'Pegar una lista'], ['Do WhatsApp, das notas ou de onde for', 'From WhatsApp, notes or anywhere', 'De WhatsApp, notas o donde sea'],
    ['Fotografar a lista', 'Photograph the list', 'Fotografiar la lista'], ['Eu leio o caderno ou o papel para você', 'I read the notebook or paper for you', 'Leo el cuaderno o el papel por ti'], ['Em breve', 'Soon', 'Pronto'],
    ['Começar do zero', 'Start from scratch', 'Empezar de cero'], ['Adicione item por item', 'Add item by item', 'Agrega uno por uno'],
    ['Um item por linha ou separado por vírgula. Eu separo por corredor.', "One item per line or comma-separated. I'll sort by aisle.", 'Un producto por línea o separado por comas. Separo por pasillo.'],
    ['Colar do que copiei', 'Paste what I copied', 'Pegar lo que copié'], ['Ler foto da lista chega em breve. Por enquanto, cole ou digite.', 'Reading a photo of your list is coming soon. For now, paste or type.', 'Leer una foto de la lista llega pronto. Por ahora, pega o escribe.'],
    ['Não consegui ler o que você copiou. Cole no campo acima.', "Couldn't read what you copied. Paste it in the field above.", 'No pude leer lo que copiaste. Pégalo arriba.'],
    ['Compre junto, em tempo real', 'Shop together, in real time', 'Compren juntos, en tiempo real'], ['Quem está na lista vê na hora o que você marcou.', 'Everyone on the list sees right away what you checked.', 'Quien está en la lista ve al instante lo que marcaste.'],
    ['Só você por enquanto', 'Just you for now', 'Solo tú por ahora'], ['Convidar pessoa', 'Invite someone', 'Invitar a alguien'], ['Agora há pouco', 'Just now', 'Hace un momento'], ['Você', 'You', 'Tú'],
    ['Quando alguém marcar um item, aparece aqui.', 'When someone checks an item, it shows up here.', 'Cuando alguien marque un producto, aparece aquí.'],
    ['Seus números aparecem aqui', 'Your numbers show up here', 'Tus números aparecen aquí'], ['Feche sua primeira compra e eu mostro quanto você gastou, mês a mês, e o que mais compra.', "Finish your first shop and I'll show what you spent each month and what you buy most.", 'Cierra tu primera compra y te muestro cuánto gastaste cada mes y qué compras más.'],
    ['Últimos 6 meses', 'Last 6 months', 'Últimos 6 meses'], ['O que você mais compra', 'What you buy most', 'Lo que más compras'], ['Sempre', 'Always', 'Siempre'],
    ['Perfil e ajustes', 'Profile & settings', 'Perfil y ajustes'], ['Tomatinho Premium', 'Tomatinho Premium', 'Tomatinho Premium'], ['Listas ilimitadas, lista compartilhada, comparador sem limite e insights completos.', 'Unlimited lists, shared lists, unlimited comparisons and full insights.', 'Listas ilimitadas, lista compartida, comparador sin límite y resumen completo.'],
    ['Preferências', 'Preferences', 'Preferencias'], ['Sons', 'Sounds', 'Sonidos'], ['Vibração', 'Vibration', 'Vibración'], ['Modo daltônico', 'Color-blind mode', 'Modo daltónico'], ['Idioma', 'Language', 'Idioma'], ['Aparência', 'Appearance', 'Apariencia'],
    ['Auto', 'Auto', 'Auto'], ['Claro', 'Light', 'Claro'], ['Escuro', 'Dark', 'Oscuro'], ['Conta e dados', 'Account & data', 'Cuenta y datos'], ['Ver a apresentação', 'See the intro', 'Ver la presentación'],
    ['Salvar backup', 'Save backup', 'Guardar copia'], ['Baixa um arquivo com suas listas', 'Downloads a file with your lists', 'Descarga un archivo con tus listas'], ['Restaurar backup', 'Restore backup', 'Restaurar copia'],
    ['Suas listas ficam neste aparelho. Use o backup para passar para outro celular.', 'Your lists stay on this device. Use the backup to move to another phone.', 'Tus listas quedan en este aparato. Usa la copia para pasar a otro celular.'],
    ['Como você costuma fazer sua lista?', 'How do you usually make your list?', '¿Cómo sueles hacer tu lista?'], ['Assim eu adapto as dicas ao seu jeito. Dá para mudar depois.', "So I can adapt tips to your style. You can change it later.", 'Así adapto los consejos a tu manera. Puedes cambiarlo después.'],
    ['Anoto no caderno', 'I write it in a notebook', 'La anoto en un cuaderno'], ['Papel e caneta, do jeito clássico', 'Pen and paper, the classic way', 'Papel y lápiz, a lo clásico'], ['Uso as notas do celular', 'I use phone notes', 'Uso las notas del celular'], ['WhatsApp, Notas ou outro app', 'WhatsApp, Notes or another app', 'WhatsApp, Notas u otra app'],
    ['Faço de cabeça', 'I keep it in my head', 'La hago de memoria'], ['Lembro na hora, no mercado', 'I remember at the store', 'Me acuerdo en el súper'], ['Ainda não faço lista', "I don't make lists yet", 'Todavía no hago lista'], ['Quero começar agora', 'I want to start now', 'Quiero empezar ahora'],
    ['Comparar', 'Compare', 'Comparar'], ['Qual vale mais a pena?', "Which one's worth it?", '¿Cuál conviene más?'], ['Escaneie dois produtos e eu mostro o melhor custo-benefício.', "Scan two products and I'll show the best value.", 'Escanea dos productos y te muestro el que más conviene.'],
    ['O que importa mais para você?', 'What matters most to you?', '¿Qué te importa más?'], ['Escanear produtos', 'Scan products', 'Escanear productos'], ['Qual levar?', 'Which to take?', '¿Cuál llevar?'], ['★ Melhor', '★ Best', '★ Mejor'],
    ['Aponte a câmera para o código de barras. Eu busco nutrição e ingredientes. Você só coloca o preço.', 'Point the camera at the barcode. I look up nutrition and ingredients. You just add the price.', 'Apunta la cámara al código de barras. Busco nutrición e ingredientes. Tú solo pones el precio.'],
    ['Voltar para o início', 'Back to home', 'Volver al inicio'], ['Tomatinhos', 'Tomatoes', 'Tomatitos'], ['Economia', 'Saved', 'Ahorro'], ['Acima', 'Over', 'Exceso'], ['Gasto', 'Spent', 'Gasto'], ['Itens', 'Items', 'Productos'],
    ['Sua lista, por corredor', 'Your list, by aisle', 'Tu lista, por pasillo'], ['Escreva do seu jeito. Eu separo cada item pelo corredor do mercado.', 'Write it your way. I sort each item by store aisle.', 'Escribe a tu manera. Separo cada producto por pasillo.'],
    ['Minhas listas', 'My lists', 'Mis listas'], ['Trocar de lista', 'Switch list', 'Cambiar de lista'], ['Tomatinho dando tchau', 'Tomatinho waving', 'Tomatinho saludando'],
    ['Dica: em Listas › Criar lista, você pode colar ou digitar tudo de uma vez.', 'Tip: in Lists › Create list, you can paste or type everything at once.', 'Consejo: en Listas › Crear lista, puedes pegar o escribir todo de una vez.'],
    ['Dica: cole sua lista inteira em Listas › Criar lista. Eu separo por corredor.', "Tip: paste your whole list in Lists › Create list. I'll sort it by aisle.", 'Consejo: pega tu lista entera en Listas › Crear lista. La separo por pasillo.'],
    ['Dica: eu lembro do que você costuma comprar e aviso quando faltar.', "Tip: I remember what you usually buy and remind you when it's missing.", 'Consejo: recuerdo lo que sueles comprar y te aviso cuando falte.'],
    ['Vamos começar? Toque em Adicionar itens.', "Let's start? Tap Add items.", '¿Empezamos? Toca Agregar productos.'],
    ['Sem internet agora. Tente de novo em Perfil e ajustes.', 'No internet right now. Try again in Profile & settings.', 'Sin internet ahora. Intenta de nuevo en Perfil y ajustes.'],

    ['Nova lista', 'New list', 'Nueva lista'], ['Tudo pronto! Toque em Adicionar itens para começar.', 'All set! Tap Add items to start.', '¡Listo! Toca Agregar productos para empezar.'],
    ['Copio de outro lugar', 'I copy it from somewhere', 'La copio de otro lado'], ['Cole do WhatsApp, das notas ou de onde for', 'Paste from WhatsApp, notes or anywhere', 'Pega de WhatsApp, notas o donde sea'],
    ['Anoto no papel', 'I write it on paper', 'La anoto en papel'], ['Tire uma foto e eu leio para você', "Take a photo and I'll read it for you", 'Toma una foto y la leo por ti'],
    ['Escrevo aqui mesmo', 'I write it right here', 'La escribo aquí'],
    ['Recomeçar do zero', 'Start over', 'Empezar de cero'], ['Apaga as listas deste aparelho e mostra as boas-vindas', 'Deletes the lists on this device and shows the welcome', 'Borra las listas de este aparato y muestra la bienvenida'],
    ['Apagar todas as listas deste aparelho e começar de novo? Não dá para desfazer.', "Delete all lists on this device and start over? This can't be undone.", '¿Borrar todas las listas de este aparato y empezar de nuevo? No se puede deshacer.'],
    ['Compare antes de levar', 'Compare before you buy', 'Compara antes de llevar'], ['Escaneie o código de barras de dois produtos e eu mostro qual vale mais a pena: preço, açúcar e ingredientes.', "Scan the barcodes of two products and I'll show which is worth it: price, sugar and ingredients.", 'Escanea el código de barras de dos productos y te muestro cuál conviene: precio, azúcar e ingredientes.'],
    ['★ Melhor custo-benefício', '★ Best value', '★ Mejor relación precio-calidad'], ['3× menos açúcar', '3× less sugar', '3× menos azúcar'],
    ['Veja para onde vai seu dinheiro', 'See where your money goes', 'Mira a dónde va tu dinero'], ['Acompanhe quanto você gasta por mês e o que mais compra.', 'Track how much you spend each month and what you buy most.', 'Sigue cuánto gastas por mes y qué compras más.'],
    ['Dezembro: R$ 386', 'December: R$ 386', 'Diciembre: R$ 386'], ['Leite · 5 vezes', 'Milk · 5 times', 'Leche · 5 veces'],
    ['Seu e-mail', 'Your email', 'Tu correo'], ['Seu e-mail fica salvo para você entrar e compartilhar listas depois.', 'Your email is saved so you can sign in and share lists later.', 'Tu correo queda guardado para entrar y compartir listas después.'], ['Confira o e-mail.', 'Check the email.', 'Revisa el correo.'], ['E-mail salvo.', 'Email saved.', 'Correo guardado.'],
    ['Tudo pronto! Toque em Criar lista para começar.', 'All set! Tap Create list to start.', '¡Listo! Toca Crear lista para empezar.'], ['Vamos começar pela sua primeira lista?', "Shall we start with your first list?", '¿Empezamos con tu primera lista?'], ['Sua primeira lista', 'Your first list', 'Tu primera lista'], ['Do jeito que você já faz: copiando, fotografando ou escrevendo.', 'The way you already do it: copying, photographing or writing.', 'Como ya lo haces: copiando, fotografiando o escribiendo.'], ['Nenhuma lista ainda', 'No lists yet', 'Ninguna lista aún'], ['Crie a primeira do jeito que você já faz.', 'Create the first one the way you already do.', 'Crea la primera como ya lo haces.'], ['Crie uma lista para convidar alguém.', 'Create a list to invite someone.', 'Crea una lista para invitar a alguien.'],
    ['Apagar conta', 'Delete account', 'Borrar cuenta'], ['Apaga seus dados e você começa do zero', 'Deletes your data and you start from scratch', 'Borra tus datos y empiezas de cero'], ['Apagar sua conta?', 'Delete your account?', '¿Borrar tu cuenta?'], ['Apagar tudo', 'Delete everything', 'Borrar todo'], ['Apagando…', 'Deleting…', 'Borrando…'],
    ['Já tenho conta · Entrar com e-mail', 'I have an account · Sign in with email', 'Ya tengo cuenta · Entrar con correo'], ['Sem internet agora. Conecte-se e tente de novo.', 'No internet right now. Connect and try again.', 'Sin internet ahora. Conéctate e intenta de nuevo.'],
    ['★ Premium', '★ Premium', '★ Premium'], ['Tire uma foto da sua lista', 'Take a photo of your list', 'Toma una foto de tu lista'], ['Eu leio o papel ou o caderno e monto a lista por corredor para você.', "I read the paper or notebook and build the list by aisle for you.", 'Leo el papel o cuaderno y armo la lista por pasillo.'],
    ['Escaneie dois produtos e eu mostro qual vale mais a pena.', "Scan two products and I'll show which is worth it.", 'Escanea dos productos y te muestro cuál conviene.'], ['Tudo o que o Tomatinho faz, sem limites.', 'Everything Tomatinho does, without limits.', 'Todo lo que hace Tomatinho, sin límites.'],
    ['Foto da lista vira lista', 'Photo of your list becomes a list', 'La foto se vuelve lista'], ['Comparador de produtos', 'Product comparison', 'Comparador de productos'], ['Listas ilimitadas e compartilhadas', 'Unlimited, shared lists', 'Listas ilimitadas y compartidas'], ['Insights completos dos seus gastos', 'Full spending insights', 'Resumen completo de tus gastos'],
    ['Economize 50%', 'Save 50%', 'Ahorra 50%'], ['Anual', 'Yearly', 'Anual'], ['Mensal', 'Monthly', 'Mensual'], ['R$ 4,99 por mês', 'R$ 4.99 per month', 'R$ 4,99 por mes'], ['por mês', 'per month', 'por mes'], ['Assinar o Premium', 'Get Premium', 'Suscribirse a Premium'],
    ['Cancele quando quiser pela Play Store.', 'Cancel anytime on the Play Store.', 'Cancela cuando quieras en Play Store.'], ['Agora não', 'Not now', 'Ahora no'], ['A assinatura fica disponível quando o app chegar à Play Store.', 'Subscriptions will be available when the app reaches the Play Store.', 'La suscripción estará disponible cuando la app llegue a Play Store.'],
    ['Desbloquear com Premium', 'Unlock with Premium', 'Desbloquear con Premium'], ['Conhecer o Premium', 'See Premium', 'Conocer Premium'], ['✓ Você é Premium', "✓ You're Premium", '✓ Eres Premium'], ['Modo teste: Premium ligado.', 'Test mode: Premium on.', 'Modo prueba: Premium activado.'], ['Modo teste: Premium desligado.', 'Test mode: Premium off.', 'Modo prueba: Premium desactivado.'],
    ['🥬 Hortifrúti', '🥬 Produce', '🥬 Verduras'], ['🧀 Laticínios', '🧀 Dairy', '🧀 Lácteos'], ['✓ Marco marcou arroz', '✓ Marco checked rice', '✓ Marco marcó arroz'], ['R$ 812 de R$ 1.000', 'R$ 812 of R$ 1,000', 'R$ 812 de R$ 1.000'], ['Faz 2 meses: leite?', '2 months: milk?', 'Hace 2 meses: ¿leche?'],
  ];
  const MON = { pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'] };
  const MONL = { pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] };
  const tr = (s, lang) => { const r = MAP[lang] && MAP[lang][s]; return r === undefined ? null : r };
  const MAP = { en: {}, es: {} }; W.forEach(([p, e, s]) => { MAP.en[p] = e; MAP.es[p] = s });
  const A = (s, lang) => tr(s, lang) || s; // corredor/palavra solta
  const monS = (m, lang) => { const i = MON.pt.indexOf(m); return i < 0 ? m : MON[lang][i] };
  const monL = (m, lang) => { const i = MONL.pt.indexOf(m); return i < 0 ? m : MONL[lang][i] };
  const pl = (n, one, many) => (+n === 1 ? one : many);
  // padrões com partes que mudam: [regex, en(m), es(m)]
  const P = [
    [/^(Bom dia|Boa tarde|Boa noite), (.+)$/, m => `${{'Bom dia':'Good morning','Boa tarde':'Good afternoon','Boa noite':'Good evening'}[m[1]]}, ${m[2]}`, m => `${{'Bom dia':'Buen día','Boa tarde':'Buenas tardes','Boa noite':'Buenas noches'}[m[1]]}, ${m[2]}`],
    [/^Oi, (.+)!$/, m => `Hi, ${m[1]}!`, m => `¡Hola, ${m[1]}!`],
    [/^Você já pegou (\d+) de (\d+) itens\.$/, m => `You've got ${m[1]} of ${m[2]} items.`, m => `Ya tienes ${m[1]} de ${m[2]} productos.`],
    [/^(\d+) (item|itens)$/, m => `${m[1]} ${pl(m[1], 'item', 'items')}`, m => `${m[1]} ${pl(m[1], 'producto', 'productos')}`],
    [/^(\d+) já (está|estão) no carrinho$/, m => `${m[1]} already in the cart`, m => `${m[1]} ya en el carrito`],
    [/^termina em (\d+) (dia|dias)$/, m => `ends in ${m[1]} ${pl(m[1], 'day', 'days')}`, m => `termina en ${m[1]} ${pl(m[1], 'día', 'días')}`],
    [/^(Faltam|Passou) (R\$ [\d.,]+) · (R\$ [\d.,]+) no carrinho$/, m => `${m[2]} ${m[1] === 'Faltam' ? 'left' : 'over'} · ${m[3]} in cart`, m => `${m[1] === 'Faltam' ? 'Faltan' : 'Te pasaste'} ${m[2]} · ${m[3]} en el carrito`],
    [/^Meta (R\$ [\d.,]+)$/, m => `Budget ${m[1]}`, m => `Presupuesto ${m[1]}`],
    [/^(R\$ [\d.,]+) de (R\$ [\d.,]+) · (faltam|passou) (R\$ [\d.,]+)$/, m => `${m[1]} of ${m[2]} · ${m[4]} ${m[3] === 'faltam' ? 'left' : 'over'}`, m => `${m[1]} de ${m[2]} · ${m[3] === 'faltam' ? 'faltan' : 'te pasaste'} ${m[4]}`],
    [/^(\d+) de (\d+) no carrinho$/, m => `${m[1]} of ${m[2]} in the cart`, m => `${m[1]} de ${m[2]} en el carrito`],
    [/^Adicionar em (.+)$/, (m, l) => `Add to ${A(m[1], l)}`, (m, l) => `Agregar en ${A(m[1], l)}`],
    [/^(.+) completo · \+10 tomatinhos$/, (m, l) => `${A(m[1], l)} done · +10 tomatoes`, (m, l) => `${A(m[1], l)} completo · +10 tomatitos`],
    [/^Em (\S+) você gastou (R\$ [\d.,]+) em (\d+) (compra|compras)\.$/, (m, l) => `In ${monL(m[1], l)} you spent ${m[2]} in ${m[3]} ${pl(m[3], 'shop', 'shops')}.`, (m, l) => `En ${monL(m[1], l)} gastaste ${m[2]} en ${m[3]} ${pl(m[3], 'compra', 'compras')}.`],
    [/^(\d+) (item|itens) · (\d+) no carrinho( · compartilhada)?$/, m => `${m[1]} ${pl(m[1], 'item', 'items')} · ${m[3]} in cart${m[4] ? ' · shared' : ''}`, m => `${m[1]} ${pl(m[1], 'producto', 'productos')} · ${m[3]} en el carrito${m[4] ? ' · compartida' : ''}`],
    [/^Criar lista com (\d+) (item|itens)$/, m => `Create list with ${m[1]} ${pl(m[1], 'item', 'items')}`, m => `Crear lista con ${m[1]} ${pl(m[1], 'producto', 'productos')}`],
    [/^(\d+) (item organizado|itens organizados) por corredor\.$/, m => `${m[1]} ${pl(m[1], 'item', 'items')} sorted by aisle.`, m => `${m[1]} ${pl(m[1], 'producto ordenado', 'productos ordenados')} por pasillo.`],
    [/^Na lista “(.+)”$/, m => `On “${m[1]}”`, m => `En “${m[1]}”`],
    [/^(.+) pegou (.+)$/, m => `${m[1]} got ${m[2]}`, m => `${m[1]} tomó ${m[2]}`],
    [/^Você gastou (R\$ [\d.,]+)$/, m => `You spent ${m[1]}`, m => `Gastaste ${m[1]}`],
    [/^(\d+) (compra|compras)( · (R\$ [\d.,]+) (acima|abaixo) do mês passado)?$/, m => `${m[1]} ${pl(m[1], 'shop', 'shops')}${m[3] ? ` · ${m[4]} ${m[5] === 'acima' ? 'more' : 'less'} than last month` : ''}`, m => `${m[1]} ${pl(m[1], 'compra', 'compras')}${m[3] ? ` · ${m[4]} ${m[5] === 'acima' ? 'más' : 'menos'} que el mes pasado` : ''}`],
    [/^(\d+) (vez|vezes)( · último (R\$ [\d.,]+))?$/, m => `${m[1]} ${pl(m[1], 'time', 'times')}${m[3] ? ' · last ' + m[4] : ''}`, m => `${m[1]} ${pl(m[1], 'vez', 'veces')}${m[3] ? ' · último ' + m[4] : ''}`],
    [/^(Janeiro|Fevereiro|Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro)$/, (m, l) => { const x = monL(m[1].toLowerCase(), l); return x[0].toUpperCase() + x.slice(1) }, (m, l) => { const x = monL(m[1].toLowerCase(), l); return x[0].toUpperCase() + x.slice(1) }],
    [/^(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)$/, (m, l) => monS(m[1], l), (m, l) => monS(m[1], l)],
    [/^(\d+) de (\d+) corredores prontos$/, m => `${m[1]} of ${m[2]} aisles ready`, m => `${m[1]} de ${m[2]} pasillos listos`],
    [/^Meta: (.+)$/, m => `Budget: ${m[1]}`, m => `Presupuesto: ${m[1]}`],
    [/^(R\$ [\d.,]+) no carrinho · faltam (R\$ [\d.,]+)( · a lista toda passa da meta)?$/, m => `${m[1]} in cart · ${m[2]} left${m[3] ? ' · whole list goes over' : ''}`, m => `${m[1]} en el carrito · faltan ${m[2]}${m[3] ? ' · la lista entera se pasa' : ''}`],
    [/^(R\$ [\d.,]+) no carrinho · passou (R\$ [\d.,]+)$/, m => `${m[1]} in cart · ${m[2]} over`, m => `${m[1]} en el carrito · te pasaste ${m[2]}`],
    [/^(R\$ [\d.,]+) no carrinho( · lista toda (R\$ [\d.,]+))?$/, m => `${m[1]} in cart${m[2] ? ' · whole list ' + m[3] : ''}`, m => `${m[1]} en el carrito${m[2] ? ' · lista entera ' + m[3] : ''}`],
    [/^(R\$ [\d.,]+) de (R\$ [\d.,]+) da meta$/, m => `${m[1]} of ${m[2]} budget`, m => `${m[1]} de ${m[2]} del presupuesto`],
    [/^(R\$ [\d.,]+) de (R\$ [\d.,]+)$/, m => `${m[1]} of ${m[2]}`, m => `${m[1]} de ${m[2]}`],
    [/^Sacola: (\d+) de (\d+) (item|itens)$/, m => `Bag: ${m[1]} of ${m[2]} ${pl(m[2], 'item', 'items')}`, m => `Bolsa: ${m[1]} de ${m[2]}`],
    [/^(.+) maduro! \+10 tomatinhos$/, (m, l) => `${A(m[1], l)} ripe! +10 tomatoes`, (m, l) => `¡${A(m[1], l)} maduro! +10 tomatitos`],
    [/^(Próximo|Amadurecendo) · (\d+) de (\d+)$/, m => `${m[1] === 'Próximo' ? 'Next' : 'Ripening'} · ${m[2]} of ${m[3]}`, m => `${m[1] === 'Próximo' ? 'Siguiente' : 'Madurando'} · ${m[2]} de ${m[3]}`],
    [/^Verde · (\d+) (item|itens)$/, m => `Green · ${m[1]} ${pl(m[1], 'item', 'items')}`, m => `Verde · ${m[1]} ${pl(m[1], 'producto', 'productos')}`],
    [/^(\d+) de (\d+)$/, m => `${m[1]} of ${m[2]}`, m => `${m[1]} de ${m[2]}`],
    [/^\+ Adicionar item em (.+)$/, (m, l) => `+ Add item to ${A(m[1], l)}`, (m, l) => `+ Agregar en ${A(m[1], l)}`],
    [/^\+ Adicionar “(.+)” como novo item$/, m => `+ Add “${m[1]}” as a new item`, m => `+ Agregar “${m[1]}” como nuevo`],
    [/^\+1 na sacola( · combo x(\d+))?$/, m => `+1 in the bag${m[1] ? ' · combo x' + m[2] : ''}`, m => `+1 a la bolsa${m[1] ? ' · combo x' + m[2] : ''}`],
    [/^(.+) adicionado em (.+)\.$/, (m, l) => `${m[1]} added to ${A(m[2], l)}.`, (m, l) => `${m[1]} agregado en ${A(m[2], l)}.`],
    [/^Movido para (.+)\.$/, (m, l) => `Moved to ${A(m[1], l)}.`, (m, l) => `Movido a ${A(m[1], l)}.`],
    [/^(.+) apagado\.$/, m => `${m[1]} deleted.`, m => `${m[1]} borrado.`],
    [/^Apagar (.+)\?$/, m => `Delete ${m[1]}?`, m => `¿Borrar ${m[1]}?`],
    [/^Não tinha (.+)\?$/, m => `No ${m[1]}?`, m => `¿No había ${m[1]}?`],
    [/^Guardei (.+) para a próxima compra\.$/, m => `Saved ${m[1]} for next time.`, m => `Guardé ${m[1]} para la próxima compra.`],
    [/^Voltaram para a lista: (.+)\.$/, m => `Back on the list: ${m[1]}.`, m => `Volvieron a la lista: ${m[1]}.`],
    [/^Lista “(.+)” criada\.$/, m => `List “${m[1]}” created.`, m => `Lista “${m[1]}” creada.`],
    [/^Meta salva: (.+)\. Eu aviso em 80%\.$/, m => `Budget saved: ${m[1]}. I'll warn you at 80%.`, m => `Presupuesto guardado: ${m[1]}. Aviso al 80%.`],
    [/^Passou da meta em (.+)\. Quer rever algum item\?$/, m => `Over budget by ${m[1]}. Want to review an item?`, m => `Te pasaste por ${m[1]}. ¿Revisas algún producto?`],
    [/^(\d+) (item marcado|itens marcados)\. Os que faltaram continuam na lista\.$/, m => `${m[1]} ${pl(m[1], 'item', 'items')} checked. The rest stay on the list.`, m => `${m[1]} ${pl(m[1], 'marcado', 'marcados')}. Los que faltaron siguen en la lista.`],
    [/^Você gastou (.+) nesta compra\.$/, m => `You spent ${m[1]} on this shopping.`, m => `Gastaste ${m[1]} en esta compra.`],
    [/^Você ficou (.+) abaixo da meta\.$/, m => `You were ${m[1]} under budget.`, m => `Quedaste ${m[1]} por debajo del presupuesto.`],
    [/^Sequência: (\d+) (mês|meses) na meta\.$/, m => `Streak: ${m[1]} ${pl(m[1], 'month', 'months')} on budget.`, m => `Racha: ${m[1]} ${pl(m[1], 'mes', 'meses')} en presupuesto.`],
    [/^Passou (.+) da meta\.$/, m => `${m[1]} over budget.`, m => `Te pasaste ${m[1]}.`],
    [/^(\d+) de (\d+) marcados$/, m => `${m[1]} of ${m[2]} checked`, m => `${m[1]} de ${m[2]} marcados`],
    [/^ · (\d+) para depois$/, m => ` · ${m[1]} for later`, m => ` · ${m[1]} para después`],
    [/^Gasto em (\w+)$/, (m, l) => `Spent in ${monS(m[1], l)}`, (m, l) => `Gastado en ${monS(m[1], l)}`],
    [/^Última vez em (\S+)( · .+)?$/, (m, l) => `Last time in ${monL(m[1], l)}${m[2] || ''}`, (m, l) => `Última vez en ${monL(m[1], l)}${m[2] || ''}`],
    [/^Sua lista · (\d+) (item|itens)$/, m => `Your list · ${m[1]} ${pl(m[1], 'item', 'items')}`, m => `Tu lista · ${m[1]} ${pl(m[1], 'producto', 'productos')}`],
    [/^Produto (\d+)$/, m => `Product ${m[1]}`, m => `Producto ${m[1]}`],
    [/^Escanear (.+)$/, m => `Scan ${m[1]}`, m => `Escanear ${m[1]}`],
    [/^Procurando o código$/, () => 'Looking up code', () => 'Buscando el código'],
    [/^Não achei o código (.+)\. Preencha à mão:$/, m => `Couldn't find code ${m[1]}. Fill it in:`, m => `No encontré el código ${m[1]}. Complétalo a mano:`],
    [/^(.+) g açúcar\/100 ?g$/, m => `${m[1]} g sugar/100 g`, m => `${m[1]} g azúcar/100 g`],
    [/^(\d+) ingredientes$/, m => `${m[1]} ingredients`, m => `${m[1]} ingredientes`],
    [/^(\d+) aditivos$/, m => `${m[1]} additives`, m => `${m[1]} aditivos`],
    [/^(.+) mais barato a cada 100 g \((\d+)% a menos\)$/, m => `${m[1]} cheaper per 100 g (${m[2]}% less)`, m => `${m[1]} más barato cada 100 g (${m[2]}% menos)`],
    [/^(.+)× menos açúcar$/, m => `${m[1]}× less sugar`, m => `${m[1]}× menos azúcar`],
    [/^Menos açúcar: (.+) g contra (.+) g$/, m => `Less sugar: ${m[1]} g vs ${m[2]} g`, m => `Menos azúcar: ${m[1]} g contra ${m[2]} g`],
    [/^Nutri-Score (\w) contra (\w)$/, m => `Nutri-Score ${m[1]} vs ${m[2]}`, m => `Nutri-Score ${m[1]} contra ${m[2]}`],
    [/^(\d+) aditivos contra (\d+)$/, m => `${m[1]} additives vs ${m[2]}`, m => `${m[1]} aditivos contra ${m[2]}`],
    [/^(\d+) ingredientes contra (\d+)$/, m => `${m[1]} ingredients vs ${m[2]}`, m => `${m[1]} ingredientes contra ${m[2]}`],
    [/^(.+): (.+) é a melhor escolha\.( Levando este todo mês, você economiza uns (.+)\.)?$/, (m, l) => `${A(m[1], l)}: ${m[2]} is the best pick.${m[3] ? ` Buying it every month saves about ${m[4]}.` : ''}`, (m, l) => `${A(m[1], l)}: ${m[2]} es la mejor opción.${m[3] ? ` Llevándolo cada mes ahorras unos ${m[4]}.` : ''}`],
    [/^(.+) marcou (.+) · agora$/, m => `${m[1]} checked ${m[2]} · now`, m => `${m[1]} marcó ${m[2]} · ahora`],
    [/^(.+) adicionou (.+)$/, m => `${m[1]} added ${m[2]}`, m => `${m[1]} agregó ${m[2]}`],
    [/^Na lista: (.+)$/, m => `On the list: ${m[1]}`, m => `En la lista: ${m[1]}`],
    [/^Você entrou na lista “(.+)”!$/, m => `You joined “${m[1]}”!`, m => `¡Entraste a la lista “${m[1]}”!`],
    [/^Compartilhar “(.+)”$/, (m, l) => `Share “${A(m[1], l)}”`, (m, l) => `Compartir “${A(m[1], l)}”`],
    [/^Sair da conta$/, () => 'Sign out', () => 'Cerrar sesión'],
    [/^(.+) → (.+)$/, (m, l) => `${m[1]} → ${A(m[2], l)}`, (m, l) => `${m[1]} → ${A(m[2], l)}`],
    [/^Marcar (.+)$/, m => `Check ${m[1]}`, m => `Marcar ${m[1]}`],
    [/^Ações de (.+)$/, m => `Actions for ${m[1]}`, m => `Acciones de ${m[1]}`],
    [/^Opções de (.+)$/, m => `Options for ${m[1]}`, m => `Opciones de ${m[1]}`],
  ];
  // linha do item: "2 un. · R$ 4,50 · ✓ Marco" / "1 kg · sem preço"
  function itemLineTr(s, lang) {
    const m = s.match(/^(\d+) (un\.|[a-zA-Z]{1,6})( · (sem preço|R\$ [\d.,]+))?( · ✓ .+)?$/); if (!m) return null;
    const unit = m[2] === 'un.' ? (lang === 'en' ? 'pc.' : 'u.') : m[2];
    const price = m[4] === 'sem preço' ? (lang === 'en' ? 'no price' : 'sin precio') : m[4];
    return `${m[1]} ${unit}${m[3] ? ' · ' + price : ''}${m[5] || ''}`;
  }
  function translateText(s, lang) {
    if (lang === 'pt' || !s) return null;
    const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0], core = s.trim(); if (!core) return null;
    let r = tr(core, lang);
    if (r === null) for (const [re, en, es] of P) { const m = core.match(re); if (m) { r = (lang === 'en' ? en : es)(m, lang); break } }
    if (r === null) { const il = itemLineTr(core, lang); if (il) r = il }
    return r === null ? null : lead + r + tail;
  }
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  const ORIG = new WeakMap();
  function trNode(n, lang) {
    if (n.nodeType === 3) {
      if (n.parentElement && n.parentElement.closest('script,style,svg')) return;
      let o = ORIG.get(n); if (o === undefined || (n.data !== o.out)) { o = { src: n.data, out: null }; }
      const r = translateText(o.src, lang); const next = r === null ? o.src : r;
      o.out = next; ORIG.set(n, o); if (n.data !== next) n.data = next;
      return;
    }
    if (n.nodeType !== 1) return;
    for (const a of ATTRS) if (n.hasAttribute(a)) {
      const key = '__t_' + a; let src = n[key];
      if (src === undefined || n.getAttribute(a) !== n[key + 'o']) src = n.getAttribute(a);
      const r = translateText(src, lang); const next = r === null ? src : r;
      n[key] = src; n[key + 'o'] = next; if (n.getAttribute(a) !== next) n.setAttribute(a, next);
    }
    for (const c of n.childNodes) trNode(c, lang);
  }
  let busy = false;
  const I18N = window.I18N = {
    lang: 'pt',
    set(lang) { this.lang = ['pt', 'en', 'es'].includes(lang) ? lang : 'pt'; document.documentElement.lang = { pt: 'pt-BR', en: 'en', es: 'es' }[this.lang]; this.apply(document.body) },
    apply(root) { if (busy) return; busy = true; try { trNode(root, this.lang) } finally { busy = false } },
    t(pt) { if (this.lang === 'pt') return pt; return translateText(pt, this.lang) || pt },
    detect() { const n = (navigator.language || 'pt').slice(0, 2); return n === 'es' ? 'es' : n === 'en' ? 'en' : 'pt' }
  };
  new MutationObserver(ms => {
    if (busy || I18N.lang === 'pt') return;
    busy = true;
    try { for (const m of ms) { if (m.type === 'characterData') trNode(m.target, I18N.lang); else if (m.type === 'attributes') trNode(m.target, I18N.lang); else m.addedNodes.forEach(n => trNode(n, I18N.lang)) } }
    finally { busy = false }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
})();
