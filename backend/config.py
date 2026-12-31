from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent

UPLOAD_DIR = PROJECT_ROOT / "uploads"
THUMBNAIL_DIR = UPLOAD_DIR / "thumbnails"

DB_PATH = PROJECT_ROOT / "smartreel.db"

MODEL_NAME = "openai/clip-vit-base-patch32"

MAX_UPLOAD_BYTES = 200 * 1024 * 1024
ALLOWED_EXTENSIONS = {".mp4", ".mov", ".m4v", ".webm"}
MAX_FRAMES = 6

CATEGORIES = [
    "Education",
    "Fitness & Gym",
    "Dance",
    "Cooking",
    "Coding & Technology",
    "Motivation",
    "Entertainment",
    "Beauty & Hairstyle",
    "Fashion & Style",
    "Makeup & Skincare",
    "Travel & Places",
    "Comedy & Funny",
    "Music & Singing",
    "Gaming",
    "Sports & Cricket",
    "Movies & Series",
    "Pets & Animals",
    "Nature & Animals",
    "Cars & Bikes",
    "Business & Money",
    "Health & Yoga",
    "Art & Drawing",
    "DIY & Crafts",
    "Shopping & Products",
    "News & Politics",
    "Religion & Spirituality",
    "Family & Kids",
    "Romance & Love",
    "Sad & Emotional",
    "Science & Facts",
    "History",
    "Agriculture & Farming",
    "Home & Interior",
    "Photography",
    "Magic & Tricks",
    "Martial Arts",
    "Wedding & Events",
    "Street Food",
    "Restaurant & Food Review",
    "Mobile & Gadgets",
    "AI & Software",
    "Study Tips",
    "Job & Career",
    "English Speaking",
    "Village Life",
    "City Life",
    "Festival & Celebration",
    "Other",
]

# IMPORTANT: Ee order paina CATEGORIES order tho exact ga match avvali.
CATEGORY_PROMPTS = {
    "Education": "an educational lesson, a teacher explaining on a whiteboard, lecture slides and diagrams",
    "Fitness & Gym": "a person exercising and lifting weights in a gym, workout and bodybuilding",
    "Dance": "a person or group performing choreographed dance moves to music",
    "Cooking": "food being cooked in a kitchen, a chef preparing a recipe with ingredients and pans",
    "Coding & Technology": "source code on a computer screen, a programmer typing in a code editor",
    "Motivation": "a speaker giving an inspiring motivational speech with text overlay about success",
    "Entertainment": "a fun entertainment clip, vlog, prank or casual entertaining video",
    "Beauty & Hairstyle": "a hairstyle video, a person styling hair, haircut, hair transformation in a salon, braiding hair",
    "Fashion & Style": "fashion and outfit styling, a person showing clothes, dress and fashion look",
    "Makeup & Skincare": "makeup application, skincare routine, cosmetics and beauty products on face",
    "Travel & Places": "travel to a tourist place, mountains, beach, famous landmark and sightseeing",
    "Comedy & Funny": "a comedy skit, funny people laughing, a humorous joke scene",
    "Music & Singing": "a person singing a song or playing a musical instrument, music performance",
    "Gaming": "video game gameplay on a screen, a gamer playing a game",
    "Sports & Cricket": "cricket or sports match, players playing football, cricket stadium and athletes",
    "Movies & Series": "a movie scene or web series scene with actors acting in a film",
    "Pets & Animals": "a pet dog or cat at home, cute domestic animals playing",
    "Nature & Animals": "wild animals in nature, forest, birds and wildlife scenery",
    "Cars & Bikes": "a car or motorcycle, driving a vehicle, bike riding on road",
    "Business & Money": "business, money, stock market charts, finance and earning income",
    "Health & Yoga": "yoga poses, meditation, health tips and healthy lifestyle",
    "Art & Drawing": "drawing and painting art, sketching with pencil and colors on paper",
    "DIY & Crafts": "do it yourself craft making, handmade art and craft project with hands",
    "Shopping & Products": "shopping haul, showing products, unboxing and product review items",
    "News & Politics": "news reporter, political leader speech, news channel broadcast",
    "Religion & Spirituality": "temple, prayer, god idol, religious ritual and spiritual worship",
    "Family & Kids": "family with children and kids playing together at home",
    "Romance & Love": "a romantic couple in love, boyfriend and girlfriend together",
    "Sad & Emotional": "a sad emotional person crying, heartbreak and emotional scene",
    "Science & Facts": "science experiment, scientific facts, space and laboratory",
    "History": "historical place, ancient monument and history documentary",
    "Agriculture & Farming": "farmer working in agricultural fields, crops and farming in village",
    "Home & Interior": "home interior design, decorated room, house tour and furniture",
    "Photography": "photography with a camera, taking photos and photo editing",
    "Magic & Tricks": "a magician performing magic tricks and illusions",
    "Martial Arts": "martial arts fighting, karate, kung fu and boxing training",
    "Wedding & Events": "a wedding celebration, bride and groom, marriage event decoration",
    "Street Food": "street food stall vendor cooking food on the street",
    "Restaurant & Food Review": "eating food in a restaurant, food review and tasting dishes at a table",
    "Mobile & Gadgets": "a smartphone and gadgets review, mobile phone in hand",
    "AI & Software": "artificial intelligence software, AI tools and computer applications on screen",
    "Study Tips": "a student studying with books, exam preparation and study notes",
    "Job & Career": "job interview, office work, career advice and workplace",
    "English Speaking": "learning to speak English, English vocabulary and speaking practice",
    "Village Life": "village life, rural houses, fields and village people daily life",
    "City Life": "city life, busy streets, buildings and urban traffic",
    "Festival & Celebration": "a festival celebration with decorations, lights, people celebrating",
    "Other": "something else that does not fit any specific category",
}

