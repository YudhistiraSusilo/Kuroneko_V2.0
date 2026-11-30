import agedashiTofu from '../assets/images/agedashi tofu.png';
import chickenKaraage from '../assets/images/chicken karaage.png';
import edamame from '../assets/images/edamame.png';
import gyoza from '../assets/images/gyoza.png';
import hamachiSashimi from '../assets/images/hamachi sashimi_n.png';
import genmaicha from '../assets/images/iced genmaicha.png';
import ramune from '../assets/images/iced ramune.png';
import californiaRoll from '../assets/images/kuroneko_california_roll_1200x800.png';
import ebiTempuraRoll from '../assets/images/kuroneko_ebi_tempura_roll_1200x800.png';
import salmonAburiRoll from '../assets/images/kuroneko_salmon_aburi_roll_1200x800.png';
import misoRamen from '../assets/images/miso ramen.png';
import shoyuRamen from '../assets/images/shoyu ramen_n.png';
import spicyMisoRamen from '../assets/images/spicy miso ramen_n.png';
import tonkotsuRamen from '../assets/images/tonkotsu ramen.png';
import sabaSashimi from '../assets/images/saba sashimi_n.png';
import salmonSashimi from '../assets/images/salmon sashimi_n.png';
import tunaSashimi from '../assets/images/tuna sashimi_n.png';
import unagiNigiri from '../assets/images/unagi nigiri.png';
import tunaNigiri from '../assets/images/kuroneko_tuna_nigiri_1200x800.png';
import yuzuSoda from '../assets/images/yuzu soda.png';
import matchaLatte from '../assets/images/matcha latte.png';
import type { ImageSourcePropType } from 'react-native';

export type MenuCategory = 'Sushi' | 'Sashimi' | 'Ramen' | 'Drinks' | 'Side dishes';
export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  available?: boolean;
  image?: ImageSourcePropType;
};

export const menuCategories = ['All dishes', 'Sushi', 'Sashimi', 'Ramen', 'Drinks', 'Side dishes'] as const;
export type MenuFilter = (typeof menuCategories)[number];

export const menuItems: MenuItem[] = [
  { id: 'dish-1', name: 'Shoyu Ramen', description: 'Clear soy broth, springy noodles, and tender chashu.', price: 68000, category: 'Ramen', image: shoyuRamen },
  { id: 'dish-2', name: 'Tuna Nigiri', description: 'Fresh tuna over hand-pressed seasoned rice.', price: 54000, category: 'Sushi', image: tunaNigiri },
  { id: 'dish-3', name: 'Salmon Aburi Roll', description: 'Seared salmon roll finished with a savory glaze.', price: 58000, category: 'Sushi', image: salmonAburiRoll },
  { id: 'dish-4', name: 'Gyoza (5 pcs)', description: 'Pan-seared dumplings served with dipping sauce.', price: 32000, category: 'Side dishes', image: gyoza },
  { id: 'dish-5', name: 'California Roll', description: 'Crab, avocado, and cucumber with seasoned rice.', price: 52000, category: 'Sushi', image: californiaRoll },
  { id: 'dish-6', name: 'Ebi Tempura Roll', description: 'Crispy prawn tempura with cucumber and house sauce.', price: 62000, category: 'Sushi', image: ebiTempuraRoll },
  { id: 'dish-7', name: 'Hamachi Sashimi', description: 'Five slices of delicately rich yellowtail.', price: 76000, category: 'Sashimi', image: hamachiSashimi },
  { id: 'dish-8', name: 'Salmon Sashimi', description: 'Five slices of fresh salmon, served chilled.', price: 68000, category: 'Sashimi', image: salmonSashimi },
  { id: 'dish-9', name: 'Tuna Sashimi', description: 'Five clean, buttery cuts of bluefin tuna.', price: 78000, category: 'Sashimi', image: tunaSashimi },
  { id: 'dish-10', name: 'Saba Sashimi', description: 'Lightly cured mackerel with grated ginger.', price: 62000, category: 'Sashimi', image: sabaSashimi },
  { id: 'dish-11', name: 'Tonkotsu Ramen', description: 'Slow-simmered pork broth with noodles and chashu.', price: 78000, category: 'Ramen', image: tonkotsuRamen },
  { id: 'dish-12', name: 'Miso Ramen', description: 'Comforting miso broth topped with corn and scallions.', price: 70000, category: 'Ramen', image: misoRamen },
  { id: 'dish-13', name: 'Spicy Miso Ramen', description: 'Miso broth with chili oil, noodles, and minced pork.', price: 74000, category: 'Ramen', image: spicyMisoRamen },
  { id: 'dish-14', name: 'Yuzu Soda', description: 'Sparkling citrus drink with fragrant Japanese yuzu.', price: 28000, category: 'Drinks', image: yuzuSoda },
  { id: 'dish-15', name: 'Matcha Latte', description: 'Smooth green tea with lightly sweetened milk.', price: 32000, category: 'Drinks', image: matchaLatte },
  { id: 'dish-16', name: 'Iced Genmaicha', description: 'Chilled toasted rice green tea, served unsweetened.', price: 24000, category: 'Drinks', image: genmaicha },
  { id: 'dish-17', name: 'Ramune', description: 'Classic Japanese marble soda, served ice cold.', price: 26000, category: 'Drinks', image: ramune },
  { id: 'dish-18', name: 'Chicken Karaage', description: 'Japanese-style fried chicken with lemon.', price: 42000, category: 'Side dishes', image: chickenKaraage },
  { id: 'dish-19', name: 'Agedashi Tofu', description: 'Crisp tofu in a warm, savory dashi broth.', price: 36000, category: 'Side dishes', image: agedashiTofu },
  { id: 'dish-20', name: 'Edamame', description: 'Steamed young soybeans with flaky sea salt.', price: 26000, category: 'Side dishes', image: edamame },
  { id: 'dish-21', name: 'Unagi Nigiri', description: 'Grilled eel glazed with sweet soy on seasoned rice.', price: 64000, category: 'Sushi', image: unagiNigiri },
];
