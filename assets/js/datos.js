/*
 * Contenido inicial del anuario Claret ’92.
 *
 * - "profiles": compañeros y compañeras de la promo. Los nombres fueron suministrados
 *   por la promoción. Los datos personales (gustos, estudios, fotos) se dejan vacíos
 *   para que cada persona los complete voluntariamente desde «Personalizar».
 * - "memorial": compañeros fallecidos. Las fotos se muestran siempre en blanco y negro
 *   y se pueden subir desde «Personalizar» (con autorización de sus familias).
 * - "memories": ilustraciones de ejemplo para el álbum (reemplazables por fotos reales).
 * - "messages": mensajes del muro (empieza vacío).
 * - "memorialMessages": mensajes dedicados a los compañeros del memorial.
 * - "playlist": canciones de la época.
 *
 * Puedes editar este archivo a mano o usar el botón «Personalizar» dentro de la página
 * y luego publicar tus cambios con: npm run publicar -- anuario-claret-92.json
 */
window.ANUARIO_DATA = {
  version: "promo-1992-v3",

  profiles: [
    { id: "p-adolfo-arias", name: "Adolfo León Arias", category: "Promo ’92", color: "blue" },
    { id: "p-alvaro-perea", name: "Álvaro David Perea", category: "Promo ’92", color: "coral" },
    { id: "p-andres-aroca", name: "Andrés Felipe Aroca", category: "Promo ’92", color: "sky" },
    { id: "p-andres-luna-arce", name: "Andrés Luna Arce", category: "Promo ’92", color: "lilac" },
    { id: "p-andres-rodrigo-escobar", name: "Andrés Rodrigo Escobar", category: "Promo ’92", color: "gold" },
    { id: "p-cesar-calberto", name: "César Calberto", category: "Promo ’92", color: "sky" },
    { id: "p-daniel-ramirez", name: "Daniel Ramírez", category: "Promo ’92", color: "teal" },
    { id: "p-diego-gordillo", name: "Diego Gordillo", category: "Promo ’92", color: "sky" },
    { id: "p-diego-herrera", name: "Diego Herrera", category: "Promo ’92", color: "gold" },
    { id: "p-fabio-labrada", name: "Fabio Labrada", category: "Promo ’92", color: "sky" },
    { id: "p-guillermo-tascon", name: "Guillermo Alberto Tascón", category: "Promo ’92", color: "lilac" },
    { id: "p-hans-christensen", name: "Hans Michael Christensen", category: "Promo ’92", color: "coral" },
    { id: "p-hugo-nader", name: "Hugo Nader", category: "Promo ’92", color: "coral" },
    { id: "p-hugo-rienzi", name: "Hugo Rienzi Mondragón", category: "Promo ’92", color: "teal" },
    { id: "p-jaiber-cardona", name: "Jaiber Cardona", category: "Promo ’92", color: "lilac" },
    { id: "p-jaiber-evelio-cardona", name: "Jaiber Evelio Cardona", category: "Promo ’92", color: "gold" },
    { id: "p-jaime-londono", name: "Jaime Alonso Londoño Matallana", category: "Promo ’92", color: "gold" },
    { id: "p-jesus-david-estrada", name: "Jesús David Estrada", category: "Promo ’92", color: "teal" },
    { id: "p-john-jairo-alcantara", name: "John Jairo Alcántara", category: "Promo ’92", color: "coral" },
    { id: "p-juan-david-barbosa", name: "Juan David Barbosa", category: "Promo ’92", color: "teal" },
    { id: "p-julian-villegas", name: "Julián Alberto Villegas", category: "Promo ’92", color: "teal" },
    { id: "p-julian-parra", name: "Julián Andrés Parra", category: "Promo ’92", color: "blue" },
    { id: "p-mario-valverde", name: "Mario Valverde", category: "Promo ’92", color: "coral" },
    { id: "p-marko-garcia", name: "Marko David García", category: "Promo ’92", color: "blue" },
    { id: "p-mauricio-aragon", name: "Mauricio Andrés Aragón", category: "Promo ’92", color: "gold" },
    { id: "p-mauricio-castano", name: "Mauricio Castaño Mesa", category: "Promo ’92", color: "lilac" },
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
      tribute: "",
      photo: ""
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
