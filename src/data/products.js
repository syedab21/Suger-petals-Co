export const categories = ['All', 'Cakes', 'Bento', 'Cupcakes', 'Brownies', 'Cookies'];

export const products = [
  {
    name: 'Truffle Chocolate Cake',
    category: 'Cakes',
    description: 'A dark, glossy classic',
    emoji: '🍫',
    type: 'cocoa',
    image: '/images/cakes/chocolate-heart-truffle.jpeg',
  },
  {
    name: 'Chocolate Kunafa Pistachio',
    category: 'Cakes',
    description: 'Crisp, creamy, unexpected',
    emoji: '💚',
    type: 'pistachio',
    image: '/images/bento/pistachio-crescent-boxes.jpeg',
  },
  {
    name: 'Rasmalai Cake',
    category: 'Cakes',
    description: 'Cardamom · saffron · cream',
    emoji: '🌼',
    type: 'saffron',
    image: '/images/cakes/ivory-floral-pearl.jpeg',
  },
  {
    name: 'Biscoff Cheesecake',
    category: 'Cakes',
    description: 'Caramel biscuit cloud',
    emoji: '🍯',
    type: 'biscoff',
  },
  {
    name: 'Bento Cakes — All Types',
    category: 'Bento',
    description: 'Small cake, big feeling',
    emoji: '🎀',
    type: 'bento',
    image: '/images/bento/sweet-as-you-heart.jpeg',
  },
  {
    name: 'Cupcakes',
    category: 'Cupcakes',
    description: 'Little celebrations',
    emoji: '🧁',
    type: 'cupcake',
    image: '/images/cupcakes/blue-gold-floral-dozen.jpeg',
  },
  {
    name: 'Brownies',
    category: 'Brownies',
    description: 'Warm, fudgy squares',
    emoji: '🍪',
    type: 'brownie',
  },
  {
    name: 'Delicious Butter Cookies',
    category: 'Cookies',
    description: 'Baked golden, buttery',
    emoji: '✨',
    type: 'cookie',
  },
  {
    name: 'Opera Cake',
    category: 'Cakes',
    description: 'Layers worth lingering over',
    emoji: '☕',
    type: 'opera',
  },
  {
    name: 'Ferrero Rocher Cake',
    category: 'Cakes',
    description: 'Hazelnut, chocolate, more',
    emoji: '🌰',
    type: 'hazelnut',
  },
  {
    name: 'Strawberry Berry Cake',
    category: 'Cakes',
    description: 'Bright berries, soft sponge',
    emoji: '🍓',
    type: 'berry',
    image: '/images/cakes/pink-pleated-floral.jpeg',
  },
  {
    name: 'Custom Themed Cakes',
    category: 'Bento',
    description: 'Made around your story',
    emoji: '🪄',
    type: 'custom',
    image: '/images/custom/fairy-garden-two-tier.jpeg',
  },
];

export const revealVariants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};
