import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import User from "../models/User.js";
import Restaurant from "../models/Restaurant.js";
import Menu from "../models/Menu.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Review from "../models/Review.js";
import seedAdmin from "./seedAdmin.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

const RESTAURANTS_DATA = [
  {
    name: "Spice Route",
    location: "Connaught Place, New Delhi",
    ownerEmail: "owner.spiceroute@foodhub.com",
    cuisines: ["Indian"],
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    isOpen: true,
    deliveryTimeMins: 25,
    description: "Authentic North & South Indian delicacies prepared with fragrant ground spices and traditional clay ovens.",
    items: [
      {
        name: "Butter Chicken",
        price: 320,
        cuisine: "Indian",
        image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80",
        description: "Tender chicken cooked in a rich, buttery tomato gravy with fresh cream and aromatic spices.",
        isVeg: false,
        category: "Main",
        rating: 4.9,
        prepTimeMins: 25,
      },
      {
        name: "Paneer Tikka",
        price: 240,
        cuisine: "Indian",
        image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
        description: "Marinated cubes of cottage cheese grilled to smoky perfection with bell peppers and onions.",
        isVeg: true,
        category: "Starter",
        rating: 4.7,
        prepTimeMins: 20,
      },
      {
        name: "Hyderabadi Veg Biryani",
        price: 220,
        cuisine: "Indian",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
        description: "Fragrant basmati rice layered with spiced vegetables, saffron, and crispy fried onions.",
        isVeg: true,
        category: "Main",
        rating: 4.8,
        prepTimeMins: 30,
      },
      {
        name: "Dal Makhani",
        price: 190,
        cuisine: "Indian",
        image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
        description: "Slow-simmered black lentils and kidney beans enriched with butter and cream.",
        isVeg: true,
        category: "Main",
        rating: 4.6,
        prepTimeMins: 20,
      },
      {
        name: "Garlic Naan",
        price: 60,
        cuisine: "Indian",
        image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80",
        description: "Traditional tandoori flatbread brushed with crushed garlic, coriander, and melted butter.",
        isVeg: true,
        category: "Side",
        rating: 4.5,
        prepTimeMins: 10,
      },
      {
        name: "Masala Dosa",
        price: 120,
        cuisine: "Indian",
        image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80",
        description: "Crispy fermented crepe filled with spiced tempered potato mash, served with chutney and sambar.",
        isVeg: true,
        category: "Main",
        rating: 4.7,
        prepTimeMins: 15,
      },
      {
        name: "Gulab Jamun",
        price: 90,
        cuisine: "Indian",
        image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80",
        description: "Warm golden milk-solid dumplings soaked in rose and cardamom-scented sugar syrup.",
        isVeg: true,
        category: "Dessert",
        rating: 4.9,
        prepTimeMins: 10,
      },
      {
        name: "Mango Lassi",
        price: 80,
        cuisine: "Indian",
        image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=600&q=80",
        description: "Chilled sweet yogurt blend made with ripe Alphonso mangoes and a touch of saffron.",
        isVeg: true,
        category: "Beverage",
        rating: 4.8,
        prepTimeMins: 5,
      },
      {
        name: "Samosa Chaat",
        price: 90,
        cuisine: "Indian",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80",
        description: "Crushed spiced potato samosas topped with chickpea curry, sweet tamarind, and tangy mint chutneys.",
        isVeg: true,
        category: "Starter",
        rating: 4.6,
        prepTimeMins: 15,
      },
    ],
  },
  {
    name: "Bella Napoli",
    location: "Indiranagar, Bangalore",
    ownerEmail: "owner.bellanapoli@foodhub.com",
    cuisines: ["Italian"],
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    isOpen: true,
    deliveryTimeMins: 30,
    description: "Wood-fired Neapolitan pizzas, artisanal handmade pasta, and classic Italian desserts.",
    items: [
      {
        name: "Margherita Pizza",
        price: 290,
        cuisine: "Italian",
        image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80",
        description: "San Marzano tomato sauce, fresh mozzarella fior di latte, basil leaves, and extra virgin olive oil.",
        isVeg: true,
        category: "Main",
        rating: 4.9,
        prepTimeMins: 20,
      },
      {
        name: "Penne Arrabbiata",
        price: 260,
        cuisine: "Italian",
        image: "https://images.unsplash.com/photo-1621996346565-e3d5d6281084?auto=format&fit=crop&w=600&q=80",
        description: "Al dente penne tossed in fiery garlic, crushed red peppers, and ripe plum tomato sauce.",
        isVeg: true,
        category: "Main",
        rating: 4.6,
        prepTimeMins: 20,
      },
      {
        name: "Lasagna Classica",
        price: 340,
        cuisine: "Italian",
        image: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=600&q=80",
        description: "Layered pasta sheets with slow-cooked minced chicken bolognese, silky béchamel, and parmesan.",
        isVeg: false,
        category: "Main",
        rating: 4.8,
        prepTimeMins: 35,
      },
      {
        name: "Garlic Bread with Cheese",
        price: 120,
        cuisine: "Italian",
        image: "https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?auto=format&fit=crop&w=600&q=80",
        description: "Crusty Italian baguette slathered with garlic herb butter and melted mozzarella.",
        isVeg: true,
        category: "Side",
        rating: 4.7,
        prepTimeMins: 12,
      },
      {
        name: "Mushroom Risotto",
        price: 310,
        cuisine: "Italian",
        image: "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=600&q=80",
        description: "Creamy Arborio rice with wild sautéed mushrooms, white wine reduction, and aged parmesan.",
        isVeg: true,
        category: "Main",
        rating: 4.8,
        prepTimeMins: 25,
      },
      {
        name: "Tomato Basil Bruschetta",
        price: 160,
        cuisine: "Italian",
        image: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=600&q=80",
        description: "Toasted country bread topped with diced marinated tomatoes, fresh basil, and balsamic glaze.",
        isVeg: true,
        category: "Starter",
        rating: 4.5,
        prepTimeMins: 10,
      },
      {
        name: "Tiramisu",
        price: 190,
        cuisine: "Italian",
        image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80",
        description: "Espresso-soaked savoiardi ladyfingers layered with whipped mascarpone cream and cocoa dust.",
        isVeg: true,
        category: "Dessert",
        rating: 4.9,
        prepTimeMins: 10,
      },
      {
        name: "Vanilla Panna Cotta",
        price: 170,
        cuisine: "Italian",
        image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80",
        description: "Silky chilled sweet cream custard served with a tangy wild berry compote.",
        isVeg: true,
        category: "Dessert",
        rating: 4.6,
        prepTimeMins: 10,
      },
      {
        name: "Iced Lemon Mint Tea",
        price: 90,
        cuisine: "Italian",
        image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80",
        description: "Refreshing brewed black tea infused with Sicilian lemon juice and crushed garden mint.",
        isVeg: true,
        category: "Beverage",
        rating: 4.5,
        prepTimeMins: 5,
      },
    ],
  },
  {
    name: "Dragon Wok",
    location: "Bandra West, Mumbai",
    ownerEmail: "owner.dragonwok@foodhub.com",
    cuisines: ["Chinese", "Japanese"],
    image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    isOpen: true,
    deliveryTimeMins: 35,
    description: "Sizzling wok-tossed Pan-Asian noodles, Manchurian bowls, authentic sushi rolls, and hearty ramen.",
    items: [
      {
        name: "Veg Hakka Noodles",
        price: 180,
        cuisine: "Chinese",
        image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80",
        description: "Wok-tossed noodles with shredded cabbage, crunchy carrots, bell peppers, and scallions in light soy.",
        isVeg: true,
        category: "Main",
        rating: 4.7,
        prepTimeMins: 20,
      },
      {
        name: "Chilli Chicken",
        price: 280,
        cuisine: "Chinese",
        image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80",
        description: "Crispy chicken nuggets stir-fried with hot green chillies, garlic, and dark soy glaze.",
        isVeg: false,
        category: "Main",
        rating: 4.8,
        prepTimeMins: 25,
      },
      {
        name: "Veg Manchurian Dry",
        price: 210,
        cuisine: "Chinese",
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80",
        description: "Minced vegetable dumplings tossed in pungent ginger, garlic, and coriander sauce.",
        isVeg: true,
        category: "Starter",
        rating: 4.6,
        prepTimeMins: 20,
      },
      {
        name: "Classic Veg Fried Rice",
        price: 190,
        cuisine: "Chinese",
        image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80",
        description: "Fluffy wok-seared rice with garden vegetables, sesame oil, and spring onions.",
        isVeg: true,
        category: "Main",
        rating: 4.5,
        prepTimeMins: 20,
      },
      {
        name: "Salmon Sushi Roll",
        price: 380,
        cuisine: "Japanese",
        image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80",
        description: "Fresh Norwegian salmon rolled with seasoned sushi rice, nori seaweed, and avocado.",
        isVeg: false,
        category: "Main",
        rating: 4.9,
        prepTimeMins: 25,
      },
      {
        name: "Chicken Ramen",
        price: 350,
        cuisine: "Japanese",
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80",
        description: "Rich simmered broth with ramen noodles, sliced chicken breast, soft egg, nori, and bok choy.",
        isVeg: false,
        category: "Main",
        rating: 4.8,
        prepTimeMins: 30,
      },
      {
        name: "Traditional Miso Soup",
        price: 140,
        cuisine: "Japanese",
        image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=600&q=80",
        description: "Comforting soybean paste broth with silken tofu cubes, wakame seaweed, and scallions.",
        isVeg: true,
        category: "Starter",
        rating: 4.4,
        prepTimeMins: 10,
      },
      {
        name: "Crispy Veg Tempura",
        price: 220,
        cuisine: "Japanese",
        image: "https://images.unsplash.com/photo-1615361200141-f45040f367be?auto=format&fit=crop&w=600&q=80",
        description: "Light and airy batter-fried assorted vegetables served with ginger dashi dipping sauce.",
        isVeg: true,
        category: "Starter",
        rating: 4.6,
        prepTimeMins: 15,
      },
      {
        name: "Jasmine Green Tea",
        price: 90,
        cuisine: "Chinese",
        image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80",
        description: "Aromatic steamed whole green tea leaves scented with fragrant night-blooming jasmine flowers.",
        isVeg: true,
        category: "Beverage",
        rating: 4.7,
        prepTimeMins: 5,
      },
    ],
  },
  {
    name: "Casa Fiesta",
    location: "Jubilee Hills, Hyderabad",
    ownerEmail: "owner.casafiesta@foodhub.com",
    cuisines: ["Mexican"],
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    isOpen: true,
    deliveryTimeMins: 25,
    description: "Vibrant Mexican street kitchen serving cheesy quesadillas, loaded fajita bowls, and warm churros.",
    items: [
      {
        name: "Grilled Chicken Burrito",
        price: 290,
        cuisine: "Mexican",
        image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80",
        description: "Flour tortilla rolled with chipotle grilled chicken, cilantro lime rice, black beans, salsa, and cheese.",
        isVeg: false,
        category: "Main",
        rating: 4.8,
        prepTimeMins: 20,
      },
      {
        name: "Crispy Veg Tacos (3 pcs)",
        price: 190,
        cuisine: "Mexican",
        image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=600&q=80",
        description: "Crunchy corn shells packed with refried pinto beans, shredded lettuce, pico de gallo, and cheddar.",
        isVeg: true,
        category: "Main",
        rating: 4.6,
        prepTimeMins: 15,
      },
      {
        name: "Nachos with Warm Cheese Dip",
        price: 170,
        cuisine: "Mexican",
        image: "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&w=600&q=80",
        description: "Stone-ground tortilla chips smothered in molten jalapeno cheddar cheese sauce and pickled chillies.",
        isVeg: true,
        category: "Starter",
        rating: 4.7,
        prepTimeMins: 10,
      },
      {
        name: "Four-Cheese Quesadilla",
        price: 240,
        cuisine: "Mexican",
        image: "https://images.unsplash.com/photo-1618040996337-56904b7850b9?auto=format&fit=crop&w=600&q=80",
        description: "Griddled tortilla stuffed with Monterey Jack, mozzarella, cheddar, and sweet peppers with sour cream.",
        isVeg: true,
        category: "Main",
        rating: 4.7,
        prepTimeMins: 15,
      },
      {
        name: "Loaded Fajita Bowl",
        price: 280,
        cuisine: "Mexican",
        image: "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=600&q=80",
        description: "Brown rice, roasted bell peppers, char-grilled chicken strips, guacamole, and charred sweet corn.",
        isVeg: false,
        category: "Main",
        rating: 4.8,
        prepTimeMins: 20,
      },
      {
        name: "Cinnamon Sugar Churros",
        price: 140,
        cuisine: "Mexican",
        image: "https://images.unsplash.com/photo-1624300629298-e9de39c13be5?auto=format&fit=crop&w=600&q=80",
        description: "Crispy fried pastry batons dusted with fragrant cinnamon sugar and paired with warm chocolate dip.",
        isVeg: true,
        category: "Dessert",
        rating: 4.9,
        prepTimeMins: 15,
      },
      {
        name: "Fresh Guacamole & Chips",
        price: 160,
        cuisine: "Mexican",
        image: "https://images.unsplash.com/photo-1541288097308-7b8e3f58c4c6?auto=format&fit=crop&w=600&q=80",
        description: "Ripe avocados mashed with lime juice, red onions, diced roma tomatoes, and fresh cilantro.",
        isVeg: true,
        category: "Side",
        rating: 4.7,
        prepTimeMins: 10,
      },
      {
        name: "Classic Cinnamon Horchata",
        price: 110,
        cuisine: "Mexican",
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80",
        description: "Traditional refreshing sweetened rice milk beverage dusted with ground Mexican canela cinnamon.",
        isVeg: true,
        category: "Beverage",
        rating: 4.6,
        prepTimeMins: 5,
      },
      {
        name: "Mexican Street Corn (Elote)",
        price: 130,
        cuisine: "Mexican",
        image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=600&q=80",
        description: "Charred sweet corn on the cob slathered with spiced crema, cotija cheese crumbles, and smoked paprika.",
        isVeg: true,
        category: "Starter",
        rating: 4.8,
        prepTimeMins: 15,
      },
    ],
  },
];

