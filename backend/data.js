// Same 10 products the Phase 1 pages showed; featured ones are the 4 landing page category cards
const products = [
    {
        slug: "airpods", name: "AirPods Wireless", category: "electronics",
        price: 199, image: "images/AirPods.png", rating: 4.5,
        description: "Bluetooth earbuds with active noise cancellation, crystal-clear sound and all-day battery life. Pairs instantly with your phone and fits comfortably for hours.",
        specs: { Brand: "HAVEN Select", Connectivity: "Bluetooth 5.3", Battery: "Up to 24 hours (with case)", Warranty: "1 year" },
        reviews: [
            { name: "Sara M.", rating: 5, text: "Great sound and very comfortable. Totally worth the price." },
            { name: "Omar K.", rating: 4, text: "Battery lasts all day. Delivery was fast too." }
        ]
    },
    {
        slug: "camera", name: "HD Camera", category: "electronics",
        price: 120, image: "images/camera.jpg", rating: 4.3,
        description: "Capture every moment in sharp 4K video with 20x zoom. Light enough to carry everywhere, simple enough for beginners.",
        specs: { Brand: "HAVEN Select", Video: "4K Ultra HD", Zoom: "20x optical", Warranty: "1 year" },
        reviews: [
            { name: "Nour A.", rating: 5, text: "The zoom is amazing for the price. Photos look very sharp." },
            { name: "Karim S.", rating: 4, text: "Easy to use and the battery is decent." }
        ]
    },
    {
        slug: "watch", name: "Classic Watch", category: "fashion",
        price: 250, image: "images/watch.jpg", rating: 4.6, featured: true,
        description: "A timeless white-dial watch with a precision quartz movement. Elegant enough for the office, simple enough for every day.",
        specs: { Brand: "HAVEN Select", Movement: "Quartz", Dial: "Classic white", Warranty: "2 years" },
        reviews: [
            { name: "Mona H.", rating: 5, text: "Looks even better in person. I get compliments all the time." },
            { name: "Youssef T.", rating: 4, text: "Light and stylish. The strap is very comfortable." }
        ]
    },
    {
        slug: "chair", name: "Chair", category: "home",
        price: 50, image: "images/chair.jpg", rating: 4.1, featured: true,
        description: "A sturdy and comfortable wooden-frame chair that fits any dining table or living corner. Easy to clean and simple to assemble.",
        specs: { Brand: "HAVEN Home", Material: "Wood and fabric", "Max load": "120 kg", Warranty: "6 months" },
        reviews: [
            { name: "Hala R.", rating: 4, text: "Solid and comfortable. Assembly took ten minutes." },
            { name: "Ahmed F.", rating: 4, text: "Good value for the price." }
        ]
    },
    {
        slug: "headphones", name: "Wireless Headphones", category: "electronics",
        price: 99, image: "images/headphones.jpg", rating: 4.4, featured: true,
        description: "Over-ear wireless headphones with deep bass and a soft, comfortable fit. Perfect for music, calls and long study sessions.",
        specs: { Brand: "HAVEN Select", Connectivity: "Bluetooth 5.0", Battery: "Up to 30 hours", Warranty: "1 year" },
        reviews: [
            { name: "Laila B.", rating: 5, text: "The bass is great and they stay comfortable for hours." },
            { name: "Mostafa D.", rating: 4, text: "Good sound quality for this price." }
        ]
    },
    {
        slug: "red-sneakers", name: "Red Sneakers", category: "fashion",
        price: 199, image: "images/red-sneakers.jpg", rating: 4.5, featured: true,
        description: "Bold red sneakers with a cushioned sole and breathable mesh. Made to stand out while keeping your feet comfortable all day.",
        specs: { Brand: "HAVEN Wear", Material: "Mesh and rubber", Sizes: "38 – 45", Warranty: "6 months" },
        reviews: [
            { name: "Dina E.", rating: 5, text: "Super comfortable and the color is gorgeous." },
            { name: "Tamer G.", rating: 4, text: "True to size. Very good quality." }
        ]
    },
    {
        slug: "coffee-maker", name: "Coffee Maker", category: "home",
        price: 299, image: "images/CoffeMaker.png", rating: 4.7,
        description: "Brew fresh, hot coffee in minutes. Programmable timer and a keep-warm plate so your morning coffee is always ready.",
        specs: { Brand: "HAVEN Home", Capacity: "1.5 liters", Power: "1000 W", Warranty: "2 years" },
        reviews: [
            { name: "Rania Z.", rating: 5, text: "Makes great coffee and looks nice on the counter." },
            { name: "Hossam N.", rating: 5, text: "The timer feature is a lifesaver in the morning." }
        ]
    },
    {
        slug: "shirt", name: "Men Shirt", category: "fashion",
        price: 120, image: "images/Shirt.png", rating: 4.2,
        description: "A classic men's shirt made from soft, breathable cotton. A clean cut that works with jeans or a suit.",
        specs: { Brand: "HAVEN Wear", Material: "100% cotton", Sizes: "S – XXL", Care: "Machine washable" },
        reviews: [
            { name: "Adel M.", rating: 4, text: "Nice fabric and a good fit." },
            { name: "Sherif L.", rating: 4, text: "Looks smart and doesn't wrinkle easily." }
        ]
    },
    {
        slug: "ps5", name: "PlayStation 5 Pro", category: "electronics",
        price: 399, image: "images/PS5.png", rating: 4.9,
        description: "Next-level gaming with ultra-fast loading, stunning 4K graphics and immersive controller feedback.",
        specs: { Brand: "Sony", Storage: "2 TB SSD", Output: "4K up to 120 fps", Warranty: "1 year" },
        reviews: [
            { name: "Ziad W.", rating: 5, text: "Games load instantly and look unbelievable." },
            { name: "Farah Q.", rating: 5, text: "Best console I have owned. Fast delivery too." }
        ]
    },
    {
        slug: "kettle", name: "Kettle", category: "home",
        price: 60, image: "images/Kettle.png", rating: 4.3,
        description: "A fast-boiling electric kettle with auto shut-off. Boils a full jug in just a few minutes.",
        specs: { Brand: "HAVEN Home", Capacity: "1.7 liters", Power: "2200 W", Warranty: "1 year" },
        reviews: [
            { name: "Salma O.", rating: 4, text: "Boils very fast and the design is neat." },
            { name: "Walid P.", rating: 5, text: "Simple, quick and does the job perfectly." }
        ]
    }
];

module.exports = products;
