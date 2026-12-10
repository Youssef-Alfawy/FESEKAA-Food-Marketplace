// Static UI presentation metadata (no restaurant/meal/review catalog data)

export const WELCOME_IMAGES = [
  "./images/welcome-slide-4.jpeg",
  "./images/welcome-slide-2.jpeg",
  "./images/welcome-slide-3.jpeg",
  "./images/welcome-slide-1.jpeg",
];

export const AVATAR_ASSETS = {
  avatar_male: {
    key: "avatar_male",
    label: "Male",
    src: "./images/avatar_male.jfif",
    alt: "Male profile avatar",
  },
  avatar_female: {
    key: "avatar_female",
    label: "Female",
    src: "./images/avatar_female.jfif",
    alt: "Female profile avatar",
  },
};

export const MEAL_CATEGORIES = [
  "All",
  "Burgers",
  "Pizza",
  "Pasta",
  "Chicken",
  "Seafood",
  "Sandwiches",
  "Desserts",
  "Breakfast",
  "Drinks",
];

export const ORDER_STATUS_SEQUENCE = [
  {
    key: "Order Placed",
    label: "Order Placed",
    delayMs: 0,
    tone: "info",
    iconKey: "placed",
    message: "Your order has been received and recorded.",
  },
  {
    key: "Preparing",
    label: "Preparing",
    delayMs: 15000,
    tone: "warning",
    iconKey: "preparing",
    message: "The restaurant is preparing your order.",
  },
  {
    key: "On the Way",
    label: "On the Way",
    delayMs: 75000,
    tone: "accent",
    iconKey: "ontheway",
    message: "Your order has left the restaurant and is on its way.",
  },
  {
    key: "Delivered",
    label: "Delivered",
    delayMs: 135000,
    tone: "success",
    iconKey: "delivered",
    message: "Your order has arrived. Enjoy your meal.",
  },
];

export const FEATURED_COLLECTIONS = [
  {
    id: "col-seafood",
    title: "Coastal Seafood",
    subtitle: "Fresh catches & shrimp tagines",
    category: "Seafood",
    image: "./images/shrimp_tagine.jfif",
  },
  {
    id: "col-sandwiches",
    title: "Savory Feteer & Rolls",
    subtitle: "Alexandrian pies & street classics",
    category: "Sandwiches",
    image: "./images/pastrami_feteer.avif",
  },
  {
    id: "col-pizza",
    title: "Wood-Fired Pizza",
    subtitle: "Italian crusts & rich toppings",
    category: "Pizza",
    image: "./images/margherita_pizza.avif",
  },
  {
    id: "col-desserts",
    title: "Patisserie & Sweets",
    subtitle: "Knafeh, Om Ali & eclairs",
    category: "Desserts",
    image: "./images/Knafeh_with_pistachio.jfif",
  },
];

export const MARKETPLACE_HIGHLIGHTS = [
  {
    icon: "fa-solid fa-store",
    title: "17 Local Partners",
    description: "Alexandria kitchens, patisseries, cafés, and seafood spots in one place.",
  },
  {
    icon: "fa-solid fa-bag-shopping",
    title: "Multi-Restaurant Cart",
    description: "Order from multiple kitchens together; each generates an independent order.",
  },
  {
    icon: "fa-solid fa-wand-magic-sparkles",
    title: "Surprise Me Discovery",
    description: "Reveal an available dish across participating kitchens when undecided.",
  },
  {
    icon: "fa-solid fa-heart",
    title: "Account Favorites",
    description: "Save favorite meals and restaurants privately under your personal account.",
  },
  {
    icon: "fa-solid fa-money-bill-wave",
    title: "Fixed 25 EGP Fee",
    description: "Transparent menu pricing with a fixed 25 EGP delivery fee per order.",
  },
  {
    icon: "fa-solid fa-handshake",
    title: "Cash on Delivery",
    description: "Pay comfortably in cash when your Alexandria order arrives at your door.",
  },
  {
    icon: "fa-solid fa-bell",
    title: "In-App Updates",
    description: "Follow placed orders with instant in-app notifications at each milestone.",
  },
  {
    icon: "fa-solid fa-list-check",
    title: "Live Order Timeline",
    description: "Track your order cleanly from Placed and Preparing to On the Way and Delivered.",
  },
  {
    icon: "fa-solid fa-utensils",
    title: "Curated Local Menus",
    description: "Compare offer prices side by side across burgers, pizza, seafood, and feteer.",
  },
  {
    icon: "fa-solid fa-location-dot",
    title: "Neighborhood Filter",
    description: "Jump straight to Sporting, Raml Station, Attarin, Stanley, or El Max.",
  },
  {
    icon: "fa-solid fa-circle-half-stroke",
    title: "Light & Dark Modes",
    description: "Switch between warm editorial Light Mode and Spice Midnight Dark Mode anytime.",
  },
];

