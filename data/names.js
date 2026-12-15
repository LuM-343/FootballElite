/* ===== NOMBRES ===== */
const NAME_LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NA=s=>s.split(',');
const NAME_REGION= {
  'España':'es',
  'Inglaterra':'en','Escocia':'en',
  'Italia':'it',
  'Alemania':'de',
  'Francia':'fr',
  'Portugal':'pt',
  'Países Bajos':'nl',
  'Argentina':'ar',
  'Brasil':'br',
  'Uruguay':'sa','Chile':'sa','Colombia':'sa','Ecuador':'sa','Paraguay':'sa','Perú':'sa','Bolivia':'sa','Venezuela':'sa',
  'Guatemala':'ca','Honduras':'ca','El Salvador':'ca','Nicaragua':'ca','Costa Rica':'ca','Panamá':'ca',
  'Bélgica':'be',
  'Turquía':'tr'
};
const NAME_POOLS= {
  es:NA('García,Fernández,López,Martínez,Sánchez,Pérez,Gómez,Ruiz,Díaz,Hernández,Álvarez,Romero,Navarro,Torres,Domínguez,Gil,Serrano,Blanco,Molina,Ortega,Delgado,Castro,Ramos,Vega,Suárez,Moreno,Muñoz,Alonso,Gutiérrez,Rodríguez,Marín,Sanz,Iglesias,Medina,Garrido,Cortés,Castillo,Santos,Lozano,Guerrero,Cano,Prieto,Méndez,Cruz,Calvo,Gallego,Vidal,León,Herrera,Márquez,Peña,Flores,Cabrera,Campos,Rubio,Núñez,Reyes,Caballero,Nieto,Aguilar,Pascual,Herrero,Montero,Lorenzo,Hidalgo,Giménez,Ibáñez,Ferrer,Durán,Santiago,Benítez,Vargas,Mora,Vicente,Arias,Carmona,Crespo,Román,Pastor,Soto'),
  en:NA('Smith,Taylor,Walker,Wright,Johnson,Evans,Hughes,Bennett,Foster,Carter,Hall,Cooper,Bailey,Reid,Murray,Fletcher,Harrison,Palmer,Dixon,Barnes,Webb,Shaw,Grant,Mills,Brown,Wilson,Davies,Robinson,Thompson,White,Jackson,Clarke,Patel,Lewis,Young,Anderson,Scott,Green,Baker,Hill,Adams,Campbell,Mitchell,Roberts,Turner,Phillips,Parker,Edwards,Collins,Stewart,Morris,Murphy,Cook,Rogers,Morgan,Bell,Ward,Cox,Gray,James,Watson,Kelly,Price,Wood,Harris,Martin,Clark,Ross,Hunter,Kerr,Baird,Simpson,Gibson,Marshall,Ferguson,McLean,Fraser,Cameron,MacDonald,Henderson'),
  it:NA('Rossi,Bianchi,Ferrari,Russo,Esposito,Romano,Colombo,Ricci,Marino,Greco,Bruno,Gallo,Conti,De Luca,Giordano,Mancini,Rizzo,Lombardi,Moretti,Barbieri,Fontana,Santoro,Leone,Villa,Serra,Longo,Farina,Martinelli,De Santis,Marini,Caruso,Ferrara,Galli,Martini,Rinaldi,Sala,Bellini,Vitale,Genovese,Cattaneo,Pellegrini,Palumbo,Sanna,Fabbri,Parisi,Conte,Grassi,Valentini,Messina,De Angelis,Amato,Silvestri,Monti,Marchetti,Testa,Ferretti,Bernardi,Caputo,Coppola,Piras,Rizzi,Carbone,Pagano,Fiore,Gentile,Landi,Loi,Lupo,Masi,Mazza,Neri,Palmieri,Pellegrino,Pugliese,Riva,Rocco,Rossetti,Ruggiero,Sarti,Torre'),
  de:NA('Müller,Schmidt,Schneider,Fischer,Weber,Meyer,Wagner,Becker,Hoffmann,Schulz,Koch,Richter,Klein,Wolf,Neumann,Schwarz,Zimmermann,Braun,Krüger,Lange,Werner,Krause,Lehmann,Vogel,König,Huber,Kaiser,Fuchs,Peters,Lang,Scholz,Möller,Weiß,Jung,Hahn,Schubert,Friedrich,Keller,Günther,Frank,Berger,Winkler,Roth,Beck,Lorenz,Baumann,Franke,Albrecht,Schuster,Simon,Ludwig,Böhm,Winter,Kraus,Martin,Schumacher,Krämer,Vogt,Stein,Jäger,Otto,Sommer,Groß,Seidel,Heinrich,Brandt,Haas,Schreiber,Graf,Schulte,Dietrich,Ziegler,Kuhn,Kühn,Pohl,Engel,Horn,Busch,Bergmann,Thomas'),
  fr:NA('Martin,Bernard,Dubois,Thomas,Robert,Richard,Petit,Durand,Leroy,Moreau,Simon,Laurent,Lefebvre,Michel,David,Bertrand,Roux,Vincent,Fournier,Morel,Girard,André,Mercier,Blanc,Guerin,Boyer,Garnier,Chevalier,François,Legrand,Gauthier,Garcia,Perrin,Robin,Clément,Morin,Nicolas,Henry,Roussel,Mathieu,Gautier,Masson,Marchand,Duval,Denis,Dumont,Marie,Lemaire,Noel,Meyer,Dufour,Meunier,Brun,Blanchard,Giraud,Joly,Rivière,Lucas,Brunet,Gaillard,Barbier,Arnaud,Martinez,Gerard,Roche,Renard,Schmitt,Roy,Leroux,Colin,Vidal,Caron,Picard,Roger,Fabre,Aubert,Lemoine,Renaud,Dumas,Lacroix,Olivier'),
  pt:NA('Silva,Santos,Ferreira,Pereira,Oliveira,Costa,Rodrigues,Martins,Jesus,Sousa,Fernandes,Gonçalves,Gomes,Lopes,Marques,Alves,Almeida,Ribeiro,Pinto,Carvalho,Teixeira,Moreira,Correia,Mendes,Nunes,Soares,Vieira,Monteiro,Cardoso,Rocha,Neves,Coelho,Cruz,Cunha,Pires,Ramos,Reis,Simões,Antunes,Matos,Fonseca,Machado,Araújo,Tavares,Barbosa,Freitas,Amaral,Borges,Gameiro,Leal,Lourenço,Mota,Nogueira,Paiva,Queirós,Salgado,Serra,Torres,Valente,Vaz,Abreu,Andrade,Baptista,Barros,Bastos,Batista,Braga,Brito,Cabral,Caetano,Camargo,Campos,Carneiro,Castro,Cordeiro,Coutinho,Dias,Duarte,Esteves,Faria'),
  nl:NA('De Jong,Van Dijk,Bakker,Visser,Smit,Meijer,De Boer,Mulder,Bos,Vos,Peters,Hendriks,Dekker,Brouwer,De Groot,Bosman,Kok,Jacobs,Jansen,Maas,Veen,Hoek,Prins,Willems,Van den Berg,Van Leeuwen,Van der Meer,Van der Linden,Van Dam,De Vries,De Wit,De Graaf,De Haan,De Bruin,Van der Wal,Van der Heijden,Van der Velde,Van den Broek,Van der Ven,Van der Laan,Van der Steen,Van der Poel,Van der Weijden,Van der Zee,Van der Werf,Van der Zwaan,Van der Horst,Van der Kolk,Van der Meij,Van der Ploeg,Van der Sande,Van der Velden,Van der Woude,Van Doorn,Van Essen,Van Gelder,Van der Hoeven,Van der Kooij,Van der Lei,Van der Maat,Bakkers,Boersma,Dijkstra,Doornbos,Evers,Gerritsen,Hoogland,Koster,Kuipers,Molenaar,Nijhof,Oosterhuis,Rietveld,Schouten,Sluiter,Terpstra,Timmermans,Veenstra,Verhoeven,Wijnands'),
  ar:NA('García,Fernández,López,Martínez,Sánchez,Pérez,Gómez,Ruiz,Díaz,Hernández,Álvarez,Romero,Navarro,Torres,Domínguez,Gil,Serrano,Blanco,Molina,Ortega,Delgado,Castro,Ramos,Vega,Suárez,Moreno,Muñoz,Alonso,Gutiérrez,Rodríguez,Bianchi,Rossi,Ferrari,Sosa,Acosta,Aguirre,Peralta,Ledesma,Paredes,Rojas,Villalba,Correa,Montiel,Funes,Barrios,Luna,Quiroga,Ojeda,Cáceres,Godoy,Insúa,Ibarra,Ponce,Varela,Almada,Arrieta,Busto,Carrizo,Cejas,Chávez,Córdoba,Coronel,Escudero,Farías,Ferreyra,Fretes,Gaitán,Garay,Iriarte,Leguizamón,Maidana,Márquez,Ocampo,Orellana,Páez,Paz,Quinteros,Ríos,Salvatierra,Sarmiento'),
  br:NA('Silva,Santos,Ferreira,Pereira,Oliveira,Costa,Rodrigues,Martins,Jesus,Sousa,Fernandes,Gonçalves,Gomes,Lopes,Marques,Alves,Almeida,Ribeiro,Pinto,Carvalho,Teixeira,Moreira,Correia,Mendes,Nunes,Soares,Vieira,Monteiro,Cardoso,Rocha,Andrade,Baptista,Barros,Bastos,Batista,Braga,Brito,Cabral,Caetano,Camargo,Campos,Carneiro,Castro,Cordeiro,Coutinho,Dias,Duarte,Esteves,Faria,Figueiredo,Guimarães,Leal,Lobo,Macedo,Magalhães,Maia,Mota,Paiva,Peixoto,Queiroz,Reis,Sales,Serra,Silveira,Simões,Valente,Vaz,Abreu,Aguiar,Alencar,Amorim,Antunes,Azevedo,Bento,Bezerra,Bonfim,Brandão,Brasil,Bueno,Caldeira'),
  sa:NA('García,Fernández,López,Martínez,Sánchez,Pérez,Gómez,Ruiz,Díaz,Hernández,Álvarez,Romero,Navarro,Torres,Domínguez,Gil,Serrano,Blanco,Molina,Ortega,Delgado,Castro,Ramos,Vega,Suárez,Moreno,Muñoz,Alonso,Gutiérrez,Rodríguez,Quispe,Huamán,Mamani,Condori,Choque,Cárdenas,Valencia,Quintero,Cuesta,Mosquera,Caicedo,Estupiñán,Arce,Gamarra,Cardozo,Bentancur,Lemos,Zapata,Palacios,Velasco,Araya,Contreras,Sepúlveda,Valdés,Vergara,Bravo,Rojas,Cáceres,Godoy,Ibarra,Paredes,Villalba,Correa,Montiel,Funes,Barrios,Luna,Quiroga,Ojeda,Ponce,Varela,Almada,Arrieta,Carrizo,Chávez,Córdoba,Coronel,Escudero,Farías,Ferreyra'),
  ca:NA('García,Fernández,López,Martínez,Sánchez,Pérez,Gómez,Ruiz,Díaz,Hernández,Álvarez,Romero,Navarro,Torres,Domínguez,Gil,Serrano,Blanco,Molina,Ortega,Delgado,Castro,Ramos,Vega,Suárez,Moreno,Muñoz,Alonso,Gutiérrez,Rodríguez,Mejía,Orellana,Escobar,Figueroa,Bonilla,Zelaya,Padilla,Membreño,Córdoba,Salazar,Murillo,Solano,Jiménez,Valverde,Chacón,Umaña,Quesada,Alfaro,Cordero,Segura,Ramírez,Arévalo,Barahona,Bueso,Cárcamo,Discua,Fúnez,Galeano,Guifarro,Lagos,Maradiaga,Nolasco,Pineda,Portillo,Sabillón,Turcios,Varela,Zepeda,Aguilar,Flores,Castillo,Reyes,Cruz,Campos,Rivas,Amaya,Banegas,Cálix,Matamoros,Ochoa'),
  be:NA('Peeters,Janssens,Maes,Jacobs,Mertens,Willems,Claes,Goossens,Wouters,De Smet,Vermeulen,Pauwels,Aerts,Hermans,Van den Broeck,De Clercq,Van Damme,De Vos,Dubois,Lambert,Dupont,Martin,Simon,Laurent,Leclercq,Denis,Renard,Van Hoof,Van Acker,Van de Velde,De Backer,De Meyer,De Witte,De Ridder,Van Hecke,Van den Bossche,De Pauw,De Saedeleer,De Schrijver,De Winter,Van der Linden,Van der Stappen,Van Eetvelde,Van Gils,Van Loon,Van Nuffel,Van Parijs,Van Rompaey,Van Vossel,Verhoeven,Verlinden,Verstraete,Wauters,Wevers,Baert,Bogaerts,Cools,Coppens,De Coninck,De Corte,De Craene,De Keyser,De Landtsheer,De Moor,De Mulder,De Ryck,De Sutter,De Waele,Dierckx,Heylen,Lenaerts,Michiels,Nys,Roels,Segers,Smets,Van den Abbeele,Van der Elst,Van Gestel,Vandenberghe'),
  tr:NA('Yılmaz,Kaya,Demir,Şahin,Çelik,Yıldız,Yıldırım,Öztürk,Aydın,Özdemir,Arslan,Doğan,Kılıç,Aslan,Çetin,Kara,Koç,Kurt,Özkan,Şimşek,Polat,Özcan,Korkmaz,Çakır,Erdoğan,Yavuz,Güneş,Bulut,Aksoy,Türk,Uysal,Acar,Tekin,Ateş,Yalçın,Bozkurt,Duman,Kaplan,Taş,Ünal,Aydemir,Sarı,Avcı,Bal,Başar,Bayram,Coşkun,Çiftçi,Demirci,Ekinci,Erdem,Ergün,Güler,Gümüş,Işık,Karaca,Keskin,Kocaman,Küçük,Mutlu,Özer,Öztaş,Sağlam,Solak,Sönmez,Şen,Tanrıverdi,Toprak,Tunç,Uçar,Ulusoy,Ünsal,Yalçınkaya,Yaman,Yüksel,Zengin,Aktaş,Altın,Arı,Aygün'),
  xx:NA('Diallo,Traoré,Okafor,Mensah,Nakamura,Kim,Hassan,Mbaye,Camara,Eriksen,Larsen,Jensen,Nielsen,Hansen,Pedersen,Andersen,Christensen,Lund,Berg,Dahl,Ali,Ahmed,Mohamed,Ibrahim,Osei,Boateng,Owusu,Adeyemi,Okonkwo,Nwosu,Silva,Santos,Rossi,Müller,Smith,Johnson,Martin,García,López,Fernández,Sánchez,Pereira,Costa,Novak,Kovač,Horvat,Petrov,Ivanov,Popov,Dimitrov,Jovanović,Petrović,Marković,Ivić,Karić,Haddad,Mansour,Karim,Farah,Abdi,Aden,Yusuf,Omar,Bello,Musa,Sani,Garba,Toure,Kone,Keita,Diarra,Sissoko,Cissé,Fofana,Diop,Ndiaye,Sow,Fall,Bah,Barry,Conté,Sy')
};
const NAME_COUNTRIES=Object.keys(NAME_REGION);
const nameRegion=c=>NAME_REGION[c]||'xx';
const NAME_MAP=new Map(),NAME_RESERVED=new Set();
let NAME_SEQ=0;
const nameCandidate=(t,j,salt)=> {
  const pool=NAME_POOLS[t.nr||nameRegion(t.c)]||NAME_POOLS.xx,n=pool.length,L=NAME_LETTERS.length,size=n*L;
  if(salt<size) {
    const idx=((salt*7919+(t.ni??t.id)*17+j*104729)%size+size)%size;
    return NAME_LETTERS[Math.floor(idx/n)]+'. '+pool[idx%n]
  }
  const k=salt-size;let a=k%n,b=Math.floor(k/n)%n;
  if(a===b)b=(b+1)%n;
  const c=Math.floor(k/(n*n))%L;
  return NAME_LETTERS[c]+'. '+pool[a]+' '+pool[b]
};
function initTeamNames(T) {
  const groups= {};
  T.forEach(t=> {
    const r=nameRegion(t.c);
    (groups[r]||(groups[r]=[])).push(t.id);
    t.nr=r;
    t.ni=groups[r].length-1
  });
  T.forEach(t=> {
    const ts=new Set();
    for(let j=0;j<17;j++) {
      let salt=0,name,sn;
      do{name=nameCandidate(t,j,salt++);sn=name.slice(name.indexOf('. ')+2)}while(NAME_RESERVED.has(name)||ts.has(sn));
      ts.add(sn);
      NAME_RESERVED.add(name);
      NAME_MAP.set(t.id+':'+j,name)
    }
  })
}
const teamName=(t,j)=> {
  const k=t.id+':'+j;
  if(NAME_MAP.has(k))return NAME_MAP.get(k);
  let salt=0,name;
  do{name=nameCandidate(t,j,salt++)}while(NAME_RESERVED.has(name));
  NAME_RESERVED.add(name);
  NAME_MAP.set(k,name);
  return name
};
const newPlayerName=(country,used)=> {
  const pool=NAME_POOLS[nameRegion(country)]||NAME_POOLS.xx,n=pool.length,L=NAME_LETTERS.length,size=n*L;
  for(let i=0;i<400;i++) {
    const salt=((Math.random()*size)|0),idx=((salt*7919+((used.size+NAME_SEQ++)*104729))%size+size)%size;
    const name=NAME_LETTERS[Math.floor(idx/n)]+'. '+pool[idx%n];
    if(!used.has(name))return name
  }
  for(let i=0;i<1000;i++) {
    const a=(Math.random()*n)|0;let b=(Math.random()*n)|0;
    if(a===b)b=(b+1)%n;
    const c=(Math.random()*L)|0,name=NAME_LETTERS[c]+'. '+pool[a]+' '+pool[b];
    if(!used.has(name))return name
  }
  return 'X. '+pool[0]+' '+(++NAME_SEQ)
};
