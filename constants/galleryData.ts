
export interface GallerySourceItem {
  id: string;
  imageUrl: string;
  title: string;
  author: string;
  description: string;
  itemType: 'character' | 'world' | 'comic';
}

// Data for Landing Page Carousels
export const landingPageCharactersData: GallerySourceItem[] = [
  { id: 'lp-char1', imageUrl: 'https://i.pinimg.com/736x/d2/7f/9f/d27f9f67416644a6a8e1f8b26ab1e13c.jpg', title: 'Lyra la Valiente', author: 'Elena Cósmica', description: 'Exploradora de ruinas antiguas con un misterioso artefacto.', itemType: 'character' },
  { id: 'lp-char2', imageUrl: 'https://i.pinimg.com/736x/ce/cd/34/cecd3456a6914499d235f3747bc99d7e.jpg', title: 'Capitán Rourke', author: 'Marco Estelar', description: 'Pirata espacial con un corazón de oro y una nave veloz.', itemType: 'character' },
  { id: 'lp-char3', imageUrl: 'https://i.pinimg.com/736x/ad/0f/a5/ad0fa5bd8a22a32094a941abe09fa603.jpg', title: 'Silas el Ermitaño', author: 'Guardián Secreto', description: 'Guardián de un bosque encantado con secretos ancestrales.', itemType: 'character' },
  { id: 'lp-char4', imageUrl: 'https://i.pinimg.com/736x/0f/c8/d4/0fc8d47601b14f0368f0e64c98035001.jpg', title: 'Nia Tecnomante', author: 'Visión Futura', description: 'Ingeniera brillante que fusiona magia y tecnología.', itemType: 'character' },
  { id: 'lp-char5', imageUrl: 'https://i.pinimg.com/736x/70/a9/59/70a959d98b7ee5ef26cbdf24eafcc21f.jpg', title: 'Kael el Sombrío', author: 'Narrador Nocturno', description: 'Asesino sigiloso con un pasado trágico y en busca de redención.', itemType: 'character' },
  { id: 'lp-char6', imageUrl: 'https://i.pinimg.com/736x/da/6c/93/da6c931df000c4974f789cb8ef22d091.jpg', title: 'Aria Cantaviento', author: 'Melodía Arcana', description: 'Barda viajera cuyos cantos pueden alterar la realidad.', itemType: 'character' },
  { id: 'lp-char7', imageUrl: 'https://i.pinimg.com/736x/d8/56/9f/d8569f38c35b05ec8a0167eefe02e179.jpg', title: 'Orion el Centurión', author: 'Forjador de Leyendas', description: 'Líder militar implacable de un imperio caído.', itemType: 'character' },
];

export const landingPageWorldsData: GallerySourceItem[] = [
  { id: 'lp-world1', imageUrl: 'https://i.pinimg.com/736x/17/4c/88/174c88d90fe24fded7a87ab0a95ac1db.jpg', title: 'Aethelgard', author: 'Creador Antiguo', description: 'Un reino flotante sostenido por cristales de éter y tecnología de vapor.', itemType: 'world' },
  { id: 'lp-world2', imageUrl: 'https://i.pinimg.com/736x/80/5c/99/805c99eedbe0136cc78da36d227ae1c1.jpg', title: 'Neo-Kyoto', author: 'Arquitecto Urbano', description: 'Una metrópolis cyberpunk donde la tradición se encuentra con la alta tecnología.', itemType: 'world' },
  { id: 'lp-world3', imageUrl: 'https://i.pinimg.com/736x/d8/af/a3/d8afa338c77f048058a5897795e53c15.jpg', title: 'Las Tierras Agostadas', author: 'Cartógrafo del Yermo', description: 'Un desierto post-apocalíptico lleno de peligros y secretos enterrados.', itemType: 'world' },
  { id: 'lp-world4', imageUrl: 'https://i.pinimg.com/736x/78/6a/7b/786a7ba6aeb2fe182d887bc934a6dbea.jpg', title: 'Sylvandell', author: 'Cronista Feérico', description: 'Un bosque ancestral donde la magia fluye libre y criaturas míticas deambulan.', itemType: 'world' },
  { id: 'lp-world5', imageUrl: 'https://i.pinimg.com/736x/f4/80/6a/f4806a699b36f903397bfac1dd5b9d44.jpg', title: 'Xylos', author: 'Ingeniero Galáctico', description: 'Un planeta forja, corazón industrial de un vasto imperio estelar.', itemType: 'world' },
  { id: 'lp-world6', imageUrl: 'https://i.pinimg.com/736x/bd/64/32/bd64321f0657504942439f9210dc379e.jpg', title: 'Atlántida Resurgida', author: 'Historiador Marino', description: 'Una antigua ciudad submarina que ha vuelto a la superficie, trayendo consigo tecnología olvidada.', itemType: 'world' },
  { id: 'lp-world7', imageUrl: 'https://i.pinimg.com/736x/48/02/56/480256f8800ab923e86509caa7c153e3.jpg', title: 'El Vacío Consciente', author: 'Filósofo Astral', description: 'Un espacio interdimensional donde los pensamientos toman forma y la realidad es fluida.', itemType: 'world' },
];

