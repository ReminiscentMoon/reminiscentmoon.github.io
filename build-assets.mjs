// Run "node build-assets.mjs" after editing the catalog. Pages are plain HTML for GitHub Pages.
import {readFileSync,writeFileSync} from 'node:fs';
const catalog = [
  ['rescue-truck','Beach Rescue Truck','Vehicles',2220,1240,'59,991','3.59 m wheelbase',
   'A red rescue pickup with a roof lightbar, bed rack and white side stripe. The four wheels and brake assemblies are separate from the body.'],
  ['rescue-boat','Rescue Boat','Watercraft',2304,1074,'34,984','4.526 m long · 2.199 m wide',
   'An inflatable rescue boat with a tiller-steered outboard. Three-strand lifelines run along the tubes, leaving the deck open ahead of the padded seat locker.'],
  ['jet-ski','Jet Ski','Watercraft',2184,1360,'19,068','3.076 m long · 1.130 m wide',
   'A two-seat personal watercraft with a yellow deck and cream hull. A charcoal vinyl saddle, stitched seams and teal side graphics pick out the contours of the body.'],
  ['lifebuoy','Lifebuoy','Rescue equipment',1600,1600,'2,992','760 mm ring diameter',
   'Four riveted keepers hold the grab line clear of the orange and cream shell. The rope brings the overall width to 889 mm.'],
  ['marine-radio','Marine Radio','Electronics',1820,1056,'7,520','328 × 242 × 111 mm',
   'A compact VHF radio on a folded mounting bracket. A coiled lead connects the separate hand microphone to the front panel, where two dials sit beside the recessed display and speaker grille.'],
  ['lifeguard-chair','Lifeguard Chair','Rescue equipment',1440,1776,'5,564','2.376 m tall',
   'A timber lookout with a six-tread ladder, foot platform and red slatted seat. Crossed braces support the back of the frame.'],
  ['beach-umbrella','Beach Umbrella','Beach furniture',1840,1616,'9,404','2.505 m wide · 2.364 m tall',
   'Eight stitched red and cream panels form a scalloped canopy. Ash ribs support the fabric above a bronze sand socket.'],
  ['lounge-chair','Lounge Chair','Beach furniture',1920,1360,'5,276','1.637 m long · 663 mm wide',
   'A reclining lounger with 22 curved slats, a tubular metal frame and capped feet.'],
  ['red-cooler','Red Cooler','Beach accessories',1728,1272,'3,860','486 × 401 × 398 mm',
   'A compact ice chest with a cream lid, side handles and a front latch. The cooler is shown closed.'],
  ['surfboard','Surfboard','Water sports',1130,2260,'4,456','1.942 m long · 516 mm wide',
   'A yellow surfboard with a palm graphic, tail pad and fins. The pivot sits at the tail for upright placement.'],
  ['changing-room','Changing Room','Beach facilities',1512,2048,'6,236','1.260 m wide · 2.381 m tall',
   'A single changing booth with weathered white boarding, a blue door and a painted hanger symbol.'],
  ['outdoor-shower','Outdoor Shower','Beach facilities',1416,1552,'7,542','1.376 × 1.250 m footprint',
   'An open timber rinse station with a raised shower head and a drain set into the slatted deck.'],
  ['canvas-tent','Canvas Tent','Beach facilities',2048,1336,'14,460','4.049 m wide · 2.496 m tall',
   'An open canvas shelter on a low timber deck. The draped fly extends over the entrance between the front posts.'],
  ['first-aid-cabinet','First Aid Cabinet','First aid',1720,1600,'2,980','448 × 536 mm closed front',
   'A wall cabinet with a green door and white cross. Open shelves hold bandages, bottles and other first aid supplies.'],
  ['field-cot','Field Cot','First aid',2020,1150,'5,000','1.974 m long · 780 mm wide',
   'A folding cot with a linen pillow and a striped blanket folded at the foot of the bed.'],
  ['field-table','Field Table','First aid',2048,1256,'4,984','1.840 × 0.680 m tabletop',
   'A painted pine treatment table with a shallow enamel tray and a stainless steel dressing bowl.'],
  ['bare-stone-pile','Stone Pile','Coastal terrain',1600,1100,'14,224',null,
   'Fourteen interlocking rocks with fractured edges and lichen on the exposed faces. This version leaves the seams clear for custom planting.'],
  ['beach-flower','Beach Flower','Vegetation',1680,1240,'1,938','0.78 × 0.60 m footprint',
   'Purple flowers and closed buds rise above a low clump of broad blue-green leaves.'],
  ['beach-runner','Beach Runner','Vegetation',1728,992,'1,780','0.93 × 0.65 m footprint',
   'A creeping beach plant with two trailing stems and smaller shoots rooting in the sand.'],
  ['beach-shrub','Beach Shrub','Vegetation',1670,974,'3,051',null,
   'Wind-shaped branches spread close to the ground beneath a canopy of small green leaves.'],
  ['sea-oats','Dune Grass (Sea Oats)','Vegetation',1920,1080,'1,477',null,
   'Plant a single clump of sea oats anywhere along the beach. This standalone prefab has a ground-level pivot, three LODs and no rocks or collider.'],
  ['volleyball-net','Beach Volleyball Net','Beach sports',2304,1320,'6,484','4.33 m between posts',
   'Yellow tape frames eight rows of dark cord. Guy lines run from each timber post to anchors in the sand.'],
  ['volleyball','Volleyball','Beach sports',1280,960,'2,822','210 mm diameter',
   'A weathered blue, cream and yellow volleyball with eighteen curved panels, recessed seams and an inset valve.'],
  ['surfboard-stand','Surfboard Stand','Water sports',1600,1000,'6,476','1.616 m wide · 1.101 m tall',
   'An oiled timber rack with padded dividers, teal fittings and a slatted base for storing boards upright.'],
  ['picnic-table','Beach Picnic Table','Beach furniture',1710,1017,'4,996','1.64 m long · 780 mm tall',
   'A timber picnic table with two attached benches, angled legs and four broad planks across the top.'],
  ['sand-bucket','Castle Bucket','Sand toys',1600,1200,'1,504','211 mm rim diameter',
   'A red sandcastle mould with ten hollow teeth around the base and a curved yellow handle.'],
  ['shovel','Sand Shovel','Sand toys',1600,1200,'874','233 mm long',
   'A small yellow scoop with an open loop handle and scuffing along the blade.'],
  ['lifeguard-station','Lifeguard Station','Beach facilities',1920,1080,'39,835',null,
   'Station 07 stands on timber piles above the beach. Front steps lead to a covered lookout with a first aid sign and an enclosed cabin.'],
  ['boardwalk','Boardwalk','Beach facilities',1920,1080,'1,192 per section','2 m long · 1.8 m wide',
   'A timber walkway section with transverse boards on raised runners. Join sections into straight paths or follow a curve with the spline version.'],
  ['boardwalk-spline','Boardwalk Spline','Beach facilities',1920,1080,'5,420 on the sample path',null,
   'Bend the wooden boardwalk around dunes and snap its control points to the terrain. The number of planks changes with the length of the path.'],
  ['rope-fence','Rope Fence','Beach facilities',1920,1080,'7,656 for four posts',null,
   'A run of timber posts linked by sagging rope. The connecting rope follows the path of the fence in Unity.'],
  ['strand-boulder','Strand Boulder','Coastal terrain',1600,1100,'1,400','2.044 m wide · 1.642 m deep',
   'A single fractured shoreline rock with patches of yellow lichen. Its base extends below the pivot so it sits partly buried in sand.'],
  ['stone-pile','Dune Outcrop','Coastal terrain',1600,1100,'20,951',null,
   'Fourteen weathered stones form a low outcrop with twelve clumps of sea oats growing between the rocks.'],
];
const home=readFileSync(new URL('index.html',import.meta.url),'utf8');
const scene=home.slice(home.indexOf('<div class="scene"'),home.indexOf('<header>')).trim();
const controls=home.match(/<div class="scene-controls">.*?<\/div>/s)[0];
const header=home.match(/<header>.*?<\/header>/s)[0]
  .replaceAll('href="#','href="../#').replace('src="moon.svg"','src="../moon.svg"')
  .replace('href="assets/"','href="./" aria-current="page"');