export const ALEXANDRIA_NEIGHBORHOODS = [
  { name: "Raml Station", query: "Raml Station" },
  { name: "Sporting", query: "Sporting" },
  { name: "Attarin", query: "Attarin" },
  { name: "Stanley", query: "Stanley" },
  { name: "El Bahriya", query: "El Bahriya" },
  { name: "Mostafa Kamel", query: "Mostafa Kamel" },
  { name: "El Max", query: "El Max" },
  { name: "Azarita", query: "Azarita" },
];

export const FAQ_ITEMS = [
  {
    id: "faq-place-order",
    question: "How can I place an order?",
    answer:
      "Browse available restaurants, choose the food you want, add items to your cart or use Buy Now, and proceed to Checkout. You must sign in before placing an order.",
  },
  {
    id: "faq-multi-restaurant",
    question: "Can I order from more than one restaurant at the same time?",
    answer:
      "Yes. You can add meals from multiple available restaurants to your cart. Your cart organizes items by restaurant, and Checkout creates a separate independent order with its own 25 EGP delivery fee for each restaurant.",
  },
  {
    id: "faq-payment-methods",
    question: "What payment methods are available?",
    answer:
      "Cash on Delivery is currently available. Card Payment is not available yet and is marked Coming Soon.",
  },
  {
    id: "faq-delivery-fee",
    question: "How much is the delivery fee?",
    answer: "The delivery fee is a fixed 25 EGP per order.",
  },
  {
    id: "faq-restaurant-availability",
    question: "Can I order from every restaurant listed?",
    answer:
      "You can explore all listed restaurants, but you can place orders only from restaurants currently available for ordering. Unavailable restaurants remain visible for browsing, but their meals cannot be added to your order.",
  },
  {
    id: "faq-surprise-me",
    question: "What is Surprise Me?",
    answer:
      "Surprise Me helps you discover a food option from the available items and offers in the marketplace when you are not sure what to choose.",
  },
  {
    id: "faq-favorites",
    question: "Can I save my favorite food items?",
    answer:
      "Yes. You can add and remove food items and restaurants from Favorites. Your Favorites are associated with your account.",
  },
  {
    id: "faq-previous-orders",
    question: "Where can I see my previous orders?",
    answer:
      "Open the My Orders section while signed in to view orders created through your account.",
  },
  {
    id: "faq-follow-order",
    question: "Can I follow my order?",
    answer:
      "You can view the order status steps and in-app notifications available in the application for orders created in your account.",
  },
  {
    id: "faq-food-allergy",
    question: "What should I do if I have a food allergy?",
    answer:
      "Please contact the restaurant directly to confirm ingredients and preparation methods before placing your order.",
  },
];

export const LOCAL_IMAGE_OPTIONS = [
  { label: "3m Samir Logo", value: "./images/3m_samir.jfif" },
  { label: "Maestro Burger Logo", value: "./images/maestro_logo.jfif" },
  { label: "Buffalo Burger Logo", value: "./images/buffalo-burger_logo.jfif" },
  { label: "Ma Sera Logo", value: "./images/masera_logo.jfif" },
  { label: "Santa Lucia Logo", value: "./images/santalucia_logo.jfif" },
  { label: "Koshary El Tahrir Logo", value: "./images/eltahrir_logo.jfif" },
  { label: "Talaat Patisserie Logo", value: "./images/talaat_logo.jfif" },
  { label: "Oishi Sushi Logo", value: "./images/oishi_logo.png" },
  { label: "Kadoura Logo", value: "./images/kadoura_logo.jfif" },
  { label: "Zephere Seafood Logo", value: "./images/Zephere_Seafood_Logo.jfif" },
  { label: "Classic Beef Burger", value: "./images/classic_beef_burger.avif" },
  { label: "Crispy Chicken Burger", value: "./images/crispy_chicken_burger.jfif" },
  { label: "Margherita Pizza", value: "./images/margherita_pizza.avif" },
  { label: "Pepperoni Pizza", value: "./images/pepperoni_pizza.jfif" },
  { label: "Chicken Alfredo Pasta", value: "./images/chicken_alfredo_pasta.jfif" },
  { label: "Classic Koshary", value: "./images/Kosharyl.jfif" },
  { label: "Sushi Platter", value: "./images/sushi_platter.jfif" },
  { label: "Grilled Fish", value: "./images/grilled_fish.jfif" },
  { label: "Shrimp Tagine", value: "./images/shrimp_tagine.jfif" },
  { label: "Meat Feteer", value: "./images/meat_feteer.jfif" },
  { label: "Pistachio Knafeh", value: "./images/Knafeh_with_pistachio.jfif" },
  { label: "Om Ali", value: "./images/Egyptian_bread_pudding..jfif" },
  { label: "Egyptian Breakfast", value: "./images/Egyptian_breakfast.jpg" },
  { label: "Mixed Grill", value: "./images/mixed_grill.jfif" },
  { label: "Hawawshi", value: "./images/hawawshi.jfif" },
];
