import type { PageLayers } from '@/domain/pageLayers';
import { c, type Translate } from '@/i18n/text';
import { fillRound, print, printBrowser, type G } from './draw';

/** Texts of the sample product page. */
export const shopCopy = (t: Translate) => ({
  address: t(c('https://tienda.example/productos', 'https://shop.example/products')),
  brand: t(c('Tienda', 'Shop')),
  links: [t(c('Inicio', 'Home')), t(c('Productos', 'Products')), t(c('Contacto', 'Contact'))],
  title: t(c('Tenis azules', 'Blue sneakers')),
  text: t(c('Suela de goma y tela transpirable.', 'Rubber sole and breathable fabric.')),
  price: t(c('$1,299', '$79')),
  buy: t(c('Comprar', 'Buy')),
  cart: t(c('Carrito', 'Cart')),
  empty: t(c('Página en blanco', 'Blank page')),
  waiting: t(c('Esperando respuesta', 'Waiting for a response')),
});
export type ShopCopy = ReturnType<typeof shopCopy>;

/** Side view of a sneaker inside a box of `w` by `w * 0.6`. */
function sneaker(g: G, x: number, y: number, w: number) {
  const u = w / 100;
  const at = (px: number, py: number): [number, number] => [x + px * u, y + py * u];
  g.fillStyle = '#1463f5';
  g.beginPath();
  g.moveTo(...at(10, 45));
  g.bezierCurveTo(...at(7, 28), ...at(12, 14), ...at(22, 10));
  g.bezierCurveTo(...at(28, 16), ...at(34, 16), ...at(40, 9));
  g.bezierCurveTo(...at(52, 22), ...at(62, 29), ...at(80, 32));
  g.bezierCurveTo(...at(90, 34), ...at(93, 39), ...at(93, 46));
  g.closePath();
  g.fill();
  g.fillStyle = '#0038ad';
  g.beginPath();
  g.moveTo(...at(10, 45)); g.bezierCurveTo(...at(8, 32), ...at(11, 20), ...at(17, 14));
  g.bezierCurveTo(...at(20, 28), ...at(24, 38), ...at(36, 45)); g.closePath(); g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 1.7 * u;
  g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(...at(42 + i * 5.5, 15 + i * 4.2)); g.lineTo(...at(37 + i * 5.5, 22 + i * 4)); g.stroke(); }
  fillRound(g, ...at(7, 45), 88 * u, 8 * u, 4 * u, '#ffffff');
  fillRound(g, ...at(7, 50.5), 88 * u, 3 * u, 1.5 * u, '#9fb2d6');
}

const SERIF = '"Times New Roman", Times, serif';

/** Product page as a browser paints it with the layers it has. Designed on a 1600 x 900 screen. */
export function drawShop(g: G, w: number, h: number, copy: ShopCopy, layers: PageLayers, { cart = 0, pressed = false } = {}) {
  g.save();
  g.scale(w / 1600, h / 900);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 1600, 900);
  const top = printBrowser(g, 1600, copy.address);
  if (!layers.html) {
    g.restore();
    return;
  }
  if (layers.css) {
    g.fillStyle = '#04122e';
    g.fillRect(0, top, 1600, 104);
    print(g, copy.brand, 80, top + 54, { size: 44, color: '#ffffff', weight: 750 });
    copy.links.forEach((link, i) => print(g, link, 420 + i * 220, top + 54, { size: 30, color: '#dce8ff', weight: 520 }));
    print(g, `${copy.cart} (${cart})`, 1520, top + 54, { size: 30, color: cart ? '#ffc21a' : '#ffffff', align: 'right' });
    fillRound(g, 80, top + 164, 720, 560, 14, '#e4edff');
    sneaker(g, 130, top + 250, 620);
    print(g, copy.title, 870, top + 240, { size: 78, color: '#04122e', weight: 760, max: 650 });
    print(g, copy.text, 870, top + 330, { size: 33, color: '#3c4e70', weight: 460, max: 650 });
    print(g, copy.price, 870, top + 440, { size: 66, color: '#04122e', weight: 700 });
    fillRound(g, 870, top + 540, 400, 116, 10, pressed ? '#0038ad' : '#005cfd');
    print(g, copy.buy, 1070, top + 600, { size: 42, color: '#ffffff', align: 'center' });
  } else {
    // Default look: serif text, blue links and one element below the other.
    const serif = { font: SERIF, color: '#000000', weight: 400 };
    let x = 24;
    copy.links.forEach((link) => {
      print(g, link, x, top + 42, { ...serif, size: 36, color: '#0000ee' });
      const width = g.measureText(link).width;
      g.fillStyle = '#0000ee';
      g.fillRect(x, top + 60, width, 2.5);
      x += width + 16;
    });
    print(g, `${copy.cart} (${cart})`, x + 20, top + 42, { ...serif, size: 36 });
    sneaker(g, 24, top + 92, 440);
    print(g, copy.title, 24, top + 430, { ...serif, size: 74, weight: 700 });
    print(g, copy.text, 24, top + 515, { ...serif, size: 36 });
    print(g, copy.price, 24, top + 580, { ...serif, size: 36 });
    fillRound(g, 24, top + 625, 170, 58, 6, '#767676');
    fillRound(g, 26, top + 627, 166, 54, 5, pressed ? '#d0d0d0' : '#efefef');
    print(g, copy.buy, 109, top + 655, { size: 30, color: '#000000', font: 'Arial, sans-serif', weight: 400, align: 'center' });
  }
  g.restore();
}
