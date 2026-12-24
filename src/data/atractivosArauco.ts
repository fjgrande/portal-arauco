import type * as GeoJSON from 'geojson';
import { esc, gmapsUrl } from '../utils/formatters';

export type AtractivoCategoria = 'Natural' | 'Cultural';
export type AtractivoPrecision = 'e' | 'a' | 'r';

export interface AtractivoRawItem {
  c: string;
  n: string;
  t: string;
  k: AtractivoCategoria;
  z: string;
  p: AtractivoPrecision;
  lat: number;
  lon: number;
  d: string;
  i: string | null;
  s: string | null;
  o?: string;
  q: 0 | 1;
  f?: string;
  fc?: string;
}

export interface AtractivoProperties {
  codigo: string;
  nombre: string;
  categoria: AtractivoCategoria;
  sector: string;
  origen: string;
  ubicacion: string;
  descripcion: string;
  infraestructura: string;
  servicios: string;
  fuentes?: string;
  es_propuesta: boolean;
  foto?: string;
  foto_credito?: string;
}

export const ATRACTIVO_COLORS: Record<AtractivoCategoria, string> = {
  Natural: '#2E8B57',
  Cultural: '#D0602E',
};

export const ATRACTIVO_PRECISION_LABELS: Record<AtractivoPrecision, string> = {
  e: 'Georreferenciada',
  a: 'Aproximada (localidad o sector)',
  r: 'Referencial: validar con el municipio',
};

