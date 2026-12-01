// Word packs. Each pair holds two related words: the crew gets one, and in
// "A similar word" mode the imposter gets the other. Keep the two close enough
// to bluff with but different enough to argue about.
export const PACKS = [
  {
    name: 'Everyday Food', color: '#FFB547',
    pairs: [['Pizza','Burger'],['Coffee','Tea'],['Ice cream','Frozen yogurt'],['Pancake','Waffle'],['Sushi','Dumpling'],['Chocolate','Caramel'],['Popcorn','Chips'],['Noodles','Pasta'],['Honey','Jam'],['Butter','Cheese'],['Lemon','Orange'],['Sandwich','Wrap'],['Donut','Cupcake'],['Ketchup','Mayonnaise'],['Watermelon','Pineapple'],['Milkshake','Smoothie'],['Cookie','Brownie'],['Omelette','Scrambled eggs'],['Soup','Stew'],['Strawberry','Cherry'],['French fries','Nachos'],['Salad','Fruit bowl'],['Hot dog','Taco'],['Cereal','Oats'],['Yogurt','Pudding']],
  },
  {
    name: 'Desi Food', color: '#FF7A45',
    pairs: [['Samosa','Kachori'],['Biryani','Pulao'],['Dosa','Uttapam'],['Idli','Dhokla'],['Pani puri','Bhel puri'],['Butter chicken','Paneer tikka'],['Jalebi','Imarti'],['Gulab jamun','Rasgulla'],['Paratha','Naan'],['Chole bhature','Pav bhaji'],['Lassi','Chaas'],['Maggi','Poha'],['Vada pav','Dabeli'],['Rajma chawal','Dal chawal'],['Kulfi','Falooda'],['Momos','Spring roll'],['Kheer','Halwa'],['Masala chai','Filter coffee'],['Aloo tikki','Pakora'],['Ladoo','Barfi'],['Tandoori chicken','Chicken tikka'],['Upma','Khichdi'],['Sambar','Rasam'],['Pickle','Chutney'],['Kebab','Shawarma']],
  },
  {
    name: 'Bollywood', color: '#FF4F8B',
    pairs: [['Shah Rukh Khan','Salman Khan'],['Deepika Padukone','Katrina Kaif'],['Sholay','Deewaar'],['3 Idiots','PK'],['Ranbir Kapoor','Ranveer Singh'],['Dilwale Dulhania Le Jayenge','Kuch Kuch Hota Hai'],['Amitabh Bachchan','Rajinikanth'],['Lagaan','Chak De! India'],['Alia Bhatt','Kareena Kapoor'],['Dangal','Sultan'],['Hrithik Roshan','Tiger Shroff'],['Zindagi Na Milegi Dobara','Dil Chahta Hai'],['Akshay Kumar','Ajay Devgn'],['Baahubali','RRR'],['Item song','Love ballad'],['Villain','Hero'],['Priyanka Chopra','Anushka Sharma'],['Kabhi Khushi Kabhie Gham','Hum Saath-Saath Hain'],['Gully Boy','Rockstar'],['Aamir Khan','Saif Ali Khan'],['Yeh Jawaani Hai Deewani','Jab We Met'],['Pushpa','KGF'],['Dance number','Dream sequence'],['Hera Pheri','Golmaal'],['Interval','Climax']],
  },
  {
    name: 'Cricket', color: '#3DDC97',
    pairs: [['Virat Kohli','Rohit Sharma'],['MS Dhoni','Sachin Tendulkar'],['Six','Four'],['Bowled','Caught'],['IPL','World Cup'],['Yorker','Bouncer'],['Wicketkeeper','Slip fielder'],['Test match','T20'],['Umpire','Third umpire'],['Run out','Stumped'],['Spinner','Fast bowler'],['Jasprit Bumrah','Mohammed Shami'],['Hat-trick','Century'],['Free hit','No ball'],['Gully cricket','Box cricket'],['Pitch','Boundary'],['Super over','Powerplay'],['Helmet','Pads'],['Mumbai Indians','Chennai Super Kings'],['Duck','Golden duck'],['Toss','Timeout'],['Cover drive','Pull shot'],['Captain','Vice-captain'],['Leg before wicket','DRS review'],['Ravindra Jadeja','Hardik Pandya']],
  },
  {
    name: 'India Trip', color: '#4CC9F0',
    pairs: [['Goa','Kerala'],['Taj Mahal','Red Fort'],['Mumbai','Delhi'],['Manali','Shimla'],['Jaipur','Udaipur'],['Ladakh','Kashmir'],['Varanasi','Rishikesh'],['Bangalore','Hyderabad'],['Marine Drive','India Gate'],['Golden Temple','Lotus Temple'],['Andaman','Lakshadweep'],['Kolkata','Chennai'],['Ooty','Munnar'],['Gateway of India','Charminar'],['Darjeeling','Gangtok'],['Rann of Kutch','Thar Desert'],['Pondicherry','Mahabalipuram'],['Hampi','Khajuraho'],['Sleeper train','Volvo bus'],['Houseboat','Shikara'],['Hill station','Beach town'],['Pune','Ahmedabad'],['Mysore Palace','Hawa Mahal'],['Ganga','Yamuna'],['Highway dhaba','Railway canteen']],
  },
  {
    name: 'Festivals & Occasions', color: '#FFD23F',
    pairs: [['Diwali','Holi'],['Wedding','Engagement'],['Birthday','Anniversary'],['Eid','Christmas'],['Navratri','Durga Puja'],['Raksha Bandhan','Bhai Dooj'],['Ganesh Chaturthi','Janmashtami'],['Sangeet','Mehendi'],['New Year','Valentine\'s Day'],['Baby shower','Naming ceremony'],['Pongal','Onam'],['Lohri','Makar Sankranti'],['Farewell party','Welcome party'],['Halloween','Fancy dress'],['Karwa Chauth','Teej'],['Graduation','Convocation'],['Housewarming','Puja'],['Firecrackers','Sparklers'],['Rangoli','Mehndi design'],['Garba','Bhangra'],['Office party','Family reunion'],['Gift hamper','Mithai box'],['Baraat','Reception'],['Christmas tree','Diya'],['Kite festival','Lantern festival']],
  },
  {
    name: 'Desi Life', color: '#C77DFF',
    pairs: [['Auto rickshaw','Cab'],['Chai tapri','Coffee shop'],['Jugaad','Shortcut'],['Pressure cooker','Mixer grinder'],['Joint family','Neighbours'],['Sharma ji ka beta','Topper'],['Power cut','Water shortage'],['Monsoon','Traffic jam'],['Local train','Metro'],['Bargaining','Discount'],['WhatsApp uncle','Facebook aunty'],['Arranged marriage','Love marriage'],['Tuition class','Coaching centre'],['Kirana store','Supermarket'],['Mehndi','Haldi'],['Doodhwala','Paperwala'],['Chappal','Slippers'],['Steel tiffin','Lunch box'],['Ola','Uber'],['Swiggy','Zomato'],['Paytm','UPI'],['Bollywood dance','Garba'],['Jhadu','Pocha'],['Desi ghee','Butter'],['Cousin','Bua']],
  },
  {
    name: 'Animals', color: '#9BE564',
    pairs: [['Lion','Tiger'],['Dog','Wolf'],['Dolphin','Shark'],['Eagle','Owl'],['Elephant','Rhino'],['Horse','Zebra'],['Penguin','Duck'],['Snake','Lizard'],['Frog','Turtle'],['Butterfly','Bee'],['Monkey','Gorilla'],['Camel','Giraffe'],['Octopus','Jellyfish'],['Rabbit','Squirrel'],['Peacock','Parrot'],['Cat','Leopard'],['Cow','Buffalo'],['Crocodile','Alligator'],['Bat','Crow'],['Panda','Koala'],['Ant','Spider'],['Whale','Seal'],['Kangaroo','Deer'],['Bear','Bison'],['Mosquito','Housefly']],
  },
  {
    name: 'Around the House', color: '#F7A072',
    pairs: [['Pillow','Blanket'],['Fridge','Microwave'],['Toothbrush','Comb'],['Mirror','Window'],['Sofa','Bed'],['Fan','Air conditioner'],['Spoon','Fork'],['Clock','Calendar'],['Candle','Lamp'],['Umbrella','Raincoat'],['Bucket','Bathtub'],['Television','Laptop'],['Key','Lock'],['Shoes','Socks'],['Scissors','Knife'],['Washing machine','Dishwasher'],['Curtain','Bedsheet'],['Remote','Charger'],['Broom','Mop'],['Plate','Bowl'],['Towel','Napkin'],['Doorbell','Alarm'],['Iron','Hair dryer'],['Wardrobe','Bookshelf'],['Soap','Shampoo']],
  },
  {
    name: 'Jobs', color: '#5BC0EB',
    pairs: [['Doctor','Nurse'],['Pilot','Astronaut'],['Teacher','Principal'],['Chef','Waiter'],['Police officer','Security guard'],['Firefighter','Lifeguard'],['Lawyer','Judge'],['Painter','Photographer'],['Farmer','Gardener'],['Singer','Dancer'],['Dentist','Barber'],['Engineer','Architect'],['Magician','Clown'],['Journalist','Writer'],['Tailor','Shopkeeper'],['Software engineer','Data scientist'],['YouTuber','Influencer'],['Chartered accountant','Banker'],['Delivery partner','Courier'],['Plumber','Electrician'],['Soldier','Spy'],['Actor','Model'],['Scientist','Professor'],['Taxi driver','Bus conductor'],['Zookeeper','Vet']],
  },
  {
    name: 'Sports & Games', color: '#06D6A0',
    pairs: [['Football','Rugby'],['Tennis','Badminton'],['Chess','Carrom'],['Swimming','Diving'],['Boxing','Wrestling'],['Basketball','Volleyball'],['Golf','Bowling'],['Skating','Skiing'],['Cycling','Running'],['Kabaddi','Kho-kho'],['Ludo','Snakes and ladders'],['Hide and seek','Tag'],['Yoga','Gym workout'],['Darts','Archery'],['Surfing','Sailing'],['PUBG','Free Fire'],['Uno','Poker'],['Table tennis','Squash'],['Marathon','Sprint'],['Olympics','Commonwealth Games'],['Monopoly','Scrabble'],['Gilli danda','Lagori'],['Formula 1','MotoGP'],['Hockey','Polo'],['Treadmill','Cycling machine']],
  },
  {
    name: 'Tech & Apps', color: '#7AA2FF',
    pairs: [['WhatsApp','Telegram'],['Instagram','Snapchat'],['YouTube','Netflix'],['iPhone','Android'],['Google','Wikipedia'],['Laptop','Tablet'],['Spotify','JioSaavn'],['Selfie','Video call'],['Password','OTP'],['Wi-Fi','Bluetooth'],['Smartwatch','Fitness band'],['Emoji','Sticker'],['Reels','Stories'],['Amazon','Flipkart'],['Power bank','Charger'],['ChatGPT','Siri'],['Headphones','Earbuds'],['Screenshot','Screen recording'],['Twitter','LinkedIn'],['Hotspot','Mobile data'],['Gaming console','Gaming PC'],['Drone','Robot'],['Meme','GIF'],['Google Maps','Uber'],['Dark mode','Airplane mode']],
  },
  {
    name: 'Movies & Shows', color: '#EF476F',
    pairs: [['Harry Potter','Lord of the Rings'],['Batman','Spider-Man'],['Titanic','Avatar'],['Friends','How I Met Your Mother'],['Money Heist','Squid Game'],['Iron Man','Captain America'],['Frozen','Moana'],['Game of Thrones','House of the Dragon'],['Sherlock','Detective'],['Superman','Thor'],['Joker','Thanos'],['Shrek','Minions'],['Stranger Things','Wednesday'],['Jurassic Park','King Kong'],['Fast and Furious','Mission Impossible'],['Tom and Jerry','Mickey Mouse'],['Doraemon','Shinchan'],['Breaking Bad','Narcos'],['The Office','Brooklyn Nine-Nine'],['Toy Story','Finding Nemo'],['James Bond','John Wick'],['Hogwarts','Narnia'],['Sacred Games','Mirzapur'],['Panchayat','Gullak'],['Kota Factory','TVF Pitchers']],
  },
  {
    name: 'World Travel', color: '#48CAE4',
    pairs: [['Paris','London'],['Dubai','Singapore'],['Eiffel Tower','Statue of Liberty'],['Beach','Desert'],['Airport','Train station'],['Hotel','Hostel'],['Passport','Visa'],['Cruise ship','Ferry'],['Maldives','Bali'],['Mount Everest','Alps'],['Pyramids','Great Wall of China'],['Switzerland','Norway'],['Thailand','Vietnam'],['Suitcase','Backpack'],['Tokyo','Seoul'],['Disneyland','Universal Studios'],['Camping','Glamping'],['Road trip','Flight'],['Waterfall','Volcano'],['New York','Las Vegas'],['Safari','Zoo'],['Island','Lighthouse'],['Museum','Art gallery'],['Souvenir','Postcard'],['Jet lag','Hangover']],
  },
  {
    name: 'School & College', color: '#FFC6FF',
    pairs: [['Exam','Quiz'],['Homework','Assignment'],['Canteen','Hostel mess'],['Principal','Class teacher'],['Library','Lab'],['Notebook','Textbook'],['Bunking class','Proxy attendance'],['Annual day','Sports day'],['School bus','Cycle'],['Uniform','ID card'],['Report card','Result'],['Fresher\'s party','Farewell'],['Backbencher','Class monitor'],['Viva','Presentation'],['Engineering','Medical'],['Ragging','Fresher'],['Group study','All-nighter'],['Blackboard','Whiteboard'],['Recess','Free period'],['Geometry box','Pencil box'],['Tuition','Coaching'],['Scholarship','Internship'],['Placement','Job interview'],['Roll number','Seat number'],['College fest','Cultural night']],
  },
  {
    name: 'Fantasy & Spooky', color: '#B8F2E6',
    pairs: [['Vampire','Werewolf'],['Ghost','Zombie'],['Dragon','Dinosaur'],['Wizard','Witch'],['Mermaid','Fairy'],['Alien','Robot'],['Superman','Shaktimaan'],['Time travel','Teleportation'],['Invisibility','Flying'],['Magic wand','Crystal ball'],['Haunted house','Graveyard'],['Unicorn','Pegasus'],['Genie','Fairy godmother'],['King','President'],['Treasure','Jackpot'],['Pirate','Ninja'],['Castle','Palace'],['Spaceship','UFO'],['Curse','Spell'],['Mummy','Skeleton'],['Dream','Nightmare'],['Superhero','Villain'],['Bhoot','Chudail'],['Knight','Samurai'],['Black hole','Wormhole']],
  },
];

export const PACK_NAMES = PACKS.map((p) => p.name);
export const PACK_BY_NAME = Object.fromEntries(PACKS.map((p) => [p.name, p]));
export const TOTAL_PAIRS = PACKS.reduce((n, p) => n + p.pairs.length, 0);