const DEMO_CUSTOMERS = [
  {
    name: "Alex Johnson",
    email: "alex@customer.com",
    password: "Customer@123",
    plan: "Standard",
    amount: 2999,
  },
  {
    name: "Sarah Miller",
    email: "sarah@customer.com",
    password: "Customer@123",
    plan: "Basic",
    amount: 299,
  },
  {
    name: "Rahul Sharma",
    email: "rahul@customer.com",
    password: "Customer@123",
    plan: "Basic",
    amount: 299,
  },
];

// Helper to check image accessibility; returns verified url or fallback
async function verifyImageUrl(url) {
  try {
    const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(3000) });
    if (res.ok) return url;
  } catch (err) {
    // If Unsplash head check fails or times out, fallback to local asset
  }
  return "/assets/hamburger.png";
}

export const runSeed = async (isReset = false) => {
  console.log("\n🌱 --- STARTING FOODHUB SEED SCRIPT ---");

  if (isReset) {
    console.log("🧹 Reset requested. Cleaning existing collections...");
    await Menu.deleteMany({});
    await Restaurant.deleteMany({});
    await Order.deleteMany({});
    await Payment.deleteMany({});
    await Review.deleteMany({});
    await User.deleteMany({ role: { $in: ["restaurant", "customer"] } });
    console.log("✅ Cleanup complete.");
  }

  // 1. Seed Admin
  console.log("\n1️⃣ Ensuring Admin User...");
  await seedAdmin();

  // 2. Seed 4 Restaurants, Owners, and Menu Items
  console.log("\n2️⃣ Seeding 4 Restaurants & 36+ Menu Items...");
  const seededRestaurants = [];
  const seededMenuItems = [];

  for (const rData of RESTAURANTS_DATA) {
    let restaurant = await Restaurant.findOne({ ownerEmail: rData.ownerEmail });

    if (!restaurant) {
      restaurant = await Restaurant.create({
        name: rData.name,
        location: rData.location,
        ownerEmail: rData.ownerEmail,
        cuisines: rData.cuisines,
        image: rData.image,
        rating: rData.rating,
        isOpen: rData.isOpen,
        deliveryTimeMins: rData.deliveryTimeMins,
        description: rData.description,
      });
      console.log(`   + Created restaurant: ${restaurant.name}`);
    } else {
      console.log(`   * Updating existing restaurant: ${restaurant.name}`);
      restaurant.cuisines = rData.cuisines;
      restaurant.image = rData.image;
      restaurant.rating = rData.rating;
      restaurant.isOpen = rData.isOpen;
      restaurant.deliveryTimeMins = rData.deliveryTimeMins;
      restaurant.description = rData.description;
      await restaurant.save();
    }
    seededRestaurants.push(restaurant);

    // Create Owner User
    let owner = await User.findOne({ email: rData.ownerEmail });
    if (!owner) {
      const hashedPassword = await bcrypt.hash("Owner@12345", 10);
      owner = await User.create({
        name: `${rData.name} Owner`,
        email: rData.ownerEmail,
        password: hashedPassword,
        role: "restaurant",
        restaurantId: restaurant._id,
      });
      console.log(`   + Created owner user: ${owner.email} (Password: Owner@12345)`);
    } else {
      owner.restaurantId = restaurant._id;
      owner.role = "restaurant";
      await owner.save();
    }

    // Seed Menu Items for this restaurant
    for (const item of rData.items) {
      let menuItem = await Menu.findOne({
        restaurantId: restaurant._id,
        name: item.name,
      });

      if (!menuItem) {
        menuItem = await Menu.create({
          restaurantId: restaurant._id,
          name: item.name,
          price: item.price,
          cuisine: item.cuisine,
          image: item.image,
          description: item.description,
          isVeg: item.isVeg,
          isAvailable: true,
          category: item.category,
          rating: item.rating,
          prepTimeMins: item.prepTimeMins,
        });
      } else {
        menuItem.price = item.price;
        menuItem.cuisine = item.cuisine;
        menuItem.image = item.image;
        menuItem.description = item.description;
        menuItem.isVeg = item.isVeg;
        menuItem.category = item.category;
        menuItem.rating = item.rating;
        menuItem.prepTimeMins = item.prepTimeMins;
        await menuItem.save();
      }
      seededMenuItems.push(menuItem);
    }
    console.log(`   ✅ Loaded ${rData.items.length} items for ${restaurant.name}`);
  }

  // 3. Seed Demo Customers & Active Subscriptions
  console.log("\n3️⃣ Seeding Demo Customers & Subscriptions...");
  const seededCustomers = [];

  for (const cData of DEMO_CUSTOMERS) {
    let customer = await User.findOne({ email: cData.email });
    if (!customer) {
      const hashedPassword = await bcrypt.hash(cData.password, 10);
      customer = await User.create({
        name: cData.name,
        email: cData.email,
        password: hashedPassword,
        role: "customer",
        restaurantId: null,
      });
      console.log(`   + Created customer: ${customer.email} (Password: ${cData.password})`);
    }
    seededCustomers.push(customer);

    // Ensure active payment plan
    let activePayment = await Payment.findOne({
      customerId: customer._id,
      expiryDate: { $gte: new Date() },
    });

    if (!activePayment) {
      const expiryDate = new Date();
      if (cData.plan === "Standard") {
        expiryDate.setMonth(expiryDate.getMonth() + 1);
      } else {
        expiryDate.setDate(expiryDate.getDate() + 30);
      }

      activePayment = await Payment.create({
        customerId: customer._id,
        amount: cData.amount,
        currency: "INR",
        paymentId: `demo_pay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        planType: cData.plan,
        expiryDate,
      });
      console.log(`   + Created active ${cData.plan} subscription for ${customer.name}`);
    }
  }

  // 4. Seed Past Orders Across the Last 14 Days (for owner charts and live board)
  console.log("\n4️⃣ Seeding Past Orders and Reviews over last 14 days...");
  const existingOrdersCount = await Order.countDocuments();

  if (existingOrdersCount < 10) {
    const statuses = ["Delivered", "Delivered", "Delivered", "Preparing", "Out for delivery", "Accepted", "Pending"];

    for (let i = 0; i < 14; i++) {
      const restaurant = seededRestaurants[i % seededRestaurants.length];
      const customer = seededCustomers[i % seededCustomers.length];
      const restMenuItems = seededMenuItems.filter(
        (m) => m.restaurantId.toString() === restaurant._id.toString()
      );

      if (restMenuItems.length < 2) continue;

      const item1 = restMenuItems[0];
      const item2 = restMenuItems[1];
      const total = item1.price * 1 + item2.price * 2;

      const orderDate = new Date();
      orderDate.setDate(orderDate.getDate() - (14 - i));

      const status = statuses[i % statuses.length];

      await Order.create({
        customerId: customer._id,
        restaurantId: restaurant._id,
        items: [
          { menuItemId: item1._id, quantity: 1 },
          { menuItemId: item2._id, quantity: 2 },
        ],
        totalPrice: total,
        address: `${10 + i * 2}, Park Avenue, Near Metro Station`,
        status,
        createdAt: orderDate,
        updatedAt: orderDate,
      });
    }
    console.log("   ✅ Created 14 past orders across varying dates and statuses.");
  } else {
    console.log(`   ℹ️ Orders already populated (${existingOrdersCount} orders found).`);
  }

  // 5. Seed Reviews
  const existingReviewsCount = await Review.countDocuments();
  if (existingReviewsCount < 8) {
    const sampleReviews = [
      {
        customername: "Alex Johnson",
        rating: 5,
        comment: "Absolutely outstanding flavors! The Butter Chicken was melt-in-mouth tender.",
        restaurantIndex: 0,
      },
      {
        customername: "Sarah Miller",
        rating: 5,
        comment: "The Margherita pizza crust had the perfect wood-fired char. Authentic Italian taste!",
        restaurantIndex: 1,
      },
      {
        customername: "Rahul Sharma",
        rating: 4,
        comment: "Loved the Salmon Sushi and Hakka Noodles. Very fresh ingredients.",
        restaurantIndex: 2,
      },
      {
        customername: "Neha Patel",
        rating: 5,
        comment: "The Loaded Fajita Bowl and Churros are simply heavenly! Great portion sizes.",
        restaurantIndex: 3,
      },
      {
        customername: "Vikram Sen",
        rating: 4,
        comment: "Paneer Tikka was smoky and flavorful. Delivered right on time.",
        restaurantIndex: 0,
      },
      {
        customername: "Pooja Reddy",
        rating: 5,
        comment: "Best Tiramisu in town! Will definitely order again this weekend.",
        restaurantIndex: 1,
      },
    ];

    for (const r of sampleReviews) {
      const rest = seededRestaurants[r.restaurantIndex];
      await Review.create({
        customername: r.customername,
        rating: r.rating,
        comment: r.comment,
        restaurantId: rest._id,
      });
    }
    console.log("   ✅ Seeded sample reviews.");
  }

  console.log("\n========================================================");
  console.log("🎉 FOODHUB SEEDING COMPLETED SUCCESSFULLY!");
  console.log("========================================================");
  console.log("DEMO ACCOUNTS READY TO TEST:");
  console.log("1. Platform Admin:     admin@foodhub.com         / Admin@123456");
  console.log("2. Spice Route Owner:  owner.spiceroute@foodhub.com / Owner@12345");
  console.log("3. Bella Napoli Owner: owner.bellanapoli@foodhub.com / Owner@12345");
  console.log("4. Dragon Wok Owner:   owner.dragonwok@foodhub.com   / Owner@12345");
  console.log("5. Casa Fiesta Owner:  owner.casafiesta@foodhub.com  / Owner@12345");
  console.log("6. Demo Customer:      alex@customer.com          / Customer@123");
  console.log("========================================================\n");
};

// Direct script execution
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const isReset = process.argv.includes("--reset");
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error("❌ MONGO_URI missing from .env");
    process.exit(1);
  }

  mongoose
    .connect(mongoUri)
    .then(async () => {
      console.log("Connected to MongoDB for database seeding...");
      await runSeed(isReset);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ Error running seed:", err);
      process.exit(1);
    });
}

export default runSeed;
