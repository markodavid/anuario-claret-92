/*
 * Contenido del anuario Claret ’92.
 *
 * - "profiles": compañeros y compañeras de la promo en orden alfabético.
 *   Algunos perfiles tienen información tomada de páginas y perfiles públicos
 *   (se indica en "source"); el resto se completa voluntariamente en «Personalizar».
 * - "memorial": compañeros fallecidos. Las fotos se muestran siempre en blanco y negro.
 * - "memories": ilustraciones de ejemplo para el álbum (reemplazables por fotos reales).
 * - "messages": mensajes del muro (empieza vacío).
 * - "memorialMessages": mensajes dedicados a los compañeros del memorial.
 * - "playlist": canciones de la época.
 *
 * Puedes editar este archivo a mano o usar el botón «Personalizar» dentro de la página
 * y luego publicar tus cambios con: npm run publicar -- anuario-claret-92.json
 */
window.ANUARIO_DATA = {
  version: "promo-1992-v5",

  profiles: [
    { id: "p-adolfo-arias", name: "Adolfo León Arias", category: "Promo ’92", color: "blue" },
    { id: "p-alvaro-perea", name: "Álvaro David Perea", category: "Promo ’92", color: "coral" },
    { id: "p-andres-aroca", name: "Andrés Felipe Aroca", category: "Promo ’92", color: "sky" },
    { id: "p-andres-luna-arce", name: "Andrés Luna Arce", category: "Promo ’92", color: "lilac" },
    {
      id: "p-mauricio-aragon",
      name: "Andrés Mauricio Aragón",
      category: "Promo ’92",
      color: "gold"
    },
    {
      id: "p-andres-rodrigo-escobar",
      name: "Andrés Rodrigo Escobar",
      category: "Artistas",
      color: "gold",
      studied: "Literatura (Universidad del Valle) y actuación en la Academia Charles Chaplin.",
      likes: "La escritura, la narrativa, los artículos de opinión y el teatro.",
      now: "Escritor, actor de teatro y docente de inglés. Empezó a escribir a los 15 años.",
      city: "Cali",
      photo: "assets/fotos/andres-rodrigo-escobar.jpg",
      source: "https://www.autoreseditores.com/andresrodrigoescobar"
    },
    { id: "p-cesar-calberto", name: "César Calberto", category: "Promo ’92", color: "sky" },
    { id: "p-daniel-ramirez", name: "Daniel Ramírez", category: "Promo ’92", color: "teal" },
    { id: "p-diego-gordillo", name: "Diego Gordillo", category: "Promo ’92", color: "sky" },
    { id: "p-diego-herrera", name: "Diego Herrera", category: "Promo ’92", color: "gold" },
    { id: "p-fabio-labrada", name: "Fabio Labrada", category: "Promo ’92", color: "sky" },
    { id: "p-guillermo-tascon", name: "Guillermo Alberto Tascón", category: "Promo ’92", color: "lilac" },
    {
      id: "p-hans-christensen",
      name: "Hans Michael Christensen",
      category: "Empresas",
      color: "coral",
      now: "Coordinador de Operaciones en Calzado Aliatti SAS (f.nebuloni), Bogotá.",
      city: "Bogotá",
      source: "https://co.linkedin.com/in/hans-christensen-a23a4b147"
    },
    { id: "p-hugo-nader", name: "Hugo Nader", category: "Promo ’92", color: "coral" },
    { id: "p-hugo-rienzi", name: "Hugo Rienzi Mondragón", category: "Promo ’92", color: "teal" },
    { id: "p-jaiber-cardona", name: "Jaiber Cardona", category: "Promo ’92", color: "lilac" },
    { id: "p-jaiber-evelio-cardona", name: "Jaiber Evelio Cardona", category: "Promo ’92", color: "gold" },
    { id: "p-jaime-londono", name: "Jaime Alonso Londoño Matallana", category: "Promo ’92", color: "gold" },
    { id: "p-jesus-david-estrada", name: "Jesús David Estrada", category: "Promo ’92", color: "teal" },
    {
      id: "p-john-jairo-alcantara",
      name: "John Jairo Alcántara",
      category: "Empresas",
      color: "coral",
      studied: "Universidad ICESI (Cali).",
      likes: "El consumo masivo, el trade marketing y las estrategias comerciales.",
      now: "Director de Ventas y Gerente de Trade Marketing en consumo masivo (Brinsa S.A., Cali).",
      city: "Cali",
      source: "https://co.linkedin.com/in/john-jairo-alc%C3%A1ntara-rojas-ab096284"
    },
    { id: "p-juan-david-barbosa", name: "Juan David Barbosa", category: "Promo ’92", color: "teal" },
    {
      id: "p-julian-villegas",
      name: "Julián Alberto Villegas Orozco",
      category: "Tecnología",
      color: "teal",
      bio: "En sus días de colegio soñaba con construir naves espaciales. Su lema: «Nada puede detenerte si de verdad quieres hacer algo».",
      studied: "Ph.D. en Ciencias de la Computación e Ingeniería (Universidad de Aizu, Japón, 2010); investigador en Ikerbasque - Universidad del País Vasco (2010).",
      likes: "El sonido espacial, el procesamiento de audio, la psicoacústica, la fonética y la interacción humano-computador; correr y tocar música.",
      now: "Profesor asociado senior en la Universidad de Aizu (Japón), Departamento de Ciencias de la Computación e Ingeniería; dirige el laboratorio Onkyo, con más de 150 publicaciones y tres patentes en tecnologías de sonido y audio.",
      city: "Aizu-Wakamatsu, Japón",
      photo: "assets/fotos/julian-villegas.jpg",
      source: "https://u-aizu.ac.jp/en/research/faculty/detail?cd=90051&lng=en"
    },
    {
      id: "p-julian-parra",
      name: "Julián Mauricio Parra Díaz",
      category: "Empresas",
      color: "blue",
      studied: "Fundación Academia de Dibujo Profesional.",
      now: "Gerente Retail en Pisos ALFA (Colombia).",
      city: "Cali",
      source: "https://co.linkedin.com/in/julian-mauricio-parra-diaz-136b709b"
    },
    {
      id: "p-mario-valverde",
      name: "Mario Valverde",
      category: "Oficios",
      color: "coral",
      likes: "La ebanistería arquitectónica, el diseño y la fabricación de muebles, y los acabados en madera.",
      now: "Gerente y propietario de Persianas y Más / Valverde Obras en Cali: ebanistería arquitectónica, mobiliario y acabados.",
      city: "Cali",
      photo: "assets/fotos/mario-valverde.jpg",
      source: "https://www.facebook.com/mario.valverde.353/"
    },
    {
      id: "p-marko-garcia",
      name: "Marko David García",
      category: "Tecnología",
      color: "blue",
      studied: "Ingeniería; se desempeña en sistemas de información en salud.",
      likes: "La tecnología, los datos abiertos, el desarrollo de software y los sistemas de información en salud.",
      now: "Ingeniero; trabaja en HISP Colombia (@HISPColombia) y publica proyectos de código abierto en GitHub como markodavid.",
      city: "Bogotá",
      photo: "assets/fotos/marko-david-garcia.jpg",
      source: "https://github.com/markodavid"
    },
    {
      id: "p-mauricio-castano",
      name: "Mauricio Castaño Mesa",
      category: "Salud",
      color: "lilac",
      studied: "Odontología; especialista en Cirugía Oral y Maxilofacial (UNAM, México).",
      likes: "La cirugía oral y maxilofacial, la investigación y la divulgación científica.",
      now: "Odontólogo especialista en cirugía oral y maxilofacial en Medellín; autor de publicaciones científicas y participante en espacios gremiales y podcasts.",
      city: "Medellín",
      source: "https://medicosdoc.com/perfil-medico/5510/mauricio-castano-mesa/odontologo-medellin"
    },
    { id: "p-oscar-martinez", name: "Óscar Eduardo Martínez", category: "Promo ’92", color: "blue" },
    { id: "p-paul-cristancho", name: "Paul Hernando Cristancho", category: "Promo ’92", color: "blue" },
    { id: "p-ricardo-jaramillo", name: "Ricardo Jaramillo", category: "Promo ’92", color: "sky" },
    { id: "p-sergio-pantoja", name: "Sergio Antonio Pantoja", category: "Promo ’92", color: "gold" },
    { id: "p-victor-castrillon", name: "Víctor Castrillón", category: "Promo ’92", color: "blue" },
    { id: "p-victor-johnny-arcos", name: "Víctor Johnny Arcos", category: "Promo ’92", color: "lilac" }
  ],

  memorial: [
    {
      id: "mem-jaime-alvarez",
      name: "Jaime Alberto Álvarez Upegui",
      epitaph: "Su luz sigue encendida entre nosotros.",
      tribute: "Fue gerente de la Empresa de Recursos Tecnológicos del Valle del Cauca (E.R.T.) y miembro de la junta directiva de Impretics EICE, donde acompañó la transformación de la antigua Imprenta del Valle del Cauca. La promoción lo recuerda con cariño.",
      photo: "",
      source: "https://web.archive.org/web/20231128191822/https://impretics.gov.co/jaime-alberto-alvarez-upegui-q-e-p-d/"
    },
    {
      id: "mem-javier-arboleda",
      name: "Javier Enrique Arboleda Bayer",
      epitaph: "Siempre en la promo, siempre en el recuerdo.",
      tribute: "",
      photo: ""
    }
  ],

  memories: [
    {
      id: "m-patio",
      title: "El patio",
      year: "1987",
      caption: "La cancha de arriba, el balón de siempre y los equipos que se armaban a las carreras antes de que sonara el timbre.",
      art: "patio",
      photo: "",
      demo: true
    },
    {
      id: "m-salon",
      title: "El salón",
      year: "1990",
      caption: "El tablero, la tiza, la tarea copiada a última hora y el «Claret ’92» que alguien dibujó cuando nadie miraba.",
      art: "salon",
      photo: "",
      demo: true
    },
    {
      id: "m-bus",
      title: "El bus de la tarde",
      year: "1991",
      caption: "La ruta a casa era la mejor parte del día: puesto en la ventana, música a todo volumen y carcajadas hasta la última parada.",
      art: "bus",
      photo: "",
      demo: true
    },
    {
      id: "m-recreo",
      title: "La hora del recreo",
      year: "1989",
      caption: "Rayuela, fútbol, el jugo de caja y el refrigerio que sabía a gloria. Treinta minutos que duraban una eternidad.",
      art: "recreo",
      photo: "",
      demo: true
    },
    {
      id: "m-festival",
      title: "Festival Claret",
      year: "1991",
      caption: "La tarima, los bombillos, el papel picado y el curso entero cantando aunque nadie supiera la letra completa.",
      art: "festival",
      photo: "",
      demo: true
    },
    {
      id: "m-grado",
      title: "Grado 1992",
      year: "1992",
      caption: "La última izada, la foto de promoción y las gorras volando. Nos dijimos «hasta pronto» y aquí seguimos.",
      art: "grado",
      photo: "",
      demo: true
    }
  ],

  messages: [],

  memorialMessages: [],

  candles: [],

  playlist: [
    {
      id: "t-november-rain",
      title: "November Rain",
      artist: "Guns N’ Roses",
      url: "https://www.youtube.com/results?search_query=Guns+N%27+Roses+November+Rain"
    },
    {
      id: "t-como-la-flor",
      title: "Como la flor",
      artist: "Selena",
      url: "https://www.youtube.com/results?search_query=Selena+Como+la+flor"
    },
    {
      id: "t-always-love-you",
      title: "I Will Always Love You",
      artist: "Whitney Houston",
      url: "https://www.youtube.com/results?search_query=Whitney+Houston+I+Will+Always+Love+You"
    },
    {
      id: "t-end-of-the-road",
      title: "End of the Road",
      artist: "Boyz II Men",
      url: "https://www.youtube.com/results?search_query=Boyz+II+Men+End+of+the+Road"
    },
    {
      id: "t-rhythm-dancer",
      title: "Rhythm Is a Dancer",
      artist: "Snap!",
      url: "https://www.youtube.com/results?search_query=Snap+Rhythm+Is+a+Dancer"
    },
    {
      id: "t-black-or-white",
      title: "Black or White",
      artist: "Michael Jackson",
      url: "https://www.youtube.com/results?search_query=Michael+Jackson+Black+or+White"
    }
  ]
};