export const landingPageComicsData: GallerySourceItem[] = [
  { id: 'lp-comic1', imageUrl: 'https://i.pinimg.com/736x/54/9a/b2/549ab22c05e5ab688b8b78e4da1b3ab2.jpg', title: 'Sombras de Aethelgard', author: 'Narrador Gráfico', description: 'Aventuras steampunk en un reino de islas flotantes.', itemType: 'comic' },
  { id: 'lp-comic2', imageUrl: 'https://i.pinimg.com/736x/32/86/18/32861816efd915ddabc58966f1696212.jpg', title: 'Cyber-Ronin', author: 'Artista Urbano', description: 'Un samurái solitario en las calles de Neo-Kyoto.', itemType: 'comic' },
  { id: 'lp-comic3', imageUrl: 'https://i.pinimg.com/736x/05/25/a1/0525a12091f8f9abd8531139dabcd27b.jpg', title: 'Ecos del Yermo', author: 'Ilustrador Apocalíptico', description: 'Supervivencia y misterio en las Tierras Agostadas.', itemType: 'comic' },
  { id: 'lp-comic4', imageUrl: 'https://i.pinimg.com/736x/21/d7/83/21d783e40d569eefd7cf8aad703d1513.jpg', title: 'El Corazón del Bosque', author: 'Cuentista Naturalista', description: 'Un viaje mágico a través del ancestral Sylvandell.', itemType: 'comic' },
  { id: 'lp-comic5', imageUrl: 'https://i.pinimg.com/736x/90/b3/14/90b3140fdcd6a41a6d6e57b58465201c.jpg', title: 'Forjado en Xylos', author: 'Dibujante Industrial', description: 'Rebelión y esperanza en un planeta factoría.', itemType: 'comic' },
  { id: 'lp-comic6', imageUrl: 'https://i.pinimg.com/736x/8f/9f/83/8f9f8397bb1748e3913ba772515165af.jpg', title: 'Secretos de la Profundidad', author: 'Trazador Acuático', description: 'Misterios revelados en la Atlántida Resurgida.', itemType: 'comic' },
  { id: 'lp-comic7', imageUrl: 'https://i.pinimg.com/736x/b1/05/10/b10510651a263a67a9a87d894098bf13.jpg', title: 'Pensamientos Manifiestos', author: 'Visionario Dimensional', description: 'Explorando la naturaleza de la realidad en El Vacío Consciente.', itemType: 'comic' },
  { id: 'lp-comic8', imageUrl: 'https://i.pinimg.com/736x/93/13/75/9313750f7ebd8faf04209dc494e3a45c.jpg', title: 'El Último Viaje', author: 'Aventurero Cósmico', description: 'Una odisea a través de sistemas solares desconocidos.', itemType: 'comic' },
  { id: 'lp-comic9', imageUrl: 'https://i.pinimg.com/736x/1e/3b/6a/1e3b6a904b3974cb755b31666679c0a4.jpg', title: 'El Legado Perdido', author: 'Arqueólogo Narrativo', description: 'Buscando una civilización olvidada y sus poderosos secretos.', itemType: 'comic' },
];
