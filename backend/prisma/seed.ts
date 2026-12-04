import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const products = [
  {
    id: '04690b5e-b6bf-4d75-9cfd-a72252cfcb98',
    name: 'iPad 10.ª generación',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 11,
    price: 3440000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/ipad-10-a-generacion-04690b5e-b6bf-4d75-9cfd-a72252cfcb98/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/ipad-10-a-generacion-04690b5e-b6bf-4d75-9cfd-a72252cfcb98/image-2.jpg',
    ],
  },
  {
    id: '06166c8e-7748-4517-af2f-ba6e4b4aef61',
    name: 'TP-Link Archer C6 router AC1200',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 25,
    price: 235000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-archer-c6-router-ac1200-06166c8e-7748-4517-af2f-ba6e4b4aef61/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-archer-c6-router-ac1200-06166c8e-7748-4517-af2f-ba6e4b4aef61/image-2.jpg',
    ],
  },
  {
    id: '09e78d1a-50df-4ced-abe6-425b5c13b25c',
    name: 'Samsung Essential S3 24 pulgadas',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 11,
    price: 790000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-essential-s3-24-pulgadas-09e78d1a-50df-4ced-abe6-425b5c13b25c/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-essential-s3-24-pulgadas-09e78d1a-50df-4ced-abe6-425b5c13b25c/image-2.jpg',
    ],
  },
  {
    id: '0a3b487c-9967-4dc3-b197-29821b3f8212',
    name: 'MacBook Pro 14 M4',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 42,
    price: 7650000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/macbook-pro-14-m4-0a3b487c-9967-4dc3-b197-29821b3f8212/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/macbook-pro-14-m4-0a3b487c-9967-4dc3-b197-29821b3f8212/image-2.jpg',
    ],
  },
  {
    id: '0b0969b7-832e-40fa-93c0-30eedead657e',
    name: 'Motorola Moto G85 5G',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 8,
    price: 850000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/motorola-moto-g85-5g-0b0969b7-832e-40fa-93c0-30eedead657e/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/motorola-moto-g85-5g-0b0969b7-832e-40fa-93c0-30eedead657e/image-2.jpg',
    ],
  },
  {
    id: '14d2031b-1ed7-4dad-a67d-cb64583f33b9',
    name: 'Elgato Stream Deck MK.2',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 38,
    price: 490000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/elgato-stream-deck-mk-2-14d2031b-1ed7-4dad-a67d-cb64583f33b9/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/elgato-stream-deck-mk-2-14d2031b-1ed7-4dad-a67d-cb64583f33b9/image-2.jpg',
    ],
  },
  {
    id: '153915fc-3b8d-4c05-bab4-cf88f8c184b7',
    name: 'Dell UltraSharp U2723QE 4K',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 29,
    price: 2830000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/dell-ultrasharp-u2723qe-4k-153915fc-3b8d-4c05-bab4-cf88f8c184b7/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/dell-ultrasharp-u2723qe-4k-153915fc-3b8d-4c05-bab4-cf88f8c184b7/image-2.jpg',
    ],
  },
  {
    id: '1600985f-e6a7-47f2-a86b-378e48646065',
    name: 'Logitech MX Keys S',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 36,
    price: 435000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-mx-keys-s-1600985f-e6a7-47f2-a86b-378e48646065/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-mx-keys-s-1600985f-e6a7-47f2-a86b-378e48646065/image-2.jpg',
    ],
  },
  {
    id: '1853f062-8553-47fa-8d48-d281302aa641',
    name: 'Microsoft Bluetooth Mouse',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 21,
    price: 160000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/microsoft-bluetooth-mouse-1853f062-8553-47fa-8d48-d281302aa641/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/microsoft-bluetooth-mouse-1853f062-8553-47fa-8d48-d281302aa641/image-2.jpg',
    ],
  },
  {
    id: '18a9f573-5329-48dd-ae39-7d6832e637df',
    name: 'Logitech Pebble Keys 2 K380s',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 24,
    price: 215000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-pebble-keys-2-k380s-18a9f573-5329-48dd-ae39-7d6832e637df/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-pebble-keys-2-k380s-18a9f573-5329-48dd-ae39-7d6832e637df/image-2.jpg',
    ],
  },
  {
    id: '194f2810-5733-4c61-aa4f-2cbae2cb7e90',
    name: 'LG UltraGear 24GN60R 144 Hz',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 20,
    price: 1810000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lg-ultragear-24gn60r-144-hz-194f2810-5733-4c61-aa4f-2cbae2cb7e90/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lg-ultragear-24gn60r-144-hz-194f2810-5733-4c61-aa4f-2cbae2cb7e90/image-2.jpg',
    ],
  },
  {
    id: '1b1e5819-5c10-499d-a3bc-c5f33fe86aed',
    name: 'ASUS VivoBook 15',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 20,
    price: 3100000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-vivobook-15-1b1e5819-5c10-499d-a3bc-c5f33fe86aed/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-vivobook-15-1b1e5819-5c10-499d-a3bc-c5f33fe86aed/image-2.jpg',
    ],
  },
  {
    id: '1c51eebd-3805-4e94-9df3-78e35dbff94e',
    name: 'iPad Air 11 M2',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 14,
    price: 3820000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/ipad-air-11-m2-1c51eebd-3805-4e94-9df3-78e35dbff94e/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/ipad-air-11-m2-1c51eebd-3805-4e94-9df3-78e35dbff94e/image-2.jpg',
    ],
  },
  {
    id: '1ed0464b-aea0-48b7-9ef5-ce2772444492',
    name: 'Lenovo Tab M11',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 34,
    price: 1920000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lenovo-tab-m11-1ed0464b-aea0-48b7-9ef5-ce2772444492/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lenovo-tab-m11-1ed0464b-aea0-48b7-9ef5-ce2772444492/image-2.jpg',
    ],
  },
  {
    id: '22b4d2ae-af01-4ce5-a82d-e9fcc422fb06',
    name: 'Crucial X6 SSD portátil 1 TB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 37,
    price: 655000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/crucial-x6-ssd-portatil-1-tb-22b4d2ae-af01-4ce5-a82d-e9fcc422fb06/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/crucial-x6-ssd-portatil-1-tb-22b4d2ae-af01-4ce5-a82d-e9fcc422fb06/image-2.jpg',
    ],
  },
  {
    id: '23cf4f2a-adef-4cdf-abdb-cea722aed36f',
    name: 'Sony Alpha a6400 con lente 16-50 mm',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 25,
    price: 5650000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-alpha-a6400-con-lente-16-50-mm-23cf4f2a-adef-4cdf-abdb-cea722aed36f/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-alpha-a6400-con-lente-16-50-mm-23cf4f2a-adef-4cdf-abdb-cea722aed36f/image-2.jpg',
    ],
  },
  {
    id: '2587ebf5-3771-4e44-bcb2-4816a947816d',
    name: 'LG 22MP410-B 22 pulgadas',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 8,
    price: 450000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lg-22mp410-b-22-pulgadas-2587ebf5-3771-4e44-bcb2-4816a947816d/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lg-22mp410-b-22-pulgadas-2587ebf5-3771-4e44-bcb2-4816a947816d/image-2.jpg',
    ],
  },
  {
    id: '25a4d0cf-5f5b-4d89-ae97-e026ececee99',
    name: 'Canon EOS R50 con lente 18-45 mm',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 16,
    price: 3700000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/canon-eos-r50-con-lente-18-45-mm-25a4d0cf-5f5b-4d89-ae97-e026ececee99/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/canon-eos-r50-con-lente-18-45-mm-25a4d0cf-5f5b-4d89-ae97-e026ececee99/image-2.jpg',
    ],
  },
  {
    id: '26739eee-6c2e-44b3-b767-eb252d1913ff',
    name: 'Samsung Galaxy A16 5G',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 11,
    price: 1350000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-a16-5g-26739eee-6c2e-44b3-b767-eb252d1913ff/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-a16-5g-26739eee-6c2e-44b3-b767-eb252d1913ff/image-2.jpg',
    ],
  },
  {
    id: '2751192f-2660-4290-8fbd-f52f7eecdc8c',
    name: 'TP-Link TL-WR840N router',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 22,
    price: 90000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-tl-wr840n-router-2751192f-2660-4290-8fbd-f52f7eecdc8c/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-tl-wr840n-router-2751192f-2660-4290-8fbd-f52f7eecdc8c/image-2.jpg',
    ],
  },
  {
    id: '27941572-eb8d-476c-b2df-5c5bcf9f4d03',
    name: 'Samsung Galaxy Tab S9 FE',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 8,
    price: 3060000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-tab-s9-fe-27941572-eb8d-476c-b2df-5c5bcf9f4d03/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-tab-s9-fe-27941572-eb8d-476c-b2df-5c5bcf9f4d03/image-2.jpg',
    ],
  },
  {
    id: '27f0920d-ce27-4f27-907c-30a51528769e',
    name: 'Logitech K120 teclado USB',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 18,
    price: 105000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-k120-teclado-usb-27f0920d-ce27-4f27-907c-30a51528769e/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-k120-teclado-usb-27f0920d-ce27-4f27-907c-30a51528769e/image-2.jpg',
    ],
  },
  {
    id: '3343c846-5f4f-4135-b312-902ea3b2c7ed',
    name: 'Samsung Galaxy Tab A9',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 25,
    price: 780000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-tab-a9-3343c846-5f4f-4135-b312-902ea3b2c7ed/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-tab-a9-3343c846-5f4f-4135-b312-902ea3b2c7ed/image-2.jpg',
    ],
  },
  {
    id: '347f57da-c5be-4752-88a8-2b9226bb49fa',
    name: 'TP-Link Deco X50 pack de 3',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 8,
    price: 1105000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-deco-x50-pack-de-3-347f57da-c5be-4752-88a8-2b9226bb49fa/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-deco-x50-pack-de-3-347f57da-c5be-4752-88a8-2b9226bb49fa/image-2.jpg',
    ],
  },
  {
    id: '3749f881-38f9-43d2-88da-37605db241c3',
    name: 'Lenovo IdeaPad Slim 3',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 15,
    price: 1800000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lenovo-ideapad-slim-3-3749f881-38f9-43d2-88da-37605db241c3/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lenovo-ideapad-slim-3-3749f881-38f9-43d2-88da-37605db241c3/image-2.jpg',
    ],
  },
  {
    id: '39732782-1aa3-4310-bba8-1351397ce1d4',
    name: 'Samsung Odyssey G5 27 pulgadas',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 23,
    price: 2150000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-odyssey-g5-27-pulgadas-39732782-1aa3-4310-bba8-1351397ce1d4/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-odyssey-g5-27-pulgadas-39732782-1aa3-4310-bba8-1351397ce1d4/image-2.jpg',
    ],
  },
  {
    id: '39e5d46f-b7e0-462b-a56b-c71f94c913cc',
    name: 'GoPro HERO12 Black',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 10,
    price: 2400000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/gopro-hero12-black-39e5d46f-b7e0-462b-a56b-c71f94c913cc/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/gopro-hero12-black-39e5d46f-b7e0-462b-a56b-c71f94c913cc/image-2.jpg',
    ],
  },
  {
    id: '3ae95425-b992-4eea-8f37-839acd466fc5',
    name: 'HP Envy x360 14',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 36,
    price: 6350000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/hp-envy-x360-14-3ae95425-b992-4eea-8f37-839acd466fc5/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/hp-envy-x360-14-3ae95425-b992-4eea-8f37-839acd466fc5/image-2.jpg',
    ],
  },
  {
    id: '3c6f351f-9b73-4927-8b34-093e652e2cb8',
    name: 'Kingston XS1000 SSD portátil 2 TB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 12,
    price: 1225000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/kingston-xs1000-ssd-portatil-2-tb-3c6f351f-9b73-4927-8b34-093e652e2cb8/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/kingston-xs1000-ssd-portatil-2-tb-3c6f351f-9b73-4927-8b34-093e652e2cb8/image-2.jpg',
    ],
  },
  {
    id: '3ca29d1a-f0fd-4619-903b-8822c1c61c03',
    name: 'iPhone 16 Pro',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 35,
    price: 5350000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/iphone-16-pro-3ca29d1a-f0fd-4619-903b-8822c1c61c03/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/iphone-16-pro-3ca29d1a-f0fd-4619-903b-8822c1c61c03/image-2.jpg',
    ],
  },
  {
    id: '410a2790-fc53-45b3-a8be-495ebc6a2fb5',
    name: 'Xiaomi Watch S3',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 10,
    price: 730000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-watch-s3-410a2790-fc53-45b3-a8be-495ebc6a2fb5/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-watch-s3-410a2790-fc53-45b3-a8be-495ebc6a2fb5/image-2.jpg',
    ],
  },
  {
    id: '42bb8966-08f2-4bd7-8ecb-4ef9806da7bd',
    name: 'Xiaomi Redmi Pad SE',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 28,
    price: 1160000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-redmi-pad-se-42bb8966-08f2-4bd7-8ecb-4ef9806da7bd/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-redmi-pad-se-42bb8966-08f2-4bd7-8ecb-4ef9806da7bd/image-2.jpg',
    ],
  },
  {
    id: '43f9b67d-9f82-46b8-b0d8-2563ed371f02',
    name: 'Mercusys Halo H30G mesh',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 28,
    price: 380000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/mercusys-halo-h30g-mesh-43f9b67d-9f82-46b8-b0d8-2563ed371f02/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/mercusys-halo-h30g-mesh-43f9b67d-9f82-46b8-b0d8-2563ed371f02/image-2.jpg',
    ],
  },
  {
    id: '457a4020-3adf-462a-9a19-933b55f1be3d',
    name: 'ASUS RT-AX58U Wi-Fi 6',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 40,
    price: 960000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-rt-ax58u-wi-fi-6-457a4020-3adf-462a-9a19-933b55f1be3d/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-rt-ax58u-wi-fi-6-457a4020-3adf-462a-9a19-933b55f1be3d/image-2.jpg',
    ],
  },
  {
    id: '47ef2d14-65e5-457f-aa0a-dd654a71b9a0',
    name: 'Sony WH-CH520',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 32,
    price: 220000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-wh-ch520-47ef2d14-65e5-457f-aa0a-dd654a71b9a0/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-wh-ch520-47ef2d14-65e5-457f-aa0a-dd654a71b9a0/image-2.jpg',
    ],
  },
  {
    id: '51d75082-da5c-4e76-a55d-cc911def75fd',
    name: 'Huawei Band 9',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 39,
    price: 350000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/huawei-band-9-51d75082-da5c-4e76-a55d-cc911def75fd/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/huawei-band-9-51d75082-da5c-4e76-a55d-cc911def75fd/image-2.jpg',
    ],
  },
  {
    id: '583c1b90-8603-4c3d-b7e2-cccbe0af1054',
    name: 'SanDisk Extreme Portable SSD 1 TB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 9,
    price: 1035000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sandisk-extreme-portable-ssd-1-tb-583c1b90-8603-4c3d-b7e2-cccbe0af1054/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sandisk-extreme-portable-ssd-1-tb-583c1b90-8603-4c3d-b7e2-cccbe0af1054/image-2.jpg',
    ],
  },
  {
    id: '5bd65324-3f51-4b58-a0d8-d703f93dd05a',
    name: 'ASUS Zenbook 14 OLED',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 31,
    price: 5700000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-zenbook-14-oled-5bd65324-3f51-4b58-a0d8-d703f93dd05a/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-zenbook-14-oled-5bd65324-3f51-4b58-a0d8-d703f93dd05a/image-2.jpg',
    ],
  },
  {
    id: '5d2d7161-2437-48b2-8fbe-23302008dfdd',
    name: 'KODAK Pixpro FZ55 compacta',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 36,
    price: 450000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/kodak-pixpro-fz55-compacta-5d2d7161-2437-48b2-8fbe-23302008dfdd/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/kodak-pixpro-fz55-compacta-5d2d7161-2437-48b2-8fbe-23302008dfdd/image-2.jpg',
    ],
  },
  {
    id: '5d9037ed-aed8-47bb-a33f-62ea0a45722b',
    name: 'iPhone 16e',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 32,
    price: 4850000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/iphone-16e-5d9037ed-aed8-47bb-a33f-62ea0a45722b/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/iphone-16e-5d9037ed-aed8-47bb-a33f-62ea0a45722b/image-2.jpg',
    ],
  },
  {
    id: '5de7de32-cb8f-4038-96af-4acf5e49c6c9',
    name: 'JBL Tune 720BT',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 38,
    price: 480000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/jbl-tune-720bt-5de7de32-cb8f-4038-96af-4acf5e49c6c9/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/jbl-tune-720bt-5de7de32-cb8f-4038-96af-4acf5e49c6c9/image-2.jpg',
    ],
  },
  {
    id: '60aeecb8-cd7e-4d46-9f07-ab2b8b5ae238',
    name: 'Sony WH-1000XM5',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 18,
    price: 1130000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-wh-1000xm5-60aeecb8-cd7e-4d46-9f07-ab2b8b5ae238/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-wh-1000xm5-60aeecb8-cd7e-4d46-9f07-ab2b8b5ae238/image-2.jpg',
    ],
  },
  {
    id: '635e0fe5-4918-4ed3-8e69-c2837f85080b',
    name: 'Jabra Elite 5',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 12,
    price: 870000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/jabra-elite-5-635e0fe5-4918-4ed3-8e69-c2837f85080b/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/jabra-elite-5-635e0fe5-4918-4ed3-8e69-c2837f85080b/image-2.jpg',
    ],
  },
  {
    id: '64606893-18c1-4c50-a609-0ceaebcf34c8',
    name: 'Samsung Galaxy Fit3',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 13,
    price: 920000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-fit3-64606893-18c1-4c50-a609-0ceaebcf34c8/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-fit3-64606893-18c1-4c50-a609-0ceaebcf34c8/image-2.jpg',
    ],
  },
  {
    id: '6807aa0a-f645-4404-b63a-de57a5930486',
    name: 'MacBook Air 13 M3',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 39,
    price: 7000000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/macbook-air-13-m3-6807aa0a-f645-4404-b63a-de57a5930486/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/macbook-air-13-m3-6807aa0a-f645-4404-b63a-de57a5930486/image-2.jpg',
    ],
  },
  {
    id: '6b2f826d-4fd9-4a11-8e34-5c1859a469f8',
    name: 'Sony ZV-1F para creación de contenido',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 13,
    price: 3050000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-zv-1f-para-creacion-de-contenido-6b2f826d-4fd9-4a11-8e34-5c1859a469f8/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-zv-1f-para-creacion-de-contenido-6b2f826d-4fd9-4a11-8e34-5c1859a469f8/image-2.jpg',
    ],
  },
  {
    id: '6de7d113-5711-4c1d-b1d6-1567d3c9108f',
    name: 'Apple Watch Series 10',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 27,
    price: 1870000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/apple-watch-series-10-6de7d113-5711-4c1d-b1d6-1567d3c9108f/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/apple-watch-series-10-6de7d113-5711-4c1d-b1d6-1567d3c9108f/image-2.jpg',
    ],
  },
  {
    id: '73a499ba-4983-4868-ac89-43cd89c78e25',
    name: 'Crucial X10 Pro SSD portátil 4 TB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 21,
    price: 1795000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/crucial-x10-pro-ssd-portatil-4-tb-73a499ba-4983-4868-ac89-43cd89c78e25/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/crucial-x10-pro-ssd-portatil-4-tb-73a499ba-4983-4868-ac89-43cd89c78e25/image-2.jpg',
    ],
  },
  {
    id: '746c771e-5ff7-4c01-8dbc-b1cded449b87',
    name: 'Anker Soundcore Q20i',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 33,
    price: 350000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/anker-soundcore-q20i-746c771e-5ff7-4c01-8dbc-b1cded449b87/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/anker-soundcore-q20i-746c771e-5ff7-4c01-8dbc-b1cded449b87/image-2.jpg',
    ],
  },
  {
    id: '762de671-cddd-4608-a224-43ad41b73828',
    name: 'Samsung T9 SSD portátil 2 TB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 18,
    price: 1605000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-t9-ssd-portatil-2-tb-762de671-cddd-4608-a224-43ad41b73828/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-t9-ssd-portatil-2-tb-762de671-cddd-4608-a224-43ad41b73828/image-2.jpg',
    ],
  },
  {
    id: '772e8310-bd75-4a3a-81fd-b2c3df362dcc',
    name: 'Kingston DataTraveler Max 256 GB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 32,
    price: 275000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/kingston-datatraveler-max-256-gb-772e8310-bd75-4a3a-81fd-b2c3df362dcc/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/kingston-datatraveler-max-256-gb-772e8310-bd75-4a3a-81fd-b2c3df362dcc/image-2.jpg',
    ],
  },
  {
    id: '795ec78c-17ce-40cc-9cca-ee7db1fdf37d',
    name: 'DJI Osmo Action 4',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 42,
    price: 1750000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/dji-osmo-action-4-795ec78c-17ce-40cc-9cca-ee7db1fdf37d/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/dji-osmo-action-4-795ec78c-17ce-40cc-9cca-ee7db1fdf37d/image-2.jpg',
    ],
  },
  {
    id: '7b4bdeb6-4ce5-4929-9019-e2c43c4ce1d7',
    name: 'Bose QuietComfort',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 15,
    price: 1000000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/bose-quietcomfort-7b4bdeb6-4ce5-4929-9019-e2c43c4ce1d7/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/bose-quietcomfort-7b4bdeb6-4ce5-4929-9019-e2c43c4ce1d7/image-2.jpg',
    ],
  },
  {
    id: '7ef13625-0189-43a3-a904-500945ddf941',
    name: 'Samsung Galaxy A36 5G',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 17,
    price: 2350000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-a36-5g-7ef13625-0189-43a3-a904-500945ddf941/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-a36-5g-7ef13625-0189-43a3-a904-500945ddf941/image-2.jpg',
    ],
  },
  {
    id: '7f6f53af-ff06-480f-8467-8a12369a378b',
    name: 'Samsung Galaxy Tab A9+',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 37,
    price: 2300000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-tab-a9-7f6f53af-ff06-480f-8467-8a12369a378b/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-tab-a9-7f6f53af-ff06-480f-8467-8a12369a378b/image-2.jpg',
    ],
  },
  {
    id: '8034a37e-549f-4f8a-b99b-e3c8dc4f440d',
    name: 'Apple AirPods Pro 2',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 21,
    price: 1260000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/apple-airpods-pro-2-8034a37e-549f-4f8a-b99b-e3c8dc4f440d/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/apple-airpods-pro-2-8034a37e-549f-4f8a-b99b-e3c8dc4f440d/image-2.jpg',
    ],
  },
  {
    id: '8446170e-d07b-435a-a3d6-c900722721e2',
    name: 'Amazon Fire HD 10',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 31,
    price: 1540000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/amazon-fire-hd-10-8446170e-d07b-435a-a3d6-c900722721e2/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/amazon-fire-hd-10-8446170e-d07b-435a-a3d6-c900722721e2/image-2.jpg',
    ],
  },
  {
    id: '8528d6c5-7371-4b03-a9d4-07629f2ee0c8',
    name: 'Samsung Galaxy S25',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 29,
    price: 4350000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-s25-8528d6c5-7371-4b03-a9d4-07629f2ee0c8/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-s25-8528d6c5-7371-4b03-a9d4-07629f2ee0c8/image-2.jpg',
    ],
  },
  {
    id: '86f0d157-5913-4075-ab37-44591fed285c',
    name: 'SanDisk Ultra Flair USB 128 GB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 29,
    price: 85000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sandisk-ultra-flair-usb-128-gb-86f0d157-5913-4075-ab37-44591fed285c/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sandisk-ultra-flair-usb-128-gb-86f0d157-5913-4075-ab37-44591fed285c/image-2.jpg',
    ],
  },
  {
    id: '87c09498-67b8-43d0-933a-3e82588e8776',
    name: 'Logitech MX Anywhere 3S',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 30,
    price: 325000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-mx-anywhere-3s-87c09498-67b8-43d0-933a-3e82588e8776/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-mx-anywhere-3s-87c09498-67b8-43d0-933a-3e82588e8776/image-2.jpg',
    ],
  },
  {
    id: '8dfc851e-e9e4-461b-ac8e-2b2bf296f476',
    name: 'Amazfit GTS 4 Mini',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 12,
    price: 1110000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/amazfit-gts-4-mini-8dfc851e-e9e4-461b-ac8e-2b2bf296f476/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/amazfit-gts-4-mini-8dfc851e-e9e4-461b-ac8e-2b2bf296f476/image-2.jpg',
    ],
  },
  {
    id: '90983175-8218-4b0a-9a05-1d02acbd0289',
    name: 'Amazfit Bip 5',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 42,
    price: 540000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/amazfit-bip-5-90983175-8218-4b0a-9a05-1d02acbd0289/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/amazfit-bip-5-90983175-8218-4b0a-9a05-1d02acbd0289/image-2.jpg',
    ],
  },
  {
    id: '90a09854-a33d-41e4-80b7-c9dd1ae0df25',
    name: 'ASUS TUF Gaming VG27AQ1A',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 24,
    price: 2490000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-tuf-gaming-vg27aq1a-90a09854-a33d-41e4-80b7-c9dd1ae0df25/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-tuf-gaming-vg27aq1a-90a09854-a33d-41e4-80b7-c9dd1ae0df25/image-2.jpg',
    ],
  },
  {
    id: '914852e5-6e24-45b6-9089-fad177951ce0',
    name: 'Google Pixel 9a',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 23,
    price: 3350000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/google-pixel-9a-914852e5-6e24-45b6-9089-fad177951ce0/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/google-pixel-9a-914852e5-6e24-45b6-9089-fad177951ce0/image-2.jpg',
    ],
  },
  {
    id: '95b6a436-74f4-4788-bdc9-b7cf842c1da5',
    name: 'Fujifilm X-S20 con lente 15-45 mm',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 22,
    price: 5000000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/fujifilm-x-s20-con-lente-15-45-mm-95b6a436-74f4-4788-bdc9-b7cf842c1da5/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/fujifilm-x-s20-con-lente-15-45-mm-95b6a436-74f4-4788-bdc9-b7cf842c1da5/image-2.jpg',
    ],
  },
  {
    id: '98323905-0ee1-4328-810d-aa4cd6c2689a',
    name: 'Keychron K2 teclado mecánico',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 33,
    price: 380000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/keychron-k2-teclado-mecanico-98323905-0ee1-4328-810d-aa4cd6c2689a/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/keychron-k2-teclado-mecanico-98323905-0ee1-4328-810d-aa4cd6c2689a/image-2.jpg',
    ],
  },
  {
    id: '9e45e7b4-71ba-4af7-a00d-3c6e6a139ec9',
    name: 'Nikon Z30 con lente 16-50 mm',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 19,
    price: 4350000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/nikon-z30-con-lente-16-50-mm-9e45e7b4-71ba-4af7-a00d-3c6e6a139ec9/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/nikon-z30-con-lente-16-50-mm-9e45e7b4-71ba-4af7-a00d-3c6e6a139ec9/image-2.jpg',
    ],
  },
  {
    id: '9e76e89e-95f7-4444-a7c5-cc723d7fe723',
    name: 'Garmin Forerunner 165',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 25,
    price: 1680000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/garmin-forerunner-165-9e76e89e-95f7-4444-a7c5-cc723d7fe723/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/garmin-forerunner-165-9e76e89e-95f7-4444-a7c5-cc723d7fe723/image-2.jpg',
    ],
  },
  {
    id: '9f781395-e4e9-4fef-9850-a8d0ec3033cf',
    name: 'Lenovo Tab M9',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 22,
    price: 400000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lenovo-tab-m9-9f781395-e4e9-4fef-9850-a8d0ec3033cf/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lenovo-tab-m9-9f781395-e4e9-4fef-9850-a8d0ec3033cf/image-2.jpg',
    ],
  },
  {
    id: 'a2b51c95-a63b-4786-913c-7a87d6f5d84f',
    name: 'AOC 24B2XH 24 pulgadas',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 14,
    price: 1130000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/aoc-24b2xh-24-pulgadas-a2b51c95-a63b-4786-913c-7a87d6f5d84f/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/aoc-24b2xh-24-pulgadas-a2b51c95-a63b-4786-913c-7a87d6f5d84f/image-2.png',
    ],
  },
  {
    id: 'a6733ae9-cf9b-4658-91af-2c951da64f98',
    name: 'Samsung Odyssey OLED G8',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 35,
    price: 3510000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-odyssey-oled-g8-a6733ae9-cf9b-4658-91af-2c951da64f98/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-odyssey-oled-g8-a6733ae9-cf9b-4658-91af-2c951da64f98/image-2.jpg',
    ],
  },
  {
    id: 'a8284cf9-bb06-40f6-b873-befb62baaf0f',
    name: 'LG UltraWide 34WP65C',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 32,
    price: 3170000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lg-ultrawide-34wp65c-a8284cf9-bb06-40f6-b873-befb62baaf0f/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lg-ultrawide-34wp65c-a8284cf9-bb06-40f6-b873-befb62baaf0f/image-2.jpg',
    ],
  },
  {
    id: 'a989f39d-ab59-4c84-9ee2-112fbeefdd26',
    name: 'Xiaomi 14T',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 26,
    price: 3850000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-14t-a989f39d-ab59-4c84-9ee2-112fbeefdd26/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-14t-a989f39d-ab59-4c84-9ee2-112fbeefdd26/image-2.jpg',
    ],
  },
  {
    id: 'aa92cdd9-0848-4d57-9e26-8bd5ae8d890f',
    name: 'Razer DeathAdder Essential',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 27,
    price: 270000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/razer-deathadder-essential-aa92cdd9-0848-4d57-9e26-8bd5ae8d890f/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/razer-deathadder-essential-aa92cdd9-0848-4d57-9e26-8bd5ae8d890f/image-2.jpg',
    ],
  },
  {
    id: 'afed9253-2b7b-4980-ab07-7da742cc8f79',
    name: 'OnePlus Nord CE4 Lite',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 20,
    price: 2850000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/oneplus-nord-ce4-lite-afed9253-2b7b-4980-ab07-7da742cc8f79/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/oneplus-nord-ce4-lite-afed9253-2b7b-4980-ab07-7da742cc8f79/image-2.jpg',
    ],
  },
  {
    id: 'b0bf42c4-2181-46fc-bb6c-400f499b366a',
    name: 'Canon PowerShot ELPH 360 HS',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 38,
    price: 1100000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/canon-powershot-elph-360-hs-b0bf42c4-2181-46fc-bb6c-400f499b366a/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/canon-powershot-elph-360-hs-b0bf42c4-2181-46fc-bb6c-400f499b366a/image-2.jpg',
    ],
  },
  {
    id: 'b25f5e92-ab46-404a-85fe-c86dd5f20827',
    name: 'Ubiquiti UniFi U6+ access point',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 11,
    price: 1250000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/ubiquiti-unifi-u6-access-point-b25f5e92-ab46-404a-85fe-c86dd5f20827/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/ubiquiti-unifi-u6-access-point-b25f5e92-ab46-404a-85fe-c86dd5f20827/image-2.jpg',
    ],
  },
  {
    id: 'c4183863-20a2-4788-961f-68419110ca20',
    name: 'Dell P2422H 24 pulgadas',
    description:
      'Monitor de imagen nítida con soporte ergonómico y conexiones para equipos modernos. Categoría: monitor.',
    quantity: 16,
    price: 1470000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/dell-p2422h-24-pulgadas-c4183863-20a2-4788-961f-68419110ca20/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/dell-p2422h-24-pulgadas-c4183863-20a2-4788-961f-68419110ca20/image-2.jpg',
    ],
  },
  {
    id: 'c6159aaf-d92f-426c-94b5-92378da0552b',
    name: 'TP-Link Deco X20 pack de 2',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 37,
    price: 815000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-deco-x20-pack-de-2-c6159aaf-d92f-426c-94b5-92378da0552b/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-deco-x20-pack-de-2-c6159aaf-d92f-426c-94b5-92378da0552b/image-2.jpg',
    ],
  },
  {
    id: 'c65e232e-0934-4dbe-95fa-e8fd8df1ec56',
    name: 'Huawei Watch Fit 3',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 19,
    price: 1300000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/huawei-watch-fit-3-c65e232e-0934-4dbe-95fa-e8fd8df1ec56/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/huawei-watch-fit-3-c65e232e-0934-4dbe-95fa-e8fd8df1ec56/image-2.jpg',
    ],
  },
  {
    id: 'c689931c-fa4c-403b-9400-60c3ae87aa05',
    name: 'Xiaomi Smart Band 9',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 36,
    price: 160000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-smart-band-9-c689931c-fa4c-403b-9400-60c3ae87aa05/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-smart-band-9-c689931c-fa4c-403b-9400-60c3ae87aa05/image-2.jpg',
    ],
  },
  {
    id: 'c7fc727e-9f8b-4730-b83e-1736071aebc5',
    name: 'Dell Inspiron 14',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 26,
    price: 4400000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/dell-inspiron-14-c7fc727e-9f8b-4730-b83e-1736071aebc5/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/dell-inspiron-14-c7fc727e-9f8b-4730-b83e-1736071aebc5/image-2.jpg',
    ],
  },
  {
    id: 'cc07acc8-3452-4436-b291-7970e2e34128',
    name: 'Logitech M170 mouse inalámbrico',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 15,
    price: 50000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-m170-mouse-inalambrico-cc07acc8-3452-4436-b291-7970e2e34128/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-m170-mouse-inalambrico-cc07acc8-3452-4436-b291-7970e2e34128/image-2.jpg',
    ],
  },
  {
    id: 'cf86d5d2-e68d-466e-9a8d-0d20001470de',
    name: 'Sony WF-C510',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 41,
    price: 610000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-wf-c510-cf86d5d2-e68d-466e-9a8d-0d20001470de/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/sony-wf-c510-cf86d5d2-e68d-466e-9a8d-0d20001470de/image-2.jpg',
    ],
  },
  {
    id: 'cfcc6e96-974a-4f61-9cbe-a5cdbebca714',
    name: 'Lenovo ThinkBook 14',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 30,
    price: 5050000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lenovo-thinkbook-14-cfcc6e96-974a-4f61-9cbe-a5cdbebca714/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/lenovo-thinkbook-14-cfcc6e96-974a-4f61-9cbe-a5cdbebca714/image-2.jpg',
    ],
  },
  {
    id: 'd38232d3-f35b-46a8-943c-17542c3fe3d4',
    name: 'Samsung T7 SSD portátil 1 TB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 41,
    price: 845000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-t7-ssd-portatil-1-tb-d38232d3-f35b-46a8-943c-17542c3fe3d4/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-t7-ssd-portatil-1-tb-d38232d3-f35b-46a8-943c-17542c3fe3d4/image-2.jpg',
    ],
  },
  {
    id: 'd8b166af-c78e-4393-a89e-695a94bdaa09',
    name: 'Canon EOS R6 Mark II cuerpo',
    description:
      'Cámara digital para fotografía y video con controles creativos y enfoque preciso. Categoría: cámara.',
    quantity: 28,
    price: 6300000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/canon-eos-r6-mark-ii-cuerpo-d8b166af-c78e-4393-a89e-695a94bdaa09/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/canon-eos-r6-mark-ii-cuerpo-d8b166af-c78e-4393-a89e-695a94bdaa09/image-2.jpg',
    ],
  },
  {
    id: 'd8e46069-d2c3-485e-b401-aa047f01df93',
    name: 'TP-Link Archer AX23 Wi-Fi 6',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 31,
    price: 525000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-archer-ax23-wi-fi-6-d8e46069-d2c3-485e-b401-aa047f01df93/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/tp-link-archer-ax23-wi-fi-6-d8e46069-d2c3-485e-b401-aa047f01df93/image-2.jpg',
    ],
  },
  {
    id: 'd9b721e8-fa9e-4a08-9bdb-53ee90c7ed6e',
    name: 'Xiaomi Mesh System AX3000',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 34,
    price: 670000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-mesh-system-ax3000-d9b721e8-fa9e-4a08-9bdb-53ee90c7ed6e/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-mesh-system-ax3000-d9b721e8-fa9e-4a08-9bdb-53ee90c7ed6e/image-2.jpg',
    ],
  },
  {
    id: 'e08a6db7-3c57-4d2c-85bd-5409f6a38cad',
    name: 'Xiaomi Redmi Note 14',
    description:
      'Smartphone con conectividad 5G, cámara de alta resolución y batería de larga duración. Categoría: teléfono inteligente.',
    quantity: 14,
    price: 1850000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-redmi-note-14-e08a6db7-3c57-4d2c-85bd-5409f6a38cad/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-redmi-note-14-e08a6db7-3c57-4d2c-85bd-5409f6a38cad/image-2.jpg',
    ],
  },
  {
    id: 'e3ea4479-ef82-4bf7-a35b-3ab3d1608089',
    name: 'Samsung Galaxy Watch FE',
    description:
      'Reloj inteligente con seguimiento de actividad, notificaciones y monitoreo de salud. Categoría: reloj inteligente.',
    quantity: 22,
    price: 1490000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-watch-fe-e3ea4479-ef82-4bf7-a35b-3ab3d1608089/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-watch-fe-e3ea4479-ef82-4bf7-a35b-3ab3d1608089/image-2.jpg',
    ],
  },
  {
    id: 'ef442c4b-584d-4a94-b10d-314e9965f14f',
    name: 'Acer Aspire 5',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 16,
    price: 2450000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/acer-aspire-5-ef442c4b-584d-4a94-b10d-314e9965f14f/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/acer-aspire-5-ef442c4b-584d-4a94-b10d-314e9965f14f/image-2.jpg',
    ],
  },
  {
    id: 'efba0a15-dc81-4288-bd65-7d369444057c',
    name: 'Samsung Galaxy Buds FE',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 9,
    price: 740000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-buds-fe-efba0a15-dc81-4288-bd65-7d369444057c/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/samsung-galaxy-buds-fe-efba0a15-dc81-4288-bd65-7d369444057c/image-2.jpg',
    ],
  },
  {
    id: 'f54d9c7b-dd20-4516-a63c-7756db43e403',
    name: 'HP Pavilion 14',
    description:
      'Portátil para productividad, estudio y entretenimiento con almacenamiento de estado sólido. Categoría: computador portátil.',
    quantity: 24,
    price: 3750000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/hp-pavilion-14-f54d9c7b-dd20-4516-a63c-7756db43e403/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/hp-pavilion-14-f54d9c7b-dd20-4516-a63c-7756db43e403/image-2.jpg',
    ],
  },
  {
    id: 'f8de9595-9fc6-4404-9976-7f4421a286ea',
    name: 'Xiaomi Pad 6',
    description:
      'Tableta versátil para lectura, videollamadas, trabajo y contenido multimedia. Categoría: tableta.',
    quantity: 40,
    price: 2680000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-pad-6-f8de9595-9fc6-4404-9976-7f4421a286ea/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/xiaomi-pad-6-f8de9595-9fc6-4404-9976-7f4421a286ea/image-2.jpg',
    ],
  },
  {
    id: 'f90bed7e-c2a4-4b0f-9074-83616e6e090d',
    name: 'WD My Passport SSD 2 TB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 15,
    price: 1415000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/wd-my-passport-ssd-2-tb-f90bed7e-c2a4-4b0f-9074-83616e6e090d/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/wd-my-passport-ssd-2-tb-f90bed7e-c2a4-4b0f-9074-83616e6e090d/image-2.jpg',
    ],
  },
  {
    id: 'f9a020c8-3d2d-41a0-8b9e-764112eae828',
    name: 'JBL Tune 510BT',
    description:
      'Audífonos cómodos con sonido estéreo, micrófono integrado y controles de reproducción. Categoría: audífonos.',
    quantity: 29,
    price: 90000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/jbl-tune-510bt-f9a020c8-3d2d-41a0-8b9e-764112eae828/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/jbl-tune-510bt-f9a020c8-3d2d-41a0-8b9e-764112eae828/image-2.jpg',
    ],
  },
  {
    id: 'f9edaa19-666a-4096-b925-73a82831085e',
    name: 'ASUS ZenWiFi XT9 pack de 2',
    description:
      'Dispositivo de red para una conexión estable y cobertura inalámbrica confiable. Categoría: equipo de red.',
    quantity: 14,
    price: 1395000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-zenwifi-xt9-pack-de-2-f9edaa19-666a-4096-b925-73a82831085e/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/asus-zenwifi-xt9-pack-de-2-f9edaa19-666a-4096-b925-73a82831085e/image-2.jpg',
    ],
  },
  {
    id: 'f9f9afa0-3a2f-48ca-a4b0-ec5f7c69c55d',
    name: 'Logitech MX Master 3S',
    description:
      'Accesorio diseñado para mejorar la comodidad y productividad en el escritorio. Categoría: periférico de computador.',
    quantity: 42,
    price: 545000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-mx-master-3s-f9f9afa0-3a2f-48ca-a4b0-ec5f7c69c55d/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/logitech-mx-master-3s-f9f9afa0-3a2f-48ca-a4b0-ec5f7c69c55d/image-2.jpg',
    ],
  },
  {
    id: 'fccf04ee-95df-49e8-9ea5-1aca8cc61641',
    name: 'WD Elements portátil 1 TB',
    description:
      'Almacenamiento confiable para respaldos, archivos y transferencia rápida de datos. Categoría: unidad de almacenamiento.',
    quantity: 35,
    price: 465000,
    images: [
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/wd-elements-portatil-1-tb-fccf04ee-95df-49e8-9ea5-1aca8cc61641/image-1.jpg',
      'https://store-bucket-danielseb93.s3.us-east-2.amazonaws.com/products/wd-elements-portatil-1-tb-fccf04ee-95df-49e8-9ea5-1aca8cc61641/image-2.jpg',
    ],
  },
];

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The reproducible test-product seed cannot run in production');
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL must be set before running the seed');
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  try {
    for (const product of products) {
      await prisma.product.upsert({
        where: { id: product.id },
        create: product,
        update: {
          name: product.name,
          description: product.description,
          quantity: product.quantity,
          price: product.price,
          images: product.images,
        },
      });
    }
    console.log(`Seeded ${products.length} reproducible products.`);
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error('Product seed failed:', error);
  process.exitCode = 1;
});
