const products = [
  {
    "id": 1,
    "name": "Crimson Heritage",
    "category": "saree",
    "type": "Printed Silk-Look Sarees",
    "price": 1500,
    "image": "assets/product-crimson-heritage.webp",
    "badge": "THE SIGNATURE",
    "description": "A rich crimson saree with intricate heritage-inspired motifs, an ornate contrasting border and a silk-like drape. Fabric composition to be confirmed by the store.",
    "tags": [
      "red",
      "crimson",
      "heritage",
      "printed",
      "silk-look",
      "saree",
      "festive"
    ],
    "sizes": [
      "Free Size"
    ]
  },
  {
    "id": 2,
    "name": "Ivory Bloom",
    "category": "saree",
    "type": "Sheer Embroidered Sarees",
    "price": 1500,
    "image": "assets/product-ivory-bloom.webp",
    "badge": "NEW EDIT",
    "description": "A soft ivory-champagne, organza-like sheer saree with delicate scalloped embroidery and a luminous border. Fabric composition to be confirmed by the store.",
    "tags": [
      "ivory",
      "cream",
      "champagne",
      "organza-look",
      "sheer",
      "embroidered",
      "saree",
      "festive"
    ],
    "sizes": [
      "Free Size"
    ]
  },
  {
    "id": 3,
    "name": "Maroon Grace",
    "category": "suit",
    "type": "Embroidered Salwar Suits",
    "price": 1500,
    "image": "assets/product-maroon-grace.webp",
    "badge": "JUST IN",
    "description": "A flared maroon kurta with a gold floral yoke and matching trousers. Handbag not included.",
    "tags": [
      "maroon",
      "wine",
      "gold",
      "embroidered",
      "salwar",
      "chudidar",
      "suit"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 4,
    "name": "Blushing Bloom",
    "category": "suit",
    "type": "Velvet-look Salwar Set",
    "price": 2490,
    "image": "assets/bloom.webp",
    "badge": "FESTIVE EDIT",
    "description": "A wine-coloured set with floral embroidery, wide-leg trousers and a soft, sheer dupatta.",
    "tags": [
      "wine",
      "maroon",
      "velvet",
      "suit",
      "salwar",
      "chudidar",
      "festive"
    ],
    "sizes": [
      "XS",
      "S",
      "M",
      "L",
      "XL"
    ]
  },
  {
    "id": 9,
    "name": "Rosewing",
    "category": "saree",
    "type": "Rose-red butterfly saree",
    "price": 1500,
    "image": "assets/rose-butterfly.webp",
    "description": "A soft rose drape with butterfly motifs and a scalloped border. Confirm the shade and blouse details with our GEETAARA team.",
    "tags": [
      "red",
      "pink",
      "rose",
      "festive",
      "butterfly"
    ],
    "sizes": [
      "Free Size"
    ],
    "badge": "IN STOCK"
  },
  {
    "id": 10,
    "name": "Mint Garden",
    "category": "saree",
    "type": "Green butterfly saree",
    "price": 1500,
    "image": "assets/mint-butterfly.webp",
    "description": "A pale green drape scattered with golden butterflies and finished with a scalloped edge. Ask about the coordinating blouse.",
    "tags": [
      "mint",
      "green",
      "festive",
      "butterfly"
    ],
    "sizes": [
      "Free Size"
    ],
    "badge": "IN STOCK"
  },
  {
    "id": 11,
    "name": "Ivory Light",
    "category": "suit",
    "type": "White Chudidar Set",
    "price": 1500,
    "image": "assets/collection-white.webp",
    "description": "An ivory kurta with delicate embroidery and a matching dupatta. Contact us for length and fit.",
    "tags": [
      "white",
      "ivory",
      "salwar",
      "suit",
      "chudidar"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "badge": "EVERYDAY LOVE"
  },
  {
    "id": 17,
    "name": "Wine Maroon / Burgundy",
    "image": "assets/wine.webp",
    "price": 1950,
    "badge": "IN STOCK",
    "category": "saree",
    "type": "Tissue Silk",
    "description": "Wine Maroon / Burgundy Tissue Silk saree with gold-toned elephant motifs and a scalloped embroidered border.",
    "sizes": [
      "Free Size"
    ],
    "tags": [
      "saree",
      "festive",
      "elephant",
      "Tissue Silk"
    ],
    "group": "elephant"
  },
  {
    "id": 18,
    "name": "Rani Pink / Magenta Pink",
    "image": "assets/rani.webp",
    "price": 1950,
    "badge": "IN STOCK",
    "category": "saree",
    "type": "Tissue Silk",
    "description": "Rani Pink / Magenta Pink Tissue Silk saree with gold-toned elephant motifs and a scalloped embroidered border.",
    "sizes": [
      "Free Size"
    ],
    "tags": [
      "saree",
      "festive",
      "elephant",
      "Tissue Silk"
    ],
    "group": "elephant"
  },
  {
    "id": 19,
    "name": "Mustard / Haldi Yellow",
    "image": "assets/haldi.webp",
    "price": 1950,
    "badge": "IN STOCK",
    "category": "saree",
    "type": "Tissue Silk",
    "description": "Mustard / Haldi Yellow Tissue Silk saree with gold-toned elephant motifs and a scalloped embroidered border.",
    "sizes": [
      "Free Size"
    ],
    "tags": [
      "saree",
      "festive",
      "elephant",
      "Tissue Silk"
    ],
    "group": "elephant"
  },
  {
    "id": 20,
    "name": "Deep Purple / Jamuni",
    "image": "assets/jamuni.webp",
    "price": 1950,
    "badge": "IN STOCK",
    "category": "saree",
    "type": "Jimmy Choo",
    "description": "Deep Purple / Jamuni Jimmy Choo saree with gold-toned elephant motifs and a scalloped embroidered border.",
    "sizes": [
      "Free Size"
    ],
    "tags": [
      "saree",
      "festive",
      "elephant",
      "Jimmy Choo"
    ],
    "group": "elephant"
  },
  {
    "id": 21,
    "badge": "IN STOCK",
    "sizes": [
      "Free Size"
    ],
    "name": "Sage / Pista Green",
    "category": "saree",
    "price": 1650,
    "type": "Soft Organza / Sheer Chiffon",
    "description": "Sage / Pista Green — Soft Organza saree with a colourfully embroidered bud, slender winding stems and a fine decorative edge.",
    "tags": [
      "saree",
      "pastel",
      "soft organza",
      "sheer chiffon",
      "embroidered"
    ],
    "image": "assets/shade-21.svg",
    "group": "pastel"
  },
  {
    "id": 22,
    "badge": "IN STOCK",
    "sizes": [
      "Free Size"
    ],
    "name": "Dusty Rose / Onion Pink",
    "category": "saree",
    "price": 1650,
    "type": "Soft Organza / Sheer Chiffon",
    "description": "Dusty Rose / Onion Pink — Soft Organza saree with delicate floral embroidery, slender winding stems and a fine decorative edge.",
    "tags": [
      "saree",
      "pastel",
      "soft organza",
      "sheer chiffon",
      "embroidered"
    ],
    "image": "assets/shade-22.svg",
    "group": "pastel"
  },
  {
    "id": 23,
    "badge": "IN STOCK",
    "sizes": [
      "Free Size"
    ],
    "name": "Cream / Ivory Beige",
    "category": "saree",
    "price": 1650,
    "type": "Soft Organza / Sheer Chiffon",
    "description": "Cream / Ivory Beige — Soft Organza saree with a colourfully embroidered bud, slender winding stems and a fine decorative edge.",
    "tags": [
      "saree",
      "pastel",
      "soft organza",
      "sheer chiffon",
      "embroidered"
    ],
    "image": "assets/shade-23.svg",
    "group": "pastel"
  },
  {
    "id": 24,
    "badge": "IN STOCK",
    "sizes": [
      "Free Size"
    ],
    "name": "Lavender / Lilac Purple",
    "category": "saree",
    "price": 1650,
    "type": "Soft Organza / Sheer Chiffon",
    "description": "Lavender / Lilac Purple — Soft Organza saree with delicate floral embroidery, slender winding stems and a fine decorative edge.",
    "tags": [
      "saree",
      "pastel",
      "soft organza",
      "sheer chiffon",
      "embroidered"
    ],
    "image": "assets/shade-24.svg",
    "group": "pastel"
  },
  {
    "id": 26,
    "badge": "IN STOCK",
    "sizes": [
      "Free Size"
    ],
    "name": "Rama Green / Deep Teal Green",
    "category": "saree",
    "price": 1250,
    "type": "Khadi Cotton saree",
    "description": "Rama Green / Deep Teal Green — Khadi Cotton saree",
    "tags": [
      "saree",
      "teal",
      "rama",
      "khadi"
    ],
    "image": "assets/teal-petal.webp",
    "group": "khadi"
  },
  {
    "id": 25,
    "badge": "IN STOCK",
    "sizes": [
      "Free Size"
    ],
    "name": "Mehndi Green / Olive Green",
    "category": "saree",
    "price": 1250,
    "type": "Khadi Cotton saree",
    "description": "Mehndi Green / Olive Green — Khadi Cotton saree",
    "tags": [
      "saree",
      "mehndi",
      "olive",
      "khadi"
    ],
    "image": "assets/olive-petal.webp",
    "group": "khadi"
  },
  {
    "id": 15,
    "name": "Black Soft Georgette Sequins Work Saree.",
    "image": "assets/black-courtyard.webp",
    "price": 1850,
    "badge": "LIMITED EDIT",
    "description": "Black Soft Georgette Sequins Work Saree.",
    "category": "saree",
    "type": "Soft Georgette",
    "sizes": [
      "Free Size"
    ],
    "tags": [
      "saree",
      "black",
      "festive",
      "sequins",
      "georgette"
    ]
  },
  {
    "id": 16,
    "name": "Terracotta Orange / Rust Coral",
    "image": "assets/orange-courtyard.webp",
    "price": 1250,
    "badge": "IN STOCK",
    "description": "Terracotta Orange / Rust Coral — Khadi Cotton saree",
    "category": "saree",
    "type": "Khadi Cotton saree",
    "sizes": [
      "Free Size"
    ],
    "tags": [
      "saree",
      "terracotta",
      "orange",
      "coral",
      "cotton",
      "festive"
    ],
    "group": "khadi"
  }
];
const materials={1:'Silk-like finish',2:'Sheer, organza-like finish',3:'Embroidered kurta',4:'Velvet-like finish with sheer dupatta',9:'Sheer with embroidered butterflies',10:'Sheer with embroidered butterflies',11:'Embroidered ivory fabric'};
for(const p of products){
 p.available=p.badge==="IN STOCK";
 p.code='GT-'+String(p.id).padStart(4,'0');
 p.fabric=p.group==='khadi'?'Khadi Cotton':p.id>=15?p.type:(materials[p.id]||'Ivory with petal motifs')+' · composition unconfirmed';
 p.blouse=p.category==='blouse'?'Blouse only':p.category==='suit'?'Not applicable':'Inclusion to be confirmed';
}
if(typeof module!=="undefined")module.exports=products;