export const ATRACTIVOS_ARAUCO_RAW: AtractivoRawItem[] = [
  {
    "c": "A-02",
    "n": "Caleta Llico",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Llico y La Cal",
    "p": "a",
    "lat": -37.1981,
    "lon": -73.5649,
    "d": "Tranquila, inserta junto a otras localidades costeras de la comuna como Tubul y Punta Lavapié, en el Golfo de Arauco. Se puede disfrutar de la hermosa vista que ofrece la angosta y semicircular bahía, con una longitud de 2 kilómetros de arenas blancas junto a sus amplios valles. Las aguas de su playa, aunque un poco frías, resultan muy agradables durante el verano, para refrescarse, o simplemente para tomar el sol. En la caleta existen algunos restaurantes que ofrecen platos, principalmente de pescados y mariscos entre los que podemos resaltar se encuentran, erizos, machuelos, diquives, machas, almejas, ostras, estas últimas cultivadas en áreas de manejo asignadas a la agrupación de pescadores artesanales. Existen, a su vez, algunas cabañas para arrendar en cualquier época del año.",
    "i": "La caleta de Llico cuenta con infraestructura portuaria para la pesca artesanal, muelle y zona de atraque para embarcaciones menores, explanadas de trabajo, infraestructura para el desembarque y manejo de productos del mar.",
    "s": "Alojamiento, restaurantes",
    "q": 0,
    "f": "img/A-01.jpg",
    "fc": "Llico desde el este (camino a Punta Lavapié). Fotografía: Ivotoledo45, Wikimedia Commons (CC BY-SA 4.0)."
  },
  {
    "c": "A-04",
    "n": "Caleta Rumena",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Punta Lavapié y Rumena",
    "p": "a",
    "lat": -37.1751,
    "lon": -73.6027,
    "d": "Rumena, pequeña caleta situada al dar la vuelta por la \"Punta\". Es un sitio donde el mar nuevamente ofrece una de sus mejores vistas, desde el litoral de la provincia de Arauco. 50 km al poniente de Arauco.\nLa localidad es habitada por 200 personas aproximadamente, quienes se sustentan a través de las actividades productivas tales como: la pesca, recolección de mariscos, la agricultura, ganadería y otros. Rumena impacta con su belleza y sus inmensos acantilados que pueden visitar con precaución, donde las fotografías son un souvenir que no pueden dejar de llevar.\nUbicación: hermosa y pequeña caleta situada a 50 km al poniente de Arauco. Es un sitio donde el mar nuevamente ofrece una de sus mejores vistas, desde el litoral de la provincia de Arauco.",
    "i": "No existe infraestructura",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-06",
    "n": "Caleta Yani – Morros de Yani",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Quidico, Yani y Lile",
    "p": "a",
    "lat": -37.3507,
    "lon": -73.6463,
    "d": "Yani, compuesta de un pequeño grupo de pescadores artesanales de origen mapuche, de no más de 15 casas, al poseer caleta de pescadores, estos obtienen áreas de manejo donde se cultivan exquisitos mariscos en los que destacamos los locos, erizos y chupes. Una de sus principales características son los Islotes Hucha Huapi y Pichihuape los cuales poseen una forma, la que daría lugar al significado, “Ballena”. Sin duda un paraíso que pocos han tenido el placer de conocer... Es un lugar realmente hermoso con arenas blancas y con una tranquilidad envidiable. Ideal para la práctica de la pesca con mosca. Recomendable visitar y disfrutar de las hermosas playas del lugar.",
    "i": "Los Morros de Yani cuentan con infraestructura básica de acceso mediante caminos y senderos, además de miradores naturales y áreas destinadas al senderismo, la observación del paisaje y el turismo de naturaleza; su equipamiento es limitado para favorecer la conservación del entorno.",
    "s": null,
    "q": 0
  },
  {
    "c": "A-11",
    "n": "Centro Cultural Arauco",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Arauco y alrededores",
    "p": "e",
    "lat": -37.246,
    "lon": -73.3209,
    "d": "Empresas Arauco financió la construcción de un Centro Cultural en la ciudad, de acuerdo a las franquicias y procedimientos establecidos en la Ley de Donaciones Culturales. La nueva edificación cuenta con 1.100 mts2 construido en madera y vidrio, sumando un teatro para 300 personas, biblioteca, espacios de lectura, computación, talleres multiuso, etc. Se vislumbra concluir el proyecto edificado en los primeros meses del año 2015.",
    "i": "El Centro Cultural de Arauco cuenta con una infraestructura moderna que incluye auditorio, sala de exposiciones, biblioteca, salas multiuso para talleres y reuniones, oficinas administrativas, servicios higiénicos, accesibilidad universal y espacios destinados al desarrollo de actividades artísticas, culturales y comunitarias.",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-14",
    "n": "Costanera Laraquete",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Laraquete",
    "p": "e",
    "lat": -37.1694,
    "lon": -73.1912,
    "d": "Es la primera inversión pública de costanera de la Comuna de Arauco con infraestructura y aspectos modernos e inclusivos. En lo general la costanera de Laraquete será intervenida en aproximadamente 850 metros de su longitud, incorporando; Paseo para tránsito peatonal en diferentes tipos de pavimentos duros con diversos diseños. Se incorpora mobiliario como bancas, sombreadores, mesas de ajedrez, basureros entre otros, que complementan el desarrollo del paseo. Existen zonas deportivas de calidad y buen diseño como Multicancha de hormigón pigmentado, una Skatepark de hormigón armado para el desarrollo de disciplinas sobre ruedas como Skate, bicicletas, patines entre otros. Además se dejan zonas donde se ubicarán canchas de voleibol playa, entre otros.",
    "i": "Servicios básicos como baños públicos, áreas verdes, juegos, acceso para personas con discapacidad, etc.",
    "s": "Existe variedad de restaurantes, pub's y alojamientos cerca.",
    "q": 0,
    "f": "img/A-05.jpg",
    "fc": "Costanera de Laraquete, 2017. Fotografía: Rodolfo Contreras, Wikimedia Commons (CC BY-SA 4.0)."
  },
  {
    "c": "A-16",
    "n": "Dunas de Quidico",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Quidico, Yani y Lile",
    "p": "a",
    "lat": -37.3543,
    "lon": -73.6008,
    "d": "Quidico del mapudungun: “agua solitaria”, caleta de pescadores artesanales, donde sus aguas son ideales para la práctica apropiada de la pesca deportiva y del windsurf, deportes que necesiten de fuertes vientos. Lugar que posee dunas con una belleza excepcional que contrasta con el mar y amplios valles con una extensión de más de 300 ha, en las que se pueden realizar deportes tales como sunboard, rally, entre otros, todo con el debido permiso de los propietarios. Ideal para descansar y dejarse llevar por los perfectos parajes y sus contrastes.",
    "i": "Las dunas de Quidico cuentan con infraestructura básica de acceso mediante caminos y senderos, además de espacios naturales destinados a actividades recreativas, deportivas y turísticas; su equipamiento es limitado para preservar el entorno y el valor ambiental del paisaje.",
    "s": "Ruka Kalfuko",
    "q": 0
  },
  {
    "c": "A-20",
    "n": "Laraquete",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Laraquete",
    "p": "e",
    "lat": -37.1674,
    "lon": -73.1853,
    "d": "Laraquete es un pequeño poblado turístico, considerado la puerta de entrada a la provincia de Arauco. Este pintoresco caserío, dividido por la carretera, es reconocido por su tradicional hospitalidad y por las famosas “palomitas Blancas”, mujeres del sector que ofrecen tortillas de rescoldo con mariscos. A pesar de su tamaño, en Laraquete se encuentran reconocidos restaurantes de comida típica, especializados en productos del mar, así como acogedores establecimientos hoteleros de estilo rural. Todo esto convierte a Laraquete en un lugar ideal para descansar y disfrutar de su extensa playa, el hermoso río que lo atraviesa y la tranquilidad que caracteriza",
    "i": "Laraquete dispone de infraestructura vial a través de la Ruta 160, servicios básicos como agua potable, alcantarillado y telecomunicaciones, además de equipamiento urbano que incluye establecimientos educacionales, un centro de salud, comercio local, infraestructura turística en su costanera y playa, y espacios comunitarios y deportivos para la población.",
    "s": "Restaurantes, alojamientos, hoteles, pub's, etc.",
    "q": 0,
    "f": "img/A-07.jpg",
    "fc": "Palafitos de Laraquete. Fotografía: Alejandro30Pardo, Wikimedia Commons (CC BY-SA 4.0)."
  },
  {
    "c": "A-23",
    "n": "Muelle Industrial Tubul",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Tubul y Raqui",
    "p": "e",
    "lat": -37.2268,
    "lon": -73.4356,
    "d": "Muelle de Tubul, estructura que representa una inversión de más de $6.000 millones y que beneficiará a 1.155 pescadores artesanales. El nuevo muelle cumple con las normas sanitarias validadas por Sernapesca, elevándose a categoría internacional, luego de que el antiguo muelle fuera destruido por el tsunami del 27 de febrero de 2010.\nLas obras contemplan un muelle para la descarga de la pesca artesanal, una explanada de respaldo donde se efectuarán las operaciones de control, pesaje y transferencia, una rampa de acceso a dicha explanada desde la playa para embarcaciones y vehículos, oficinas, baños; constituyendo en su conjunto una moderna caleta pesquera artesanal.",
    "i": "Cuenta con baños, estacionamientos, embarcaciones, oficinas, etc.",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-24",
    "n": "Museo",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Arauco y alrededores",
    "p": "r",
    "lat": -37.2452,
    "lon": -73.3195,
    "d": "Espacio cultural dedicado a preservar y difundir la historia de la comuna. Enfocado principalmente en rescatar el patrimonio histórico del territorio especialmente lo relacionado con el pueblo Mapuche en el periodo colonial.\nEn ello encontramos colecciones arqueológicas, fotografías antiguas y objetos relacionados con la comuna en los tiempos precolombinos.\nEste museo tiene una importancia pedagógica, siendo visitado por estudiantes, científicos y turistas interesados en la historia local.",
    "i": "El Museo de Arauco cuenta con salas de exposición permanente y temporal, espacios para actividades educativas y culturales, oficinas administrativas, servicios higiénicos, áreas de recepción y circulación para visitantes, además de infraestructura destinada a la conservación y difusión del patrimonio histórico y cultural de la comuna.",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-25",
    "n": "Palomitas Blancas de Laraquete",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Laraquete",
    "p": "r",
    "lat": -37.168,
    "lon": -73.1868,
    "d": "Colectivo femenino dedicado a la elaboración y venta de tortillas de rescoldo, patrimonio alimentario extendido a nivel nacional, cuya particularidad desde el punto de vista culinario es la incorporación de productos del mar a la tradicional tortilla. Los primeros antecedentes escritos que señalan la presencia de “venteras” en la puerta de entrada a la comuna de Arauco, datan de 1906. Época en que la estación de ferrocarriles era el lugar propicio para ofrecer tortillas a los pasajeros del ramal “Concepción a los ríos de Curanilahue”. En 2016, la agrupación de las Palomitas Blancas recibió de parte del Consejo Nacional de la Cultura y las Artes la declaración de Tesoros Humanos Vivos. Un reconocimiento a una costumbre cuyos orígenes se remontan hacia finales del siglo XIX y comienzos del XX, reconocimiento por la mantención y vigencia de un patrimonio alimentario, las tortillas de rescoldo, que incorporan productos del mar, aportando un sello local de inconfundible identidad; por la ejecución de una práctica culinaria donde se involucran las memorias familiares, regionales y nacionales; y por la persistencia de un oficio que, a través de la organización femenina y su capacidad de autogestión, se ha adaptado a los cambios en sus plazas de comercialización, el ramal ferroviario y la carretera.",
    "i": "No existe infraestructura",
    "s": "Servicio de alimentación",
    "q": 0
  },
  {
    "c": "A-28",
    "n": "Playa de Arauco",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Arauco y alrededores",
    "p": "e",
    "lat": -37.2361,
    "lon": -73.3163,
    "d": "Se caracteriza por sus arenas finas y la tranquilidad de sus aguas; ideal para descansar y disfrutar en familia. Se encuentra muy cercana al centro de la ciudad por lo que se puede llegar caminando o en vehículo, en menos de 15 minutos. Al llegar se observa su extensión, con al menos 3 a 4 kilómetros de largo, rodeada en algunos sectores por bosques de pino los que entregan una singularidad especial.",
    "i": "Posee baños públicos, restaurantes cerca, salvavidas en temporada estival, etc.",
    "s": "Restaurantes y tour operador Conexiones experiencias",
    "q": 0
  },
  {
    "c": "A-29",
    "n": "Playa de Laraquete",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Laraquete",
    "p": "e",
    "lat": -37.1701,
    "lon": -73.1937,
    "d": "La playa de Laraquete, ubicada en la Región del Biobío, ofrece un entorno tranquilo de arenas claras y mar calmo, ideal para el descanso, caminatas y pesca recreativa. Frente a ella se extiende una moderna costanera de más de 800 metros, con paseo peatonal, ciclovía, juegos, áreas verdes y miradores que realzan el paisaje costero. Este espacio combina naturaleza y urbanismo, convirtiéndose en uno de los principales atractivos turísticos del Golfo de Arauco, perfecto para disfrutar del mar en un ambiente seguro y familiar.",
    "i": "La playa de Laraquete cuenta con una amplia franja de arena, costanera equipada con áreas verdes, juegos infantiles, máquinas de ejercicio, ciclovías, multicanchas, skatepark, iluminación, mobiliario urbano, baños públicos, caleta de pescadores, restaurantes, zonas de descanso y espacios para actividades recreativas y turísticas.",
    "s": "Restaurantes, alojamientos, hoteles, pub's, etc.",
    "q": 0,
    "f": "img/A-12.jpg",
    "fc": "Playa de Laraquete al atardecer. Fotografía: AndreaHenriquezConcha, Wikimedia Commons (CC BY-SA 3.0)."
  },
  {
    "c": "A-32",
    "n": "Playa Trana",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Punta Lavapié y Rumena",
    "p": "a",
    "lat": -37.1622,
    "lon": -73.5755,
    "d": "Pequeño paraíso costero, encanta por su entorno natural el cual ofrece tranquilidad y belleza. Famosa por sus arenas blancas y finas, aguas claras y turquesas.\nAlberga una gran cantidad de especies nativas entre ellas El Churrete Costero (Cinclodes nigrofumosus) y el Chagual (Puya chilensis) especies endémicas de Chile.",
    "i": "No posee infraestructura",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-33",
    "n": "Plaza de Armas",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Arauco y alrededores",
    "p": "a",
    "lat": -37.2462,
    "lon": -73.318,
    "d": "Ubicada en el corazón de la ciudad de Arauco, en la región del Biobío, la Plaza de Armas es un espacio público lleno de historia y significado. Con una estructura rectangular rodeada de árboles frondosos y bancos, esta plaza es un lugar de encuentro para los habitantes locales y un punto de interés para los turistas que visitan la ciudad.",
    "i": "La plaza de Armas de Arauco, cuenta con servicios higiénicos, oficina de información turística, asientos, esculturas y juegos para niños. Los días miércoles Feria Mapuche, Jueves Feria Saludos y viernes Feria Campesina y Agrupación de Artesanos.",
    "s": "La plaza de Armas es un lugar visitado por todos quienes nos visitan, parada obligatoria tanto para vecinos y turistas. Posee infraestructura de planta adecuada.",
    "q": 0
  },
  {
    "c": "A-38",
    "n": "Santuario de la Naturaleza Desembocadura Río Carampangue - Humedal Arauco",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Arauco y alrededores",
    "p": "e",
    "lat": -37.2374,
    "lon": -73.3096,
    "d": "Humedal Arauco, ecosistema costero tipo marisma con un gran valor de biodiversidad. Se caracteriza por ser albergue de aves residentes, migratorias y endémicas. Entre ella encontramos al Siete Colores (Tachuris rubrigastra) ave residente y Rayador (Rynchops niger) ave migratoria desde Norte América.\nEstuario con alto valor turístico en fotografía, observación de aves y científico. Cuenta con dos miradores inclusivos, información del lugar y senderos que lo rodean.",
    "i": "Posee dos miradores, uno con mayor accesibilidad y el otro de una distancia más larga donde se puede observar de mayor manera la desembocadura. En ambos se puede ingresar solamente a pie.",
    "s": "No posee",
    "q": 0,
    "f": "img/A-15.jpg",
    "fc": "La Barra, sector de la desembocadura del río Carampangue. Fotografía: certek, Wikimedia Commons (CC BY-SA 3.0)."
  },
  {
    "c": "A-01",
    "n": "Caleta de Pescadores de Arauco",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Arauco y alrededores",
    "p": "e",
    "lat": -37.2413,
    "lon": -73.3143,
    "d": "La Caleta de Pescadores de Arauco se encuentra ubicada en la ciudad de Arauco, caracterizada por una larga franja de playas que contrasta con las zonas rurales del interior y un humedal asociado a la hoya del río Carampangue. Es reconocida como uno de los barrios antiguos de la ciudad, y junto a su entorno es conocido como “Barrio Pescadores”. Por estar en un sector urbano los pescadores tienen acceso a todos los servicios y cuenta con mejor conectividad que otras caletas de la comuna.",
    "i": null,
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-03",
    "n": "Caleta Punta Lavapié",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Punta Lavapié y Rumena",
    "p": "e",
    "lat": -37.1497,
    "lon": -73.5808,
    "d": "Caleta Punta Lavapié es una pintoresca localidad costera ubicada en el extremo sur del Golfo de Arauco, a aproximadamente 40 km de la ciudad de Arauco, en la Región del Biobío, Chile. Este destino combina belleza natural, tradición pesquera y una creciente oferta turística, convirtiéndose en un lugar ideal para quienes buscan una experiencia auténtica en la costa chilena. Desde la caleta, se puede apreciar una vista panorámica de todo el Golfo de Arauco, con sus características formaciones rocosas y acantilados que enmarcan un paisaje costero de gran valor escénico.",
    "i": "Carece de señalética, baños públicos, miradores.",
    "s": null,
    "q": 0
  },
  {
    "c": "A-05",
    "n": "Caleta Tubul",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Tubul y Raqui",
    "p": "e",
    "lat": -37.2305,
    "lon": -73.4449,
    "d": "Caleta Tubul es una pintoresca localidad costera ubicada a aproximadamente 18 km al suroeste de la ciudad de Arauco, en la Región del Biobío, Chile. Su nombre, que significa \"viento fuerte\" en mapudungun, refleja las condiciones climáticas de la zona. Esta caleta ha sido históricamente un centro de actividad pesquera artesanal y actualmente se está posicionando como un destino emergente en el turismo cultural y ecológico de la región.",
    "i": "Posee baños en la caleta",
    "s": "Restaurantes",
    "q": 0
  },
  {
    "c": "A-09",
    "n": "Cementerio La Cal",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Llico y La Cal",
    "p": "a",
    "lat": -37.2092,
    "lon": -73.5198,
    "d": "Cementerio rural ubicado en lugar privilegiado del paisaje y con acceso a la carretera. Predominan las tumbas de enrejado de madera que le otorga unidad al total y que corresponde a tipologías hoy desechadas.",
    "i": "No existe infraestructura",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-10",
    "n": "Cementerio Los Huapes",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Quidico, Yani y Lile",
    "p": "e",
    "lat": -37.3197,
    "lon": -73.568,
    "d": "El Cementerio Mapuche de Los Huape, también conocido como El tun de Los Huape, es un sitio ancestral ubicado en la localidad de Los Huape, en la comuna de Arauco, Región del Biobío, Chile. Este cementerio es un ejemplo representativo de la cosmovisión y prácticas funerarias del pueblo mapuche, y ha sido reconocido como Monumento Histórico Nacional desde el año 2011.",
    "i": "No existe infraestructura",
    "s": "No posee",
    "q": 0,
    "f": "img/R-05.jpg",
    "fc": "Cementerio de Los Huape. Fotografía: B.diaz.c, Wikimedia Commons (CC BY-SA 3.0)."
  },
  {
    "c": "A-12",
    "n": "Cerro Colo Colo",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Arauco y alrededores",
    "p": "e",
    "lat": -37.2489,
    "lon": -73.3274,
    "d": "El Cerro Colo Colo, ubicado en la ciudad de Arauco, es parte de la cordillera de la Costa. Destaca por su abundante vegetación que lo convierte en un importante espacio natural de la Provincia de Arauco, con una extensión de 47,56 hectáreas. Es esencial dentro de la cosmovisión Mapuche y en él se registran restos arqueológicos y se utiliza como centro ceremonial y religioso.\nEn sus faldeos Pedro de Valdivia fundó en 1552 el fuerte \"San Felipe de Arauco\" convirtiéndose en un espacio de disputa entre ambas culturas. Este cerro posee alto valor simbólico, pues representa el sincretismo cultural de la zona. Aquí la comunidad Mapuche realiza actividades relacionadas con sus prácticas rituales, para ello cuenta con un Rehue en torno al cual se celebran las principales ceremonias, destacando la del We Tripantu del solsticio de invierno. Además se ubica",
    "i": "El cerro no cuenta con infraestructura turística implementada como senderos demarcados, barandas, miradores construidos o señalética informativa. Nos encontramos en proceso.",
    "s": "El cerro es utilizado por la comunidad, normalmente se hacen actividades de clubs de bicicletas, grupos de scout, colegios, entre otros.",
    "q": 0,
    "f": "img/R-06.jpg",
    "fc": "Cerro Colo Colo. Fotografía: B.diaz.c, Wikimedia Commons (CC BY-SA 3.0)."
  },
  {
    "c": "A-15",
    "n": "Descanso Punta Lavapié",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Punta Lavapié y Rumena",
    "p": "r",
    "lat": -37.153,
    "lon": -73.577,
    "d": "Descripción Arquitectónica: Cementerio que aúna las condiciones de paisaje natural y paisaje construido por el hombre, en una frágil simbiosis difícil de mantener en el tiempo. Constituye, hoy día una tipología excepcional",
    "i": "No existe infraestructura",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-17",
    "n": "Faro Punta Lavapié",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Punta Lavapié y Rumena",
    "p": "a",
    "lat": -37.147,
    "lon": -73.5848,
    "d": "El Faro Punta Lavapié es una estructura emblemática ubicada en la caleta del mismo nombre, en la comuna de Arauco, Región del Biobío, Chile. Este faro ha sido un punto de referencia esencial para la navegación en el Golfo de Arauco, especialmente para la pesca artesanal y la seguridad marítima de la zona. Posee una vista total de golfo, lo que lo hace un lugar atractivo para visitantes y turistas.",
    "i": "Carece de señalética, senderos o pasamanos.",
    "s": "Lugar visitado por turistas y visitantes.",
    "q": 0
  },
  {
    "c": "A-21",
    "n": "Mirador Centinela",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Tubul y Raqui",
    "p": "e",
    "lat": -37.2879,
    "lon": -73.4575,
    "d": "Mirador natural, ofrece vistas al Santuario de la Naturaleza Humedal Tubul - Raqui y parte de la costa de nuestro territorio.\nConocido como zona de descanso en la ruta, con un valor de fotografía y relajación.",
    "i": "No existe infraestructura",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-22",
    "n": "Monolito elección del toqui Caupolicán",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Arauco y alrededores",
    "p": "r",
    "lat": -37.244,
    "lon": -73.315,
    "d": "Obra conmemorativa instalada en el año 1991, compuesta de piedra tosca con inscripción en bajorrelieve, que destaca la elección del toqui Caupolicán en la guerra de Arauco, en el lugar donde probó su fuerza física.",
    "i": "No existe infraestructura",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-26",
    "n": "Piedra Cruz",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Laraquete",
    "p": "e",
    "lat": -37.1669,
    "lon": -73.1774,
    "d": "Piedra de Característica única como su nombre lo dice, generar la figura de una cruz. Esto se debe a que presentan en su interior unas inclusiones carbonosas de distribución simétrica. Se trata de cuatro cristales prismáticos paralelos que, cortados en sección, forman una cruz característica. En nuestro país solamente la encontramos en la octava región junto al río La Cruz, cerca de Laraquete, localidad ubicada a 57 kilómetros al sur de Concepción y a 20 kilómetros al norte de Arauco. Único Sello de Origen de la región del Biobío.",
    "i": "No existe infraestructura",
    "s": "A través de esta piedra existen artesanos que logran promocionar sus servicios",
    "q": 0,
    "f": "img/R-11.jpg",
    "fc": "Artesanía en quiastolita (piedra cruz) de Laraquete. Fotografía: Mar del Sur, Wikimedia Commons (CC BY-SA 4.0)."
  },
  {
    "c": "A-27",
    "n": "Playa Curaquilla",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Arauco y alrededores",
    "p": "a",
    "lat": -37.2478,
    "lon": -73.3978,
    "d": "Balneario costero, de gran belleza natural ideal para quienes deseen relajarse o practicar deportes náuticos.\nPlaya con gran demanda turística por ser un lugar donde se practica Surf y Bodyboard. Cuenta con cabañas, quinchos y tinajas, panorama ideal para disfrutar en familia.\nPlaya con gran albergue de aves costeras, entre ellas el Pilpilén (Haematopus palliatus) ave residente del lugar, nidifica en la costa y con una gran importancia para este territorio.",
    "i": "No existe infraestructura",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-30",
    "n": "Playa Horcones, El Puno y Barco Barlovento",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Arauco y alrededores",
    "p": "a",
    "lat": -37.2219,
    "lon": -73.243,
    "d": "Playa rodeada de un ambiente tranquilo, es visitada por residentes de la zona y por fanáticos de la pesca deportiva o recreativa. Al igual tiene un gran interés fotográfico por la razón de un barco fantasma el cual lo hace famoso en interés visual.\nAlberga una gran cantidad de aves costeras sobre todo en épocas de nidificación (septiembre - diciembre), al ser una playa tranquila, es ideal para que ellas residan en este lugar.",
    "i": "Posee el barco Barlovento abandonado lo cual es un atractivo para los turistas, ya que la gran mayoría va a sacarse fotos",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-31",
    "n": "Playa Quidico Lile",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Quidico, Yani y Lile",
    "p": "a",
    "lat": -37.3722,
    "lon": -73.6268,
    "d": "Sitio costero con gran valor ecológico, paisajístico, cultural y deportes náuticos.\nPlaya de aguas claras, arenas finas y vientos frescos, no siempre es ideal para bañarse, pero sí para practicar deportes náuticos. Zona para disfrutar en familia y quienes buscan paz y aventura.\nEn ella residen diferentes aves como el Zarapito, Gaviota Dominicana, Colegial, entre otros y recordando que las costas de la provincia son parte del Corredor Azul de Cetáceos de América Latina.",
    "i": "No existe infraestructura",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-36",
    "n": "Río El Cajón - Piedra Cruz",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Laraquete",
    "p": "a",
    "lat": -37.17,
    "lon": -73.17,
    "d": "El “Río El Cajón” es un torrente que nace desde la vertiente occidental de la Cordillera de Nahuelbuta. Sus aguas recorren el cordón montañoso para salir a la llanura de Laraquete. A este río también se le denomina Cruces, porque en su lecho se encuentran las piedras en cuyo centro está dibujada una cruz de color negro, para pasar días de descanso al aire libre y en familia, compartiendo del baño, del descanso y de un rico picnic.",
    "i": "No existe infraestructura",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-37",
    "n": "Santuario de la Naturaleza - Humedal Tubul Raqui",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Tubul y Raqui",
    "p": "e",
    "lat": -37.247,
    "lon": -73.4676,
    "d": "El Humedal Tubul-Raqui es un valioso ecosistema costero situado en la comuna de Arauco, en la Región del Biobío, Chile. Con una superficie de aproximadamente 935 hectáreas, fue declarado Santuario de la Naturaleza en agosto de 2024, en reconocimiento a su notable relevancia ecológica, cultural y social. Este humedal destaca por sus paisajes únicos y su rica biodiversidad, albergando numerosas especies nativas, especialmente aves, lo que lo convierte en un lugar ideal para la observación de fauna, caminatas ecológicas y actividades de turismo sustentable.",
    "i": "Existe el mirador centinela cerca donde se pueden realizar avistamiento de aves.",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-39",
    "n": "Sendero Marihueñu",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Laraquete",
    "p": "e",
    "lat": -37.1583,
    "lon": -73.1812,
    "d": "Sendero ubicado en el cerro Andalicán de la localidad de Laraquete, su nombre deriva de la batalla de Marihueñu en 1954 hito histórico de la guerra de Arauco. Cuenta con un mirador donde se puede observar Arauco completo y el borde costero.",
    "i": "Mirador",
    "s": "No posee",
    "q": 0
  },
  {
    "c": "A-13",
    "n": "Circuito de turismo rural de Arauco",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Laraquete",
    "p": "r",
    "lat": -37.172,
    "lon": -73.18,
    "d": "Ruta turística lanzada en 2022 para rescatar la cultura e identidad local, con énfasis en las raíces campesinas, lafkenche y mapuche, que en su inicio agrupó a 10 emprendedores del mundo rural. En la temporada 2025 se promocionó un circuito de cuatro emprendimientos liderados por mujeres que comienza en Laraquete e incluye un taller de piedra cruz y el taller textil Witral Arauco, combinando gastronomía, artesanía, cultura mapuche y atractivos naturales.",
    "i": "Infraestructura propia de cada emprendimiento. Por catastrar.",
    "s": "Gastronomía, artesanía, talleres y experiencias guiadas ofrecidas por emprendimientos de la agricultura familiar campesina.",
    "o": "Radio Agricultura, 04-02-2022, «Lanzan ruta turística para rescatar el patrimonio cultural de la comuna de Arauco»; Diario El Sur, 25-01-2025.",
    "q": 1
  },
  {
    "c": "A-18",
    "n": "Feria y Festival de la Mesa de Artesanía de la Provincia de Arauco",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Laraquete",
    "p": "a",
    "lat": -37.17,
    "lon": -73.1905,
    "d": "Encuentro provincial de artesanos que se realiza en la Costanera de Laraquete y abre el Mes de la Artesanía en la Región del Biobío (domingo 2 de noviembre de 2025, de 12:00 a 20:00 horas). Reúne oficios artesanales de las siete comunas de la provincia, entre ellos la piedra cruz, el textil y la cestería.",
    "i": "Costanera de Laraquete (ficha A-08).",
    "s": "Venta de artesanía y actividades culturales durante el evento.",
    "o": "Ministerio de las Culturas, las Artes y el Patrimonio, «Mes de la Artesanía en el Biobío» (2025).",
    "q": 1
  },
  {
    "c": "A-19",
    "n": "Fiesta Araucana / Semana de Arauco",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Arauco y alrededores",
    "p": "r",
    "lat": -37.243,
    "lon": -73.318,
    "d": "Celebración comunal de verano que convoca a las organizaciones de la comuna en torno a la Semana de Arauco. En 2025 se realizó entre el 7 y el 16 de febrero, con actividades entre el sector Media Luna de Arauco y la Costanera de Laraquete. Incluye espectáculos artísticos, gastronomía y artesanía, y es una de las principales instancias de movilización de visitantes en temporada estival.",
    "i": "Uso de espacios públicos (Media Luna de Arauco, Costanera de Laraquete, playa y plaza).",
    "s": "Gastronomía, artesanía y espectáculos durante el evento.",
    "o": "Diario El Sur, 04-02-2025, «Destacan impacto turístico y masiva asistencia en fiestas costumbristas»; blog Our Biobío (2010).",
    "q": 1
  },
  {
    "c": "A-40",
    "n": "Talleres y venta de artesanía en piedra cruz de Laraquete",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Laraquete",
    "p": "a",
    "lat": -37.1665,
    "lon": -73.186,
    "d": "Laraquete es conocido por sus tiendas y talleres artesanales que elaboran figuras, anillos, collares, llaveros y colgantes con piezas de quiastolita, localmente llamadas «piedras cruces», que se recolectan en el lecho del río El Cajón o Cruces (fichas A-36 y A-26). La actividad está asociada a la leyenda local que atribuye las cruces a las almas de los indígenas caídos en la Guerra de Arauco. Algunos talleres ofrecen experiencias en que el visitante recolecta piedras en el río y elabora su propio recuerdo en el taller.",
    "i": "Locales comerciales y talleres en Laraquete. Por catastrar su número y ubicación.",
    "s": "Venta de artesanía y experiencias guiadas de recolección y lapidado ofrecidas por emprendedoras locales.",
    "o": "Wikipedia (es), «Arauco (Chile)»; Diario El Sur, 25-01-2025 (circuito de turismo rural de Arauco); es-academic, «Laraquete».",
    "q": 1,
    "f": "img/P-04.jpg",
    "fc": "Artesanía en piedra cruz, Laraquete. Fotografía: Romigraphy, Wikimedia Commons (CC BY-SA 3.0)."
  },
  {
    "c": "A-07",
    "n": "Carampangue – Pueblo Viejo y confluencia de los ríos Conumo y Carampangue",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Carampangue y Ramadillas",
    "p": "a",
    "lat": -37.25,
    "lon": -73.233,
    "d": "Localidad situada en el acceso a Arauco desde la Ruta 160, a unos 50 km al sur de Concepción, colindante con la ciudad de Arauco y con Ramadillas. La carretera la divide en dos sectores, conocidos por los habitantes como Carampangue Viejo y Carampangue Nuevo; junto con Conumo, La Meseta, Chillancito y Pichilo reúne cerca de 6.000 habitantes. Cuenta con comercio local, parroquia y servicios básicos.\nSu interés turístico es principalmente histórico: algunas fuentes sitúan en la confluencia de los ríos Conumo y Carampangue el emplazamiento del fuerte español «San Felipe de Arauco», fundado por Pedro de Valdivia en 1552, antecedente de la actual ciudad de Arauco, que en 1590 fue trasladada hacia la costa.",
    "i": "Sin infraestructura turística específica identificada (señalética interpretativa, miradores o puntos de información).",
    "s": "Comercio local y alojamiento sobre la Ruta 160 (se registra al menos un hotel en Carampangue). Por catastrar.",
    "o": "EcuRed, «Arauco (Chile)»; Wikipedia, «Carampangue» y «Arauco, Chile»; Consejo de Monumentos Nacionales, ficha «Cerro Colo Colo» (2024).",
    "q": 1
  },
  {
    "c": "A-08",
    "n": "Casa patronal del ex fundo Llico",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Llico y La Cal",
    "p": "r",
    "lat": -37.196,
    "lon": -73.562,
    "d": "Inmueble ubicado en la Costanera de Llico, correspondiente a la casa del antiguo fundo Llico, que tuvo cerca de 600 hectáreas. Fue construida entre 1920 y 1930 por Filidor Gaete y conserva el volumen simple de bodega o granero propio de la arquitectura rural de la época. Complementa la oferta de Caleta Llico (ficha A-02) como testimonio de la historia agraria del sector.",
    "i": "Por verificar en terreno su estado, propiedad y posibilidad de visita.",
    "s": "Sin servicios turísticos identificados.",
    "o": "Blog Our Biobío (2010), inventario de patrimonio de la comuna de Arauco.",
    "q": 1
  },
  {
    "c": "A-34",
    "n": "Ramadillas y patrimonio ferroviario del ramal Concepción–Curanilahue",
    "t": "Atractivo",
    "k": "Cultural",
    "z": "Carampangue y Ramadillas",
    "p": "a",
    "lat": -37.305,
    "lon": -73.258,
    "d": "Ramadillas es una localidad de la comuna situada junto a la Ruta 160, en el límite con Carampangue. Forma parte del corredor histórico del ferrocarril que unía Concepción con Curanilahue a lo largo de la cuenca carbonífera del golfo de Arauco, con estaciones en la comuna como Laraquete y Horcones. Se propone como recurso de interés para un eventual circuito de patrimonio ferroviario y minero que conecte con la oferta de Lota y Coronel.",
    "i": "Por verificar el estado actual de estaciones, andenes, puentes y otras obras ferroviarias en la comuna.",
    "s": "Sin servicios turísticos identificados.",
    "o": "Wikipedia (es), «Arauco (Chile)» y «Laraquete (estación)»; Santa-Cruz, J. C. (2018), «Gestión del patrimonio carbonífero en contextos recesivos», EURE 44(132).",
    "q": 1,
    "f": "img/P-07.jpg",
    "fc": "Tren turístico a Laraquete cruzando los bosques de Chivilingo (comuna de Lota), en el ramal hacia Arauco. Fotografía: Sebastián Betancourt, Wikimedia Commons (CC BY 2.0)."
  },
  {
    "c": "A-35",
    "n": "Río Carampangue (curso medio y riberas)",
    "t": "Atractivo",
    "k": "Natural",
    "z": "Carampangue y Ramadillas",
    "p": "r",
    "lat": -37.265,
    "lon": -73.255,
    "d": "Principal cuenca hidrográfica de la comuna. El río nace en la parte alta de la cordillera de Nahuelbuta y corre en dirección sureste–noroeste hasta desembocar en las proximidades de la ciudad de Arauco, donde forma la laguna litoral y el humedal protegido como Santuario de la Naturaleza (ficha A-38). Su curso medio, entre Ramadillas, Carampangue y Conumo, presenta potencial para actividades de baja intensidad como paseos ribereños, observación de flora y fauna, pesca recreativa y kayak.",
    "i": "Sin infraestructura turística identificada en el curso medio.",
    "s": "Sin servicios turísticos identificados.",
    "o": "EcuRed, «Arauco (Chile)»; Wikipedia, «Carampangue River».",
    "q": 1
  }
];

