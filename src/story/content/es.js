/* Español. Un párrafo es un texto o { if: condición, t: 'texto' }.
   *cursiva*   [[clave|palabra]] – palabra explicada en terms   {band} – el nombre del grupo */
export default {
  chapters: {
    A1: { title: 'El Wick', when: 'Octubre de 1993' },
    B1: { title: 'Harina', when: 'Noviembre de 1993' },
    A2: { title: 'Trescientas copias', when: 'Febrero de 1994' },
    B2: { title: 'Cuatro', when: 'Primavera de 1994' },
    A3: { title: 'Toda la ciudad', when: 'Verano y otoño de 1994' },
    B3: { title: 'La letra pequeña', when: 'Noviembre y diciembre de 1994' },
    A4: { title: 'La noche antes', when: '27 de febrero de 1995' },
    B4: { title: 'Novena planta', when: '28 de febrero de 1995' },
  },

  terms: {
    dat: { name: 'DAT', text: 'Una cinta digital pequeña. En los noventa los DJ graban en ella sus sesiones y los estudios, las mezclas terminadas.' },
    whitelabel: { name: 'Etiqueta blanca', text: 'Un disco sin nada impreso. Se prensa una tirada corta y se reparte entre los DJ antes de que haya nombre, portada o contrato.' },
    dubplate: { name: 'Dubplate', text: 'Un acetato único, cortado para un solo DJ. Aguanta unas decenas de pases y luego se borra.' },
    pirate: { name: 'Radio pirata', text: 'Una emisora sin licencia, con la antena en la azotea de un bloque de pisos. Así llega el jungle a todo Londres.' },
    sampler: { name: 'Sampler', text: 'Una máquina que graba un trozo de sonido y lo toca en cualquier tono. Su memoria dura segundos, no minutos.' },
    ar: { name: 'A&R', text: 'Artists and repertoire: la persona del sello que encuentra músicos y decide a quién se le ofrece un contrato.' },
    publishing: { name: 'Derechos de autor', text: 'El dinero por escribir la canción, aparte del dinero por grabarla. Se firma por separado y conviene leerlo despacio.' },
    amen: { name: 'Break', text: 'Unos compases en los que la batería se queda sola. Troceados y acelerados, son la columna vertebral del jungle.' },
  },

  scenes: {
    wick: {
      title: 'Las cinco y doce',
      text: [
        'Una antigua fábrica de cerillas en Hackney Wick. Eres Danny Pell, tienes veintidós años y te han dado la hora que nadie quiere: de cuatro a seis, cuando la gente ya solo baila con los hombros.',
        'El vapor resbala por los ladrillos. La luz roja del [[dat|DAT]] está encendida y graba tu sesión. Pones un disco que te gusta en vez de un disco que funciona, y entonces lo oyes. En los auriculares, debajo del bajo, hay una voz.',
        'Alguien se ha dejado abierto el micro del MC. Junto a la torre de la izquierda hay una chica con un jersey de lana enorme y los ojos cerrados, cantando en el hueco entre dos acordes. No sabe que la oyes. No es inglés. Y es mejor que todo lo que llevas en la maleta.',
      ],
      choices: {
        stop: 'Esta vez, para primero la grabación. Después escucha',
        duck: 'Baja el disco casi del todo y deja que cante sola',
        mix: 'Mete un ritmo bajo su voz antes de que se calle',
      },
    },
    wick_open: {
      title: 'Sin batería',
      text: [
        'Bajas el fader milímetro a milímetro. Se va el bajo, luego los platos, hasta que en la nave solo quedan doscientas personas y una voz.',
        'Nadie grita. Un chaval con un silbato al cuello lo deja caer de la boca. La chica nota el silencio, abre los ojos y ve que todos se han vuelto hacia ella. En lugar de callarse mira a la cabina, a ti, y canta la frase hasta el final.',
        'Después se ríe tapándose la boca, y tú lanzas el siguiente disco con un segundo entero de retraso. Tu primer error de la noche. El único que vas a recordar.',
      ],
    },
    wick_mix: {
      title: 'Dos discos, una voz',
      text: [
        'Tienes ocho compases, quizá. Su voz flota sobre un disco que se acaba, y el siguiente ya gira bajo la aguja, un poco más rápido de lo que debería.',
        'Agarra el control de velocidad. Cuando los dos ritmos caigan uno encima del otro, lo notarás antes de oírlo.',
      ],
      win: 'El ritmo entra bajo su voz como un peldaño bajo un pie. La nave suelta el aire. La chica abre los ojos, te encuentra detrás de los platos y sigue cantando, ahora a propósito, ahora para ti.',
      lose: 'Los dos ritmos tropiezan y por un momento suena como si a alguien se le cayera un cajón de cubiertos. Ella abre los ojos, te encuentra detrás de los platos y se parte de risa. Luego te marca el compás con un dedo sobre el jersey hasta que lo arreglas.',
    },
    wick_out: {
      title: 'Té con demasiado azúcar',
      text: [
        'Fuera todo está gris y frío, y una mujer vende té desde el maletero de un coche. La chica del jersey va delante de ti en la cola.',
        '—Me has ralentizado la canción —dice—. Mi madre la cantaba más rápido, para que nos durmiéramos antes.',
        'Se llama Sunna. Es de Ísafjörður, un pueblo de los fiordos del oeste donde el sol no asoma por encima de la montaña desde finales de noviembre hasta finales de enero. Nació el día en que volvió. De ahí el nombre. Lleva seis semanas en Londres y friega bandejas en una panadería de Whitechapel.',
        { if: { notFlag: 'honest' }, t: 'En tu mochila la cinta se ha parado. Contiene cuarenta segundos de su voz, limpios, casi sin ruido. Ella no lo sabe.' },
        { if: { flag: 'no_tape' }, t: 'En la cinta no hay nada después de las cinco y doce. Lo que oíste solo lo habéis oído vosotros dos y doscientos desconocidos que a mediodía ya lo habrán olvidado.' },
      ],
      choices: {
        tell: '«Te he grabado. Sin querer. ¿Quieres oírlo?»',
        hide: 'No digas nada de la cinta. Todavía no',
        number: 'Dale una etiqueta de disco en blanco y un boli para que apunte su teléfono',
      },
    },

    bakery: {
      title: 'Las cuatro de la mañana, la radio',
      text: [
        'Eres Sunna y las manos te huelen a levadura hasta en sueños. El turno de noche va de diez a seis. Barras de pan, bagels para los taxistas, más barras.',
        'La radio que hay junto al horno se sujeta con alambre y pilla lo que quiere. Esta noche pilla una [[pirate|emisora pirata]]. El ritmo es rápido como lluvia sobre chapa, y entonces lo corta la voz del locutor.',
        '—La siguiente es para la chica con harina en las mangas —dice Danny Pell desde alguna azotea del este de Londres—. Es la planta dieciocho. El ascensor no funciona. La puerta está abierta.',
        'Tu compañera Rita no levanta la vista de la masa.',
        '—Si no vas tú —dice—, voy yo.',
      ],
      choices: {
        go: 'Quítate el delantal y vete hacia la torre',
        wait: 'Termina el turno. Quien quiera encontrarte sabe dónde estás',
      },
    },
    tower: {
      title: 'Dieciocho pisos',
      text: [
        'En el doce dejas de contar. En el dieciocho hay una habitación con colchones en las paredes, dos platos sobre una tabla de planchar y un cable que sale por la ventana y sube hasta la antena.',
        'Danny se levanta un lado de los auriculares y se le olvida ahí. No dice nada ingenioso. Dice:',
        '—También tienes harina en la frente.',
        'Luego te pasa el micro. Abajo la ciudad es naranja hasta el horizonte y en algún lugar de ella escuchan quizá tres mil personas, o quizá tres. Te toca cuatro notas en el teclado y espera.',
      ],
      win: 'Le devuelves la melodía, luego la saltas y sigues más allá. El teléfono de la emisora, que normalmente solo suena para pedir canciones, suena once veces en dos minutos. Todos preguntan lo mismo: ¿quién es ella?',
      lose: 'Una nota se te escapa y cae en algún sitio del barrio. Te ríes en antena, en islandés, y es esa risa la que se queda la gente. Suena el teléfono. «Volved a poner a la chica que se ríe.»',
    },
    bakery_dawn: {
      title: 'Dos tés y un canal',
      text: [
        'A las seis menos diez te espera en la acera de enfrente con un té en cada mano. Se nota que ha bajado corriendo dieciocho pisos. Se nota que no lo va a admitir.',
        'Camináis junto al canal, sin prisa. Él habla de discos como tu padre habla del tiempo: en serio y con esos detalles de los que dependen vidas. Tú le cuentas que en islandés hay una palabra para la luz que la nieve devuelve de noche.',
        '—¿Y para esa? —pregunta, y señala la farola, naranja en la niebla.',
        'No la hay. Decidís inventarla, pero al final del paseo a ninguno se le ha ocurrido nada mejor que el silencio.',
      ],
    },
    nightbus: {
      title: 'Piso de arriba, delante del todo',
      text: [
        'En Navidad ya tenéis un sitio favorito: el autobús nocturno, arriba, los dos asientos de delante, donde parece que conducís vosotros. Un auricular para cada uno. Londres se os viene encima en manchas rojas y verdes.',
        { if: { flag: 'on_air' }, t: 'En una parada dos desconocidos tararean la melodía que cantaste desde la planta dieciocho. Danny te aprieta la mano tan fuerte que te duele.' },
        'En algún punto después de Lea Bridge se gira para contarte algo de la línea de bajo y lo besas en mitad de la frase. Se cae el auricular. La batería sigue sonando sola en tu regazo.',
        'Luego viene lo que no es para un autobús. En el bolso, entre las páginas del cuaderno de letras, llevas un billete de vuelta. Fecha abierta, válido hasta finales de febrero de 1995. Lo compró tu padre y solo dijo: «Para cuando se te pase».',
      ],
      choices: {
        ticket_tell: 'Enséñale el billete',
        ticket_hide: 'Cierra el bolso. No estropees la noche',
      },
    },

    flat: {
      title: 'Encima de la lavandería',
      text: [
        'Danny, tu cuarto de Leyton está encima de una lavandería y las centrifugadoras zumban en la bemol. Te has acostumbrado a componer en ese tono; si no, todo el edificio suena desafinado.',
        'Tienes un [[sampler|sampler]] con catorce segundos de memoria, una caja de ritmos a la que le falta un botón y mantas en las paredes. Sunna está sentada en el suelo en calcetines y canta en un micro metido dentro de una de sus botas, porque así «suena como en una barca».',
        'A las tres de la madrugada tenéis ocho compases que no os cansan. Eso no había pasado nunca. Todo lo demás os cansa antes de las cuatro.',
        'Su voz y el [[amen|break]] tiran en direcciones distintas. ¿Alrededor de qué construís el tema?',
      ],
      choices: {
        voice: 'De su voz. Que todo lo demás guarde silencio',
        break: 'Del break. Que nadie pueda quedarse quieto',
        own: 'Ponle el tema que has hecho tú en el estudio',
      },
      locked: { own: 'Primero guarda un tema en el estudio' },
    },
    cutting: {
      title: 'El hombre de la lupa',
      text: [
        'El taller de corte está en un sótano del Soho y huele a laca caliente. El ingeniero se llama Len, tiene sesenta años, solo trabaja de noche y le ha cortado [[dubplate|dubplates]] a todo el que alguna vez cruzó Londres con una maleta de discos y una idea.',
        'Len escucha el tema una vez, entero, con los ojos cerrados. Luego se pone la lupa.',
        { if: { flag: 'secret_tape' }, t: 'Es la grabación del Wick. Los cuarenta segundos. Pasaste tres semanas intentando cambiarlos por otra cosa y no pudiste, porque nada más respira así. A Sunna le dijiste que «aún le estabas dando vueltas».' },
        { if: { flag: 'honest' }, t: 'Es el tema con su voz. Ella se lo sabe de memoria, hasta la última respiración.' },
        '—Trescientas copias, [[whitelabel|etiqueta blanca]] —dice Len, y destapa el rotulador—. ¿Quién canta?',
      ],
      choices: {
        call: '«Dame cinco minutos.» Sal a llamarla',
        unknown: '«Pon: desconocida.»',
        name: '«Sunna. Con dos enes.»',
        blank: '«Déjala en blanco. Ella quiere que pregunten.»',
      },
    },
    phonebox: {
      title: 'Veinte peniques',
      text: [
        'La cabina huele como todas. Metes la moneda y se lo cuentas de golpe: la cinta, octubre, los cuarenta segundos, las tres semanas.',
        'El silencio cuesta cinco peniques. Luego otros cinco.',
        '—¿Sabes qué cantaba? —pregunta—. Le cantaba a mi hermano. Lo echaba de menos. No era para nadie más.',
        'Apoyas la frente en el cristal. En la panadería se oye cómo a alguien se le cae una bandeja.',
        '—La próxima vez que me robes —dice Sunna al fin—, róbame delante de mí. Que pongan mi nombre. Dos enes.',
      ],
    },
    moss: {
      title: 'Una reclamación',
      text: [
        'Trabajas en el sótano de una tienda de discos de Berwick Street. La etiqueta blanca lleva en la pared desde el martes y el jueves quedan nueve.',
        'El jueves baja un hombre tan alto como la puerta, con un bajo a la espalda y tu disco en la mano.',
        '—Quiero devolverlo —dice—. Está defectuoso. El bajo está dormido.',
        'Se llama Marlon Reid y todo el mundo lo llama Moss. Su tío construye altavoces en Brixton y Moss creció dentro de ellos, literalmente: de bebé dormía en uno. Se descuelga el bajo, lo enchufa al ampli de la tienda y toca cuatro notas debajo de tu tema. Solo cuatro.',
        'Arriba, el de la caja deja de cobrar para escuchar.',
      ],
      choices: {
        in: 'Devuélvele el dinero e invítalo a un grupo que aún no existe',
        jam: '«El jueves a las ocho. Trae la quinta nota.»',
      },
    },

    priya: {
      title: 'Se va la luz',
      text: [
        'Sunna, la fiesta es en una casa okupa de Brixton: tres pisos, un enchufe. Moss te ha traído «para que conozcas a alguien». Justo cuando Danny baja la aguja salta un fusible y todo se apaga.',
        'Cien personas suspiran a oscuras. En el rincón se enciende una llamita azul: una chica de pelo muy corto sostiene un soldador en una mano y las tripas de un sintetizador en la otra.',
        '—Una batería —dice sin levantar la cabeza—. De cualquier coche. Y que alguien me alumbre.',
        'Es Priya Raman. Estudia electrónica porque sus padres creen que el piano no es un oficio. Arregla los sintetizadores de los demás y los devuelve con un sonido de más.',
      ],
      choices: {
        sing: 'Está oscuro y esperan. Canta mientras ella trabaja',
        torch: 'Agáchate a su lado y sujeta la linterna',
      },
    },
    priya_sing: {
      title: 'Cien personas a oscuras',
      text: [
        'Sin micro, sin eco, sin nada. Cierras los ojos, aunque da exactamente igual.',
        'Desde el rincón Priya pulsa una tecla del sintetizador moribundo. A la batería le quedan unas pocas notas. Te las va dando de una en una.',
      ],
      win: 'Las atrapas y las devuelves más cálidas. Cuando vuelve la luz nadie aplaude enseguida, porque nadie quiere que se acabe. «Vale —dice Priya, y sopla el soldador—. ¿Dónde ensayáis?»',
      lose: 'A la mitad se muere la batería y tu nota se queda colgando sola. Alguien del fondo la termina con voz grave y ronca. Moss. Después canta todo el piso, fatal, feliz. «Vale —dice Priya cuando vuelve la luz—. ¿Dónde ensayáis?»',
    },
    arch: {
      title: 'El arco',
      text: [
        'Ensayáis bajo un arco del ferrocarril en Bermondsey. Cada once minutos pasa un tren y todos paráis, sin ponerse nadie de acuerdo, y seguís desde el mismo compás.',
        'Moss ha traído dos altavoces de su tío. Priya, un teclado que ha montado ella misma, con dos botones que hacen algo que aún no entiende. Danny trae la maleta. Tú, el cuaderno.',
        'La primera noche escribís tres canciones. En la tercera Priya se quita los auriculares.',
        '—Antes de que nos enamoremos todos de todos —dice—, ¿cómo repartimos los [[publishing|derechos]]?',
        'Pasa el tren. Tenéis cuarenta segundos para pensar una respuesta. Y un nombre.',
      ],
      input: '¿Cómo se llama el grupo?',
      choices: {
        equal: 'Entre cuatro. Todo, siempre, entre cuatro',
        later: '«Ya lo pensaremos. Ahora, a tocar.»',
      },
    },
    first_gig: {
      title: 'Noventa personas en un sótano',
      text: [
        'El club de Camden está debajo de un pub y el techo es tan bajo que Moss toca con la cabeza agachada. En el cartel, a rotulador, pone {band}. Está bien escrito, y Danny lo toma como una señal.',
        'Noventa personas. Las contaste porque tenías miedo. Danny suelta el primer compás, el bajo de Moss entra en el suelo y sale por las rodillas de la gente, Priya gira uno de aquellos dos botones y se abre el techo.',
        'A la tercera canción ya no cuentas. Llega la parte que cantas sin palabras, donde todo depende de hacia dónde mires.',
      ],
      choices: {
        danny: 'Vuélvete hacia Danny y cántale a él',
        crowd: 'Da un paso adelante y cántales a ellos',
        back: 'Da un paso atrás y deja la luz para Moss y Priya',
      },
    },
    reveal: {
      title: 'Desconocida',
      text: [
        'Después del concierto alguien pone un disco en el bar y todo el sótano grita. Lo reconocen desde el primer segundo. Tú también.',
        'Eres tú. Aquella mañana en el Wick. La canción de tu madre, ralentizada, troceada, con una batería debajo. Noventa personas la cantan sin saberse la letra, porque la letra está en islandés.',
        'El DJ levanta el disco para enseñarlo. Etiqueta blanca. Con rotulador negro: *desconocida*.',
        '—¡Lleva meses poniéndola todo el mundo! —te grita la chica de al lado—. ¡Y nadie sabe quién es!',
        'Danny te mira desde el otro lado de la sala. Por su cara entiendes que sabe que la estás oyendo.',
      ],
      choices: {
        now: 'Agárralo de la manga. Arriba, a la azotea, ya',
        silent: 'Sonríele. Que te lo cuente él. Espera',
      },
    },
    roof: {
      title: 'Entre chimeneas',
      text: [
        'La azotea del pub, cajas de cerveza, la luna como una mancha de lejía.',
        '—Te lo iba a decir —dice él.',
        '—¿Cuándo?',
        'No tiene respuesta, y al menos no se la inventa. Te habla del taller, del rotulador, de cómo Len preguntó quién cantaba y de cómo «desconocida» le salió más fácil que la verdad. No se excusa con que el disco sea bueno. Eso es lo que más rabia te da, porque el disco es bueno.',
        '—Era para mi hermano —dices—. Lo único que tenía aquí que no estaba en venta.',
        'Abajo sigue el bajo. Notas tu propia voz en las tejas, bajo los pies.',
      ],
      choices: {
        names: '«Desde hoy nuestros nombres van en todo. En todo, Danny.»',
        walk: 'Baja sola las escaleras y vuelve a casa andando',
      },
    },

    summer: {
      title: 'Dieciocho conciertos, una furgoneta',
      text: [
        'Danny, el verano pasa por el parabrisas de una furgoneta blanca: Camden, Brixton, Hackney, Luton, Brighton, otra vez Camden. Carteles de {band} en las paradas. Desconocidos con tu disco bajo el brazo.',
        'Priya duerme encima de las maletas. Moss conduce y tiene una opinión sobre cada rotonda. Sunna escribe en el reverso del mapa y, cuando os perdéis, tenéis que pedirle que os lea la canción para encontrar el camino.',
        { if: { flag: 'she_knows' }, t: 'A veces te mira como si esperara que dijeras algo. Le preguntas qué pasa. «Nada —responde—. ¿Y a ti?»' },
        { if: { flag: 'cold' }, t: 'Desde la azotea habla contigo de música y de la hora de la prueba de sonido. De lo demás, no mucho.' },
        'En agosto sale un artículo. Media página en el semanario musical, una foto de ella sola. El titular: «La voz y las tres sombras».',
      ],
      choices: {
        fridge: 'Pégalo en la nevera. Media página es media página',
        four: 'Tacha «sombras» y escribe encima los cuatro nombres',
        hers: 'Dáselo a Sunna y pregúntale qué piensa ella',
      },
    },
    letter: {
      title: 'Una carta de Mánchester',
      text: [
        'En una gasolinera cerca de Luton buscas el mapa y de la guantera cae un sobre. Está abierto y releído: el papel se ha ablandado por los pliegues.',
        'La Universidad de Mánchester tiene el placer de ofrecer una plaza a la señorita Raman. Beca completa y un laboratorio con un sintetizador del tamaño de un armario. Le rogamos que conteste antes del viernes. El viernes fue hace tres semanas.',
        'Por el parabrisas ves a Priya en la cola del té. Le explica al de la caja por qué le zumba la nevera.',
      ],
      choices: {
        ask: 'Dale la carta y pregúntale',
        hide: 'Déjala otra vez en la guantera. Si quiere, ya lo contará',
      },
    },
    field: {
      title: 'Un campo en Essex',
      text: [
        'Fiesta gratis al aire libre, dos mil personas y un generador. La nueva ley aún no está aprobada, pero la policía ya ensaya. A las dos las luces azules paran en la carretera, se apagan y se quedan ahí.',
        'Un sargento se acerca a los platos. No es grosero, solo está cansado.',
        '—Tenéis quince minutos para apagarlo —dice—. Después lo apagamos nosotros y nos llevamos todo lo que tenga cable.',
        'Detrás de ti están los altavoces del tío de Moss. Delante, dos mil personas que corean. Priya ya está enrollando cables. Sunna te mira a ti.',
      ],
      choices: {
        play: 'Quince minutos son una sesión entera. Pincha',
        home: 'Para la música y saca a la gente con calma, a oscuras',
      },
    },
    field_play: {
      title: 'Quince minutos',
      text: [
        'El generador tose y los dos platos van a la deriva. La velocidad se mueve sola. Dos mil personas tienen las manos en alto y esperan a que las sueltes.',
        'Una mezcla. Si la clavas, la contarán durante años.',
      ],
      win: 'Entra. El campo salta como una sola persona y hasta el sargento tamborilea con dos dedos en el cinturón. En el minuto catorce paras tú, con las manos en alto. Mañana toda la ciudad jurará que estuvo allí.',
      lose: 'La mezcla se deshace, el generador se muere y en el silencio solo quedan voces. Cargáis a la luz de los faros. Uno de los altavoces no vuelve a funcionar. Moss no dice nada, y eso es peor.',
    },
    debt: {
      title: 'Dos mil libras',
      text: [
        'Octubre, el arco, el techo gotea en un cubo, casi a tempo. Moss espera a que las otras dos salgan a por patatas.',
        '—La furgoneta —dice—. No era de mi primo. Le pedí dinero a Carver.',
        'Carver lleva a la mitad de los porteros de la mitad de los clubes al sur del río. Dos mil libras, que entretanto se han convertido en tres mil. Le ha dado a Moss hasta Navidad y le ha preguntado, con mucha educación, cómo se llama su madre.',
        'Moss se mira las manos. Por primera vez te parece pequeño.',
        'Tus maletas están contra la pared. Ochocientos discos, diez años. Sabes exactamente lo que valen, porque trabajas en la tienda.',
      ],
      choices: {
        sell: 'Vende los discos. Mañana mismo',
        contract: '«Viene un contrato, Moss. El contrato lo cubrirá.»',
      },
    },
    carver: {
      title: 'El hombre de las fresias',
      text: [
        'Prueba de sonido en Kentish Town. Sobre el mejor altavoz del tío de Moss hay un hombre sentado, con una gabardina clara y un ramo en el regazo, que le hace señas a Moss para que siga.',
        '—Carver —se presenta—. No te levantes, hijo. Me gusta ver trabajar a la gente.',
        'Tiene la voz suave de un profesor de piano. Tres mil antes de Navidad, eso ya lo sabéis. Pero ha estado oyendo vuestro disco en el coche y se le ha ocurrido otra cosa: tres lunes en su club de Peckham, de diez a cuatro, sin cobrar. Cada lunes borra mil.',
        '—O esperáis al contrato —dice, y apoya las flores contra el bajo—. Fresias. ¿A tu madre le gustan las fresias, Marlon?',
        'Moss te mira a ti.',
      ],
      choices: {
        work: '«Tres lunes. Y las flores se las lleva Moss.»',
        wait: '«Tendrá su dinero cuando firmemos.»',
      },
    },
    frances: {
      title: 'La mujer del abrigo',
      text: [
        'Después del concierto de Kentish Town hay en el camerino una mujer con un abrigo gris que no os mira a vosotros, sino a la puerta por la que sale la gente.',
        '—Siempre escucho lo que tararean al salir —dice—. Esta noche era lo vuestro.',
        'Frances Orde, [[ar|A&R]] de Larkhill. El sello tiene nueve plantas junto al Támesis y sus discos se venden en los supermercados. Os invita a un concierto privado en noviembre. Si sale bien, contrato por cinco álbumes.',
        'Te tiende una tarjeta. Solo una. Su mirada pasa por encima de tu hombro y se detiene en Sunna.',
      ],
      choices: {
        four: '«Somos cuatro. Hable con los cuatro.»',
        alone: 'Guárdate la tarjeta y sal a hablar con ella a solas',
      },
    },

    showcase: {
      title: 'Butacas rojas',
      text: [
        'Un viejo teatro del Soho, sesenta personas en butacas de terciopelo rojo. Nadie baila. Todos tienen una copa y una libreta. El público más difícil es el que cobra por escuchar.',
        'Eres Sunna y tus rodillas recuerdan los dieciocho pisos. Danny revisa por tercera vez un cable que funciona. Moss lleva camisa. Priya te guiña un ojo y te da las primeras notas.',
        'No mires las libretas. Escucha y devuelve.',
      ],
      win: 'A mitad de la segunda canción un hombre de la primera fila deja la copa en el suelo para poder aplaudir. Frances Orde no aplaude. Cierra la libreta y le sonríe al techo.',
      lose: 'La voz se te quiebra en lo más alto. No paras. Cantas a través de la grieta y los otros tres se acercan a ti sin decirse una palabra. Al salir, Frances dice: «Eso de la grieta. ¿Puede ser todas las noches?».',
    },
    dinner: {
      title: 'Mesa para dos',
      text: [
        'Frances te invita a cenar «para conocernos». En el restaurante hay un mantel encima del mantel. Solo al sentarte ves que la mesa está puesta para dos.',
        '—Voy a ser sincera —dice—. El veintiocho de febrero pondré sobre la mesa un contrato para cuatro. En el bolso llevaré otro. Para una.',
        'Habla con calma, como un médico. DJ hay muchos. Bajistas, más todavía. Priya será una ingeniera estupenda.',
        '—Danny hace marcos, Sunna. Muy buenos marcos. Pero el cuadro eres tú.',
        'El camarero te sirve más agua. Notas que tienes la mano en el cierre del bolso, donde está el billete.',
      ],
      choices: {
        refuse: '«Entonces solo ha oído la cuarta parte del grupo.» Levántate',
        time: 'Di que lo pensarás. Y no se lo cuentes a nadie',
        tell: 'Di que lo pensarás. Y cuéntaselo a los demás esta noche',
      },
    },
    call: {
      title: 'Llamada internacional',
      text: [
        'Llamas a tu hermano desde la cabina de la panadería con una bolsa de monedas de una libra. Jón contesta al segundo tono, cosa que no hace nunca.',
        '—Es papá —dice—. El corazón. Está vivo. Está sentado en la cocina diciendo que no le pasa nada y no puede levantar la cafetera.',
        'Han vendido el barco. Jón te lo dice al final y más bajo que lo demás, porque sabe qué es lo peor.',
        'Las monedas van cayendo en el aparato una tras otra. Es diciembre. En casa el sol no asomará hasta dentro de seis semanas. El billete que llevas en el bolso es solo de ida. Para ir y volver necesitas otro.',
      ],
      choices: {
        alone: 'Coge el primer vuelo. Deja una nota',
        wake: 'Despierta a Danny. «Ven conmigo.»',
        stay: 'Manda dinero y quédate. La firma no es hasta febrero',
      },
    },
    fjord: {
      title: 'Sin sol',
      text: [
        'La avioneta gira entre las montañas tan bajo que ves a la gente en sus cocinas. A mediodía es azul, a las tres es de noche. La nieve devuelve la luz. Hay una palabra para eso.',
        'Tu padre está sentado junto a la ventana. Ha adelgazado una persona entera. No te pregunta cuándo te vas. Señala con la cabeza el casete que hay en el alféizar.',
        { if: { flag: 'together' }, t: 'Danny está en el umbral con las botas de otro. Tu padre lo examina como examina el tiempo y le sirve café antes de servirse él. Danny no recibirá en su vida un cumplido mayor.' },
        { if: { flag: 'left' }, t: 'La nota que le dejaste a Danny tenía cinco palabras. Por el camino se te ocurrieron unas doscientas más.' },
        '—Jón me dio la cinta que le mandaste —dice tu padre—. La pongo todas las mañanas. Cantas como si no escuchara nadie.',
        'Calla un buen rato. La tetera habla por él.',
        '—Yo escucho —dice.',
      ],
      choices: {
        back: 'Quédate hasta Año Nuevo. Luego vuelve para la firma',
        record: 'Sal al muelle con el casete y graba el mar bajo el hielo',
      },
    },

    night: {
      title: 'Mañana a las diez',
      text: [
        'Danny, el arco, las once de la noche. Mañana a las diez firmáis. Cuatro sillas, cuatro cafés, un contrato de cuarenta y seis páginas que nadie ha leído entero, salvo Priya.',
        'Todo empieza por nada. Moss pregunta si alguien ha visto la cinta. Priya dice: «Pregúntale a Danny, él las colecciona».',
        { if: { flag: 'she_knows' }, t: 'Sunna se levanta, abre tu maleta, saca la etiqueta blanca y la deja en la mesa. «Llevo esperando desde mayo —dice—. ¿Cuándo pensabas decirme que soy *desconocida*?»' },
        { if: { flag: 'solo_secret' }, t: 'De su abrigo cae un sobre. Un contrato de Larkhill, seis páginas. Un solo nombre. No es el tuyo.' },
        { if: { flag: 'solo_told' }, t: '«Al menos digamos que hay dos contratos sobre la mesa», dice Priya. Lo sabéis todos desde diciembre. Nadie lo había dicho en voz alta.' },
        { if: { flag: 'ticket_secret' }, t: 'Y el billete. Fecha abierta, válido hasta mañana. Lo lleva en el bolso desde que la conoces. El vuelo sale a las dos y cinco.' },
        { if: { flag: 'debt_open' }, t: 'Moss cuenta que Carver ha ido a casa de su madre. Le llevó flores. «Dijiste que el contrato lo cubriría, Danny. ¿Cuándo?»' },
        { if: { flag: 'no_split' }, t: 'Priya abre la página treinta y uno. «Autor: D. Pell. Los acordes son míos. Todos. Dijisteis que ya lo pensaríamos.»' },
        { if: { flag: 'danny_alone' }, t: '«¿Y de qué hablasteis Frances y tú a solas?», pregunta Moss. Llevas la tarjeta en el bolsillo desde octubre.' },
        'Pasa el tren. Nadie deja de hablar.',
      ],
      choices: {
        kettle: 'Pon agua a hervir. «Cada uno dice una cosa cierta. Empiezo yo.»',
        shout: 'Di lo peor que se te ocurra',
        leave: 'Coge la chaqueta y vete',
      },
      locked: { kettle: 'El grupo está demasiado roto para escucharte' },
    },
    truth: {
      title: 'Una cosa cierta cada uno',
      text: [
        'El agua tarda un siglo en hervir. Os sentáis en el suelo, porque en el suelo nadie preside la mesa.',
        '—Tengo miedo —dices— de que sin los discos solo sea un tío que está al lado de alguien con voz.',
        'Moss dice que toca para no acabar de portero como su padre.',
        { if: { flag: 'asked_priya' }, t: 'Priya dice que en Mánchester la habrían escuchado profesores y que aquí la escucha gente. Y que en la gasolinera te mintió al decir que no tenía miedo.' },
        { if: { flag: 'letter_secret' }, t: 'Priya dice que rechazó una plaza en Mánchester por el grupo. Tú admites que lo sabes desde agosto. «Sé que lo sabes —responde—. Doblas las cartas torcidas.»' },
        'Sunna le da vueltas a la taza mucho rato.',
        '—Siempre me dejo una puerta abierta —dice—. Un billete, un bolso, el abrigo cerca de la salida. No es por vosotros. Es que no sé cómo se queda una.',
        'A la una Priya lee el contrato en voz alta, entero, con la voz de un gato de un programa infantil. En la página cuarenta y cuatro deja de reírse todo el mundo. Dice que el sello puede sustituir a cualquiera de vosotros en cualquier momento. Menos a la voz.',
      ],
    },
    row: {
      title: 'Lo peor',
      text: [
        '—Sin mi disco —te oyes decir— seguirías fregando bandejas.',
        'Se hace tal silencio que se oye el cubo bajo la gotera.',
        'Priya cierra la tapa del teclado. Moss mira al suelo como se mira después de un accidente. Sunna se pone el abrigo despacio, manga a manga, y te das cuenta de que te está dando tiempo. De que cada botón es una oportunidad de decir otra cosa.',
        '—Sin tu disco —dice ella desde la puerta— solo sería una desconocida para mí misma.',
      ],
      choices: {
        run: 'Corre tras ella',
        stay: 'Quédate. Que se vaya',
      },
    },
    walk: {
      title: 'Una sola ventana encendida',
      text: [
        'Sigues el río, porque al menos él sabe adónde va. En Albert Embankment el edificio de Larkhill está a oscuras, menos la novena planta. El vigilante dice que te esperan, y eso debería haberte asustado.',
        'Frances Orde está descalza, comiendo fideos de una caja. Casi parece simpática.',
        '—Los grupos se rompen, Danny. Los productores se quedan. —Te acerca una hoja—. Un estudio propio, aquí, en la cuarta planta. Un sueldo. A cambio declaras que las grabaciones son tuyas y nos las cedes. Mañana será más fácil para todos.',
        'Una página. El contrato más corto que has visto. Su pluma pesa y está tibia, como si alguien acabara de soltarla.',
      ],
      choices: {
        sign: 'Firma. Alguien tiene que pensar en mañana',
        refuse: 'Deja la pluma. «No son mías. Nunca lo han sido.»',
      },
    },
    bridge: {
      title: 'Puente de Waterloo, casi las seis',
      text: [
        'La encuentras en mitad del puente, donde una vez os bajasteis de un autobús solo para mirar. El río es del color del vinilo viejo.',
        { if: { flag: 'true_night' }, t: 'No habéis dormido. Los otros dos duermen en el arco bajo una sola manta y Moss ronca en la bemol.' },
        { if: { notFlag: 'true_night' }, t: 'Te quedas a su lado sin decir nada hasta recuperar el aliento. Ella no se va. Es todo lo que tienes, y puede que baste.' },
        { if: { flag: 'stolen' }, t: '—Siento lo del disco —dices—. No haberlo hecho. Haberte hecho nadie.' },
        '—El día en que vuelve el sol —dice Sunna—, en casa todo el mundo toma café y come tortitas. El sol se queda cuatro minutos. Nadie va a trabajar. —Mira el cielo sobre San Pablo, que empieza a aclararse—. Aquí viene todos los días y nadie levanta la cabeza.',
        'Tienes unos cuatro minutos.',
      ],
      choices: {
        free: '«Firma lo que quieras. Aunque yo no esté.»',
        four: '«Decidas lo que decidas ahí arriba, que seamos los cuatro.»',
        come: '«Hay un vuelo a las dos y cinco. Tengo dinero para otro billete.»',
      },
      locked: { come: 'Estáis demasiado lejos el uno del otro para una frase así' },
    },

    signing: {
      title: 'El ascensor funciona',
      text: [
        'Eres Sunna. Nueve plantas y el ascensor funciona, lo cual te parece sospechoso.',
        'La sala es toda de cristal. El Támesis, los puentes, los trenes a Bermondsey, que desde aquí no se oyen. Una mesa larga, cuatro carpetas, cuatro plumas, una jarra de agua en la que flota una rodaja de limón.',
        { if: { flag: 'peace' }, t: 'Dentro del abrigo llevas la cinta que tu padre te metió en el bolsillo en el aeropuerto. Tiene escrito a lápiz: «Yo escucho».' },
        { if: { flag: 'no_bridge' }, t: 'Toda la noche esperaste oír pasos detrás de ti por la calle. No los hubo.' },
        'Frances Orde se levanta a recibirte. Mira detrás de ti, hacia la puerta, y entiendes que ella también está contando.',
      ],
    },
    pen: {
      title: 'Cuatro plumas',
      text: [
        'Vienen. Moss lleva la camisa del teatro. Priya trae el contrato con cuarenta y tres notas amarillas dentro. Danny entra el último, con la etiqueta blanca bajo el brazo, y se sienta a tu lado, no enfrente.',
        { if: { flag: 'named' }, t: 'En la etiqueta hay ahora cuatro nombres, con su letra. El tuyo es el primero. Con dos enes.' },
        { if: { flag: 'freed' }, t: '«Lo que tú elijas», dice solo con los labios.' },
        { if: { flag: 'asked_four' }, t: 'Bajo la mesa Priya te coge la mano y Moss coge la suya. Es una tontería y ayuda.' },
        { if: { flag: 'anywhere' }, t: 'Del bolsillo de su chaqueta asoma un billete de avión. Las dos y cinco.' },
        '—Antes de que firméis —dice Frances—, oigamos por qué estamos aquí.',
        'Alguien pone vuestro tema. Suena por unos altavoces caros, en la novena planta, sobre todo el río. Cuando termina, la pluma está en tu mano. Todos la miran a ella, y Danny te mira a ti.',
      ],
      choices: {
        white: 'Deja la pluma y pon en la mesa la etiqueta blanca: «Lo sacamos nosotros».',
        four: 'Pásale a Frances las notas amarillas: «Cuatro iguales. O nadie».',
        north: 'Coge a Danny de la mano. El vuelo sale en cuatro horas',
        solo: 'Pide el otro contrato. El que lleva un solo nombre',
        leave: 'Discúlpate, levántate y vete sola al aeropuerto',
      },
      locked: {
        white: 'Para lograrlo solos hacen falta mejor sonido y un grupo más unido',
        four: 'Vuestro grupo o vuestra fama aún no pesan bastante en esta mesa',
        north: 'Danny y tú no estáis tan cerca como para iros sin nada más',
      },
    },
    chairs: {
      title: 'Sillas vacías',
      text: [
        'Las diez. Las diez y diez. Las diez y veinticinco.',
        'Moss llama desde una cabina y dice que no puede, que lo siente, que ya te llamará. Priya ha enviado el contrato por mensajero, ordenado, con notas amarillas y un mensaje: «Lee la página 44. Cuídate. P.»',
        { if: { flag: 'freed' }, t: 'Danny ha dejado en recepción la etiqueta blanca, envuelta en periódico. Dentro hay una nota: «Lo decía en serio. Firma lo que quieras».' },
        { if: { notFlag: 'freed' }, t: 'De Danny nadie sabe nada.' },
        'Frances recoge tres de las carpetas sin hacer ruido, con práctica. Queda una. Luego abre el bolso y saca otra, más fina.',
        '—A veces es así como se descubre quién es el grupo —dice.',
        'El limón gira solo en la jarra.',
      ],
      choices: {
        solo: 'Coge la pluma',
        wait: 'Espéralos. Hasta que cierren, si hace falta',
        leave: 'Levántate y vete hacia el aeropuerto',
      },
    },
    betrayal: {
      title: 'Ya firmado',
      text: [
        'Estáis los cuatro. Danny no se sienta.',
        'Priya abre la carpeta y se detiene en la segunda línea.',
        '—Aquí dice que los derechos de las grabaciones ya están cedidos —dice despacio—. Anoche. A la una y cuarenta.',
        'Todos miran la firma. La conoces de cien notas en la nevera: una D grande y luego una raya, como si tuviera prisa.',
        '—Habríamos tenido un estudio —le dice Danny a la mesa—. Quería que al menos una cosa fuera segura.',
        'Moss sale sin dar un portazo. Priya despega sus notas amarillas de una en una y se las guarda en el bolsillo. Tú miras el disco. Etiqueta blanca. Otra vez desconocida.',
      ],
      choices: {
        solo: 'Siéntate. Firma por lo único que aún es tuyo',
        tear: 'Rompe la carpeta. Las cuatro',
        leave: 'Bésalo en la frente y vete al aeropuerto',
      },
    },

    end_white: {
      title: 'Etiqueta blanca',
      text: [
        'Frances Orde mira el disco, luego a vosotros cuatro, luego otra vez el disco. «Os arrepentiréis», dice, y suena como si os envidiara un poco.',
        'En el ascensor nadie respira hasta la planta baja. Entonces Moss se echa a reír y no puede parar hasta la noche.',
        'Las primeras trescientas las etiquetáis a mano, debajo de los trenes. En cada una hay cuatro nombres y nada más. Luego mil. Luego aparece un hombre de Berlín con una furgoneta vacía y la cartera llena.',
        { if: { flag: 'debt_open' }, t: 'Con el primer dinero Carver recibe el suyo, en un sobre en el que Priya ha escrito «para las flores».' },
        'Nunca llegáis a los supermercados. En 1999 un chaval para a Danny en Berwick Street con un ejemplar de la primera tirada y dice que quiere devolverlo: está gastado. En realidad no quiere devolverlo. Solo quiere que alguien le diga quién es ella.',
        'Danny te señala. Tú estás al fondo pegando etiquetas, y en la ventana está el sol, como si nada, y esta vez levantas la cabeza.',
      ],
    },
    end_four: {
      title: 'Cuatro iguales',
      text: [
        'La negociación dura seis horas. La lleva Priya. Frances sale dos veces a fumar y a la tercera vuelve con la página cuarenta y cuatro arrancada.',
        'El álbum sale en septiembre. {band} está en los escaparates, en los autobuses, en una valla de Vauxhall a la que Moss lleva a su madre en taxi. En la portada estáis los cuatro de espaldas, viendo pasar un tren.',
        'No es fácil. Hay una gira en la que no os habláis desde Glasgow hasta Marsella. Hay un año en que Danny y tú vivís en hoteles y os conocéis sobre todo por la letra de las notas. Pero cada noche, en el mismo punto del concierto, él baja el fader milímetro a milímetro y tú cantas sola.',
        'Y cada noche sueltas tu última nota con un segundo entero de retraso. Para esperarlo.',
      ],
    },
    end_north: {
      title: 'Cuatro minutos de sol',
      text: [
        'Nadie os detiene. Moss os abraza a los dos a la vez. Priya te mete en el bolso el teclado de los dos botones inexplicables. «Escribidme cuando sepáis qué hacen.»',
        'La casa está al final de la carretera, encima del muelle. En el cuarto donde tu padre guardaba las redes hay ahora dos platos, un sampler con catorce segundos de memoria y un micro en una bota. Danny aprende a llevar una barca y vomita con dignidad.',
        'Vuestros discos salen cuando están listos. De vez en cuando alguien en Tokio o en Bristol encuentra una cinta con un muelle dibujado y escribe una carta. Las contestáis todas.',
        'El veinticinco de enero todo el pueblo está de pie con tazas en la mano, mirando la cresta. Llega el sol y se queda cuatro minutos. Danny levanta el micro hacia él, como si eso se pudiera grabar.',
        '—Tengo una palabra —dice—. Para la farola en la niebla.',
        'Te la dice. No se la contáis nunca a nadie.',
      ],
    },
    end_solo: {
      title: 'Un solo nombre',
      text: [
        'La pluma escribe bien. Un año después tu cara es tan alta como un autobús, porque está en un autobús.',
        'Tienes todo lo que te prometieron, hasta la última coma. Los productores son atentos, las salas están llenas, en el camerino siempre hay flores y nunca hay harina. Cantas igual de bien. Los críticos escriben que en tu voz hay distancia.',
        'En diciembre de 1998 tu coche para en un semáforo de Lea Bridge Road. A su lado se detiene un autobús nocturno. Arriba, delante del todo, va un hombre con un auricular puesto. El otro cuelga suelto sobre el asiento de al lado.',
        'No levanta la cabeza. Se pone en verde.',
        '—A la izquierda, por favor —le dices al conductor. A la izquierda no hay nada. Es solo que el autobús gira hacia allí.',
      ],
    },
    end_tape: {
      title: 'Yo escucho',
      text: [
        'El avión despega a las dos y cinco. Londres se tumba de lado, gris y enorme, y ves por primera vez que el río de verdad dibuja un signo de interrogación.',
        'Cantas en la iglesia, en la escuela, en las bodas. Enseñas a los niños a cantar como si alguien escuchara. Es una buena vida y no un premio de consolación, aunque algunas noches la luz roja del casete brilla en el alféizar y no la apagas.',
        'En primavera llega un paquete. Sin carta. Una cinta con la etiqueta blanca, vacía. La pones: ocho compases que no cansan y después un hueco. Largo, limpio, justo del tamaño de una voz.',
        'Pulsas «grabar».',
        'La devuelves por correo ordinario. Ahora en la etiqueta pone algo: dos enes.',
      ],
    },
    end_silence: {
      title: 'El último surco',
      text: [
        'Al final de cada disco hay un tramo sin música. La aguja da vueltas y chasquea hasta que alguien se levanta a quitarla.',
        'A las seis de la tarde el vigilante apaga las luces de la novena planta. Priya escribe a Mánchester para preguntar si la plaza sigue libre. Danny deja de pinchar hasta las cuatro de la mañana, y luego lo deja del todo.',
        { if: { flag: 'debt_open' }, t: 'Moss vende el bajo para pagar a Carver y lo recupera dos años después.' },
        { if: { notFlag: 'debt_open' }, t: 'Moss guarda el bajo en la funda y no la abre en dos años.' },
        'Tú te quedas en la ciudad, porque el billete caduca a medianoche mientras lo miras. Vuelves a la panadería. Rita te da el delantal sin preguntar.',
        'Una noche, hacia las cuatro, la radio del horno pilla algo. Una mujer canta en islandés, ralentizada, con una batería debajo.',
        '—¿Sabes quién es? —pregunta la chica nueva.',
        'Tienes harina hasta los codos.',
        '—No —dices—. Desconocida.',
      ],
    },
  },

  /* Para el cuaderno: quién sabe qué */
  secrets: {
    tape: { hid: 'Danny grabó la voz de Sunna en el Wick. Ella no lo sabe.', twist: 'Sunna sabe lo de la grabación. Danny no sabe que ella lo sabe.', out: 'La grabación del Wick ya no es un secreto.' },
    ticket: { hid: 'En el bolso de Sunna hay un billete a casa. Danny no lo sabe.', out: 'Danny sabe lo del billete en el bolso de Sunna.' },
    credits: { hid: 'Priya preguntó cómo se reparten las canciones. Nadie le contestó.', late: 'Priya pidió su nombre en sus propios acordes.', out: 'Las canciones se reparten entre cuatro.' },
    letter: { hid: 'Danny vio la carta de Mánchester. Priya no sabe que la vio.', out: 'Priya rechazó Mánchester por el grupo.' },
    debt: { hid: 'Moss le debe dinero a Carver. Sunna y Priya no lo saben.', out: 'Todo el grupo sabe lo de la deuda con Carver.', paid: 'La deuda con Carver está saldada.' },
    card: { hid: 'Danny habló con Frances a solas. No se lo ha dicho a nadie.', out: 'Moss preguntó de qué hablaron Danny y Frances.' },
    solo: { hid: 'Frances le ofreció a Sunna un contrato solo para ella. Los demás no lo saben.', out: 'El grupo sabe que hay un segundo contrato.', refused: 'Sunna rechazó el contrato solo para ella.' },
  },

  endings: {
    white: 'Sacasteis el disco vosotros, con cuatro nombres en la etiqueta.',
    four: 'Firmasteis como cuatro iguales.',
    north: 'Los dos dejaron Londres por un muelle con cuatro minutos de sol.',
    solo: 'Sunna firmó sola. El autobús giró a la izquierda.',
    tape: 'Sunna volvió a casa. Una cinta viaja por correo.',
    silence: 'Nadie levantó la aguja.',
  },
}