const origin='https://reminiscentmoon.com/';
const urls=[origin];
// Set this to the public Unity listing when the pack launches.
const storeURL='';
const action=storeURL
  ? `<a class="inquire" href="${storeURL}">View on Unity Asset Store ↗</a>`
  : '<a class="inquire" href="mailto:contact@reminiscentmoon.com?subject=Breakwater%20Cove%20availability">Ask about availability ↗</a>';
function page(file,title,body,description,image='breakwater-cove'){
  const url=origin+'assets/'+(file==='index'?'':file+'.html');
  urls.push(url);
  const summary=description.replaceAll('&','&amp;').replaceAll('"','&quot;');
  const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — Reminiscent Moon</title>
<link rel="canonical" href="${url}">
<meta name="description" content="${summary}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${summary}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${origin}assets/${image}.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../moon.svg">
<link rel="stylesheet" href="../style.css">
<link rel="stylesheet" href="collection.css">
<script defer src="../cape.js"></script>
<script defer src="../pier.js"></script>
<script defer src="../foliage.js"></script>
<script defer src="../surf.js"></script>
<script defer src="../sky.js"></script>
<script defer src="../daylight.js"></script>
<script defer src="../weather.js"></script>
<script defer src="../wildlife.js"></script>
<script defer src="../scene.js"></script>
<script defer src="../ambience.js"></script>
<script defer src="collection.js"></script>
</head>
<body class="collection">
${scene}
${header}
<article>${body}</article>
${controls}
</body>
</html>`;
  writeFileSync(new URL('assets/'+file+'.html', import.meta.url),html);
}
const packs = [{
  slug:'beach-collection', title:'Breakwater Cove', cover:'breakwater-cove', art:'beach-pixel.svg',
  description:'Build a realistic beach in Unity URP with 33 prefabs and two demo scenes. Shape a boardwalk through the dunes, furnish a lifeguard station and watch the waves break along the shore.',
  items:catalog
}];
page('index','Unity Asset Packs',`
<div class="intro"><div><div class="label">Unity assets</div><h1>Asset Packs</h1></div></div>
<ul class="packs">${packs.map(({slug,title,cover,art,description})=>`
  <li class="pack">
    <img src="${cover}.webp" alt="Breakwater Cove beach scene in Unity">
    <div><h2>${title}<img class="pack-art" src="${art}" alt=""></h2><p>${description}</p></div>
    <a href="${slug}.html" aria-label="View ${title}">View <span aria-hidden="true">→</span></a>
  </li>`).join('')}
</ul>`,'Explore Breakwater Cove and browse 33 beach prefabs for Unity URP from Reminiscent Moon, including rescue vehicles, coastal plants and spline tools.');
for(const {slug,title,art,items,description,cover} of packs){
const entries=items.map(([id,name,type,w,h])=>`
<a class="entry" href="${id}.html" style="--ratio:${w/h}">
  <img src="${id}-preview.webp" width="${w}" height="${h}" alt="" loading="lazy">
  <strong>${name}</strong><small>${type}</small>
</a>`).join('');
page(slug,title+' | Realistic Beach Environment &amp; Props for Unity URP',`
<div class="intro">
<div><a class="label" href="./">← Asset Packs</a><h1>${title}</h1></div>
<img class="pack-art" src="${art}" alt="">
<input hidden type="search" placeholder="Search assets" aria-label="Search assets">
</div>
<div class="pack overview">
  <img src="${cover}.webp" alt="Breakwater Cove, from the boardwalk to the lifeguard station and surf" width="1920" height="1080">
  <div><h2>Beach environment for Unity</h2><p>${description}</p></div>
  ${action}
</div>
<div class="entries">${entries}</div>
<p hidden role="status">No matching assets. Try another name or category.</p>`,description);
items.forEach(([id,name,type,w,h,tris,size,description],i)=>{
  const [nextId,nextName]=items[(i+1)%items.length];
  const kind=id==='boardwalk-spline'||id==='rope-fence'?'prefab':'3D model';
  const caption=id==='boardwalk-spline'?'Curved timber boardwalk with a rope fence on the beach in Unity':name+' from Breakwater Cove for Unity URP';
  page(id,name+' for Unity URP | Breakwater Cove',`
<div class="trail"><a href="${slug}.html">← ${title}</a><a href="${nextId}.html">Next · ${nextName} →</a></div>
<div class="detail">
<a class="photo" href="${id}.webp" aria-label="View ${name} at full resolution">
<img src="${id}.webp" width="${w}" height="${h}" alt="${caption}">
</a>
<div><div class="label">${type}</div>
<h1>${name}</h1><p>${description}</p>
<p>One of 33 prefabs in <a class="pack-link" href="${slug}.html">${title}</a> for Unity URP.</p>
${size || tris ? `<dl>${size ? `<dt>Scale</dt><dd>${size}</dd>` : ""}${tris ? `<dt>Triangles</dt><dd>${tris}</dd>` : ""}</dl>` : ""}
${action}
</div></div>`,`${name} ${kind} for Unity URP from Breakwater Cove. ${description.split('. ')[0].replace(/\.$/,'')}.`,id);
});
}
writeFileSync(new URL('sitemap.xml',import.meta.url),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`);