export const ATRACTIVOS_ARAUCO_GEOJSON: GeoJSON.FeatureCollection<
  GeoJSON.Point,
  AtractivoProperties
> = {
  type: 'FeatureCollection',
  features: ATRACTIVOS_ARAUCO_RAW.map((item) => ({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [item.lon, item.lat],
    },
    properties: {
      codigo: item.c,
      nombre: item.n,
      categoria: item.k,
      sector: item.z,
      origen: item.q ? 'Propuesta del equipo técnico (por validar)' : 'Catastro municipal 2026',
      ubicacion: ATRACTIVO_PRECISION_LABELS[item.p] ?? 'Referencial',
      descripcion: item.d || '',
      infraestructura: item.i || 'Sin información en el catastro',
      servicios: item.s || 'Sin información en el catastro',
      ...(item.o ? { fuentes: item.o } : {}),
      es_propuesta: Boolean(item.q),
      ...(item.f ? { foto: item.f } : {}),
      ...(item.fc ? { foto_credito: item.fc } : {}),
    },
  })),
};

export function renderAtractivoFichaPopupHtml(
  p: AtractivoProperties,
  lat: number,
  lng: number
): string {
  const catColor = ATRACTIVO_COLORS[p.categoria] ?? '#2E8B57';
  const renderSection = (title: string, text: string | undefined) => {
    const clean = (text ?? '').trim();
    const body =
      clean && clean !== 'Sin información en el catastro'
        ? esc(clean).replace(/\n/g, '<br>')
        : '<em>Sin información en el catastro</em>';
    return `<h3>${esc(title)}</h3><p>${body}</p>`;
  };

  const photoHtml = p.foto
    ? `<figure class="af-fig">
        <img src="/${esc(p.foto)}" alt="${esc(p.nombre)}" onerror="this.style.display='none'" />
        ${p.foto_credito ? `<figcaption>📷 ${esc(p.foto_credito)}</figcaption>` : ''}
      </figure>`
    : `<div class="af-nofoto">Sin fotografía de libre uso disponible</div>`;

  return `<div class="af-card">
    <header class="af-head">
      <div class="af-code">
        <span>${esc(p.codigo)} · Atractivo turístico</span>
        <span class="af-cat" style="background:${catColor}">${esc(p.categoria)}</span>
        ${p.es_propuesta ? '<span class="af-prop">PROPUESTA</span>' : ''}
      </div>
      <h2>${esc(p.nombre)}</h2>
    </header>
    <div class="af-body">
      ${photoHtml}
      <table class="af-meta">
        <tr><td>Sector</td><td>${esc(p.sector)}</td></tr>
        <tr><td>Origen</td><td>${esc(p.origen)}</td></tr>
        <tr><td>Ubicación</td><td>${esc(p.ubicacion)}</td></tr>
      </table>
      ${renderSection('Descripción', p.descripcion)}
      ${renderSection('Infraestructura', p.infraestructura)}
      ${renderSection('Servicios turísticos', p.servicios)}
      ${p.es_propuesta && p.fuentes ? renderSection('Fuentes consultadas', p.fuentes) : ''}
      <div class="af-links">
        <a href="${gmapsUrl({ lat, lng })}" target="_blank" rel="noopener noreferrer">Ver ubicación en Google Maps →</a>
      </div>
    </div>
  </div>`;
}