SIGNAL_PROBES = {
    "text_on_screen": "a screen or slide with a lot of written text, code, numbers or captions",
    "instructor_present": "a person teaching, demonstrating or speaking directly to the camera",
    "physical_activity": "a person doing physically active movement with their whole body",
    "food_present": "prepared food, a plated dish or ingredients on a table",
    "indoor_setting": "an indoor setting such as a room, gym or kitchen",
}

CATEGORY_BENEFITS = {
    "Education": {"purpose": "teach you a concept or skill step by step", "learn": "the explanation and examples of the topic", "gain": "a clearer understanding of the topic", "useful_for": "learning", "action": "Watch with a notebook and jot down one idea."},
    "Fitness & Gym": {"purpose": "demonstrate exercises and workouts", "learn": "the exercise form and routine", "gain": "a workout you can add to your training", "useful_for": "fitness", "action": "Save the exercise and try it in your next workout."},
    "Dance": {"purpose": "entertain with choreography and dance", "learn": "the choreography and style", "gain": "creative inspiration and moves to practice", "useful_for": "creativity", "action": "Try learning a few counts of the routine."},
    "Cooking": {"purpose": "show a recipe being prepared", "learn": "the recipe, ingredients and technique", "gain": "a dish you can cook yourself", "useful_for": "learning", "action": "Screenshot the ingredients and try the recipe."},
    "Coding & Technology": {"purpose": "show programming and technology", "learn": "the code or tool being demonstrated", "gain": "a practical coding tip", "useful_for": "learning", "action": "Pause on the code and try it yourself."},
    "Motivation": {"purpose": "motivate you with an inspiring message", "learn": "the mindset the speaker is sharing", "gain": "a boost of focus and motivation", "useful_for": "motivation", "action": "Write down the one line that hit hardest."},
    "Entertainment": {"purpose": "entertain you with a fun clip", "learn": "the joke, story or performance", "gain": "a relaxing break", "useful_for": "entertainment", "action": "Enjoy it as a break."},
    "Beauty & Hairstyle": {"purpose": "show a hairstyle or hair transformation", "learn": "the hairstyling technique and look", "gain": "a hairstyle idea you can try", "useful_for": "beauty", "action": "Save the look and show it at your salon."},
    "Fashion & Style": {"purpose": "show fashion and outfit ideas", "learn": "the outfit combination and style", "gain": "a fashion idea for your wardrobe", "useful_for": "fashion", "action": "Save the outfit idea you liked."},
    "Other": {"purpose": "share something that doesn't fit a standard category", "learn": "whatever the creator is presenting", "gain": "a new perspective", "useful_for": "entertainment", "action": "Reclassify it if it belongs elsewhere."},
}