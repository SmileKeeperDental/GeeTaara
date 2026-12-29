// Edit product names, photo paths, sizes and INR prices here.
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
    ],
    "other": ["assets/maroon-real.jpeg"]
  },
  {
    "id": 4,
    "name": "Blushing Bloom",
    "category": "suit",
    "type": "Velvet-look Salwar Set",
    "price": 2490,
    "image": "assets/bloom.webp",
    "badge": "FESTIVE EDIT",
    "description": "A wine-coloured set with floral embroidery, wide-leg trousers and a soft, sheer dupatta. See both original photos for a closer look.",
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
    ],
    "other": [
      "assets/bloom-original.webp",
      "assets/bloom-drape.webp"
    ]
  },
  {
    "id": 9,
    "name": "Rosewing",
    "category": "saree",
    "type": "Rose-red butterfly saree",
    "price": 1500,
    "image": "assets/rose-butterfly.webp",
    "description": "A soft rose drape with butterfly motifs and a scalloped border. Confirm the shade and blouse details with Geeta.",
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
    "other": ["assets/white-real.webp"],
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
    "id": 12,
    "name": "Teal Petal",
    "category": "blouse",
    "type": "Embroidered blouse",
    "price": 699,
    "image": "assets/teal-petal.webp",
    "description": "An ivory blouse with teal petal motifs and matching piping. Blouse only. Please confirm your measurements with Geeta.",
    "tags": [
      "teal",
      "blouse",
      "ivory",
      "floral"
    ],
    "sizes": [
      "32",
      "34",
      "36",
      "38",
      "40"
    ],
    "badge": "BLOUSES"
  },
  {
    "id": 13,
    "name": "Olive Petal",
    "category": "blouse",
    "type": "Embroidered blouse",
    "price": 699,
    "image": "assets/olive-petal.webp",
    "description": "An ivory blouse with olive petal motifs and matching piping. Blouse only. Please confirm your measurements with Geeta.",
    "tags": [
      "olive",
      "blouse",
      "ivory",
      "floral"
    ],
    "sizes": [
      "32",
      "34",
      "36",
      "38",
      "40"
    ],
    "badge": "BLOUSES"
  },
  {
    "id": 14,
    "name": "Coral Petal",
    "category": "blouse",
    "type": "Embroidered blouse",
    "price": 699,
    "image": "assets/coral-petal.webp",
    "description": "An ivory blouse with coral petal motifs and matching piping. Blouse only. Please confirm your measurements with Geeta.",
    "tags": [
      "coral",
      "blouse",
      "ivory",
      "floral"
    ],
    "sizes": [
      "32",
      "34",
      "36",
      "38",
      "40"
    ],
    "badge": "BLOUSES"
  },
  {
    "id": 5,
    "name": "Ivory Heirloom",
    "category": "festive",
    "type": "Festive Sarees",
    "price": 5290,
    "image": "assets/saree-ivory.webp",
    "badge": "LIMITED EDIT",
    "description": "A luminous ivory-and-gold saree-inspired look designed to make lasting memories.",
    "tags": [
      "ivory",
      "gold",
      "saree",
      "festive",
      "wedding"
    ],
    "sizes": [
      "Free Size"
    ]
  },
  {
    "id": 6,
    "name": "The Royal Drape",
    "category": "festive",
    "type": "Festive Sarees",
    "price": 6290,
    "image": "assets/saree-royal.webp",
    "badge": "HANDPICKED",
    "description": "Rich maroon tones and ornate metallic detailing for a true celebration moment.",
    "tags": [
      "maroon",
      "wine",
      "saree",
      "festive",
      "silk"
    ],
    "sizes": [
      "Free Size"
    ]
  }
];
if(typeof module!=="undefined")module.exports=products;
