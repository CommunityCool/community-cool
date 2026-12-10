// Free-licensed stock photos used as sample event covers (no faces, places/activities only).
// Every photo records where it came from and its license, shown on the Photo credits screen.
// In the real app, hosts upload their own cover photo instead.
export type LibraryPhoto = {
  id: string
  src: string // file in public/photos/
  title: string // what it shows, in our words
  original: string // the file's title on Wikimedia Commons
  credit: string // photographer / author
  license: string // e.g. "CC0", "CC BY-SA 4.0", "Unsplash License"
  licenseUrl: string
  sourceUrl: string // the page the photo came from
}

// From Wikimedia Commons (Dec 2026). Each was checked by eye: no recognizable faces.
// Changes made: resized to 1000 px wide; the app crops them to fit each box.
export const photoLibrary: LibraryPhoto[] = [
  { id: 'sp-library', src: 'photos/sp-library.jpg', title: "Sun Prairie Public Library", original: "Sun Prairie Public Library - panoramio.jpg",
    credit: "Corey Coyle", license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sun_Prairie_Public_Library_-_panoramio.jpg' },
  { id: 'sp-angell-mural', src: 'photos/sp-angell-mural.jpg', title: "Angell Park building with mural, Sun Prairie", original: "Angell Park Building - panoramio.jpg",
    credit: "Corey Coyle", license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Angell_Park_Building_-_panoramio.jpg' },
  { id: 'sp-downtown', src: 'photos/sp-downtown.jpg', title: "Downtown Main Street, Sun Prairie", original: "Downtown Sun Prairie - panoramio (2).jpg",
    credit: "Corey Coyle", license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Downtown_Sun_Prairie_-_panoramio_(2).jpg' },
  { id: 'sp-sheehan-pond', src: 'photos/sp-sheehan-pond.jpg', title: "Pond at Sheehan Park, Sun Prairie", original: "SUNPR-C SheehanPark 2012 07 pond.jpg",
    credit: "Aaron Volkening", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:SUNPR-C_SheehanPark_2012_07_pond.jpg' },
  { id: 'gym-hall', src: 'photos/gym-hall.jpg', title: "Empty sports hall", original: "Volleyball court, Chorzow (DBR45884).jpg",
    credit: "Matti Blume", license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.en', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Volleyball_court,_Chorzow_(DBR45884).jpg' },
  { id: 'volleyball', src: 'photos/volleyball.jpg', title: "Volleyball", original: "Mikasa VLS300 official beach volleyball.jpg",
    credit: "Petar Milo\u0161evi\u0107", license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mikasa_VLS300_official_beach_volleyball.jpg' },
  { id: 'basketball-hand', src: 'photos/basketball-hand.jpg', title: "Holding a basketball", original: "A person holding basket ball in his hand.JPG",
    credit: "Aathavan jaffna", license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:A_person_holding_basket_ball_in_his_hand.JPG' },
  { id: 'code-screen', src: 'photos/code-screen.jpg', title: "Code on a screen", original: "RustCodeOnScreen.jpg",
    credit: "Slashme", license: 'CC0', licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', sourceUrl: 'https://commons.wikimedia.org/wiki/File:RustCodeOnScreen.jpg' },
  { id: 'paint-palette', src: 'photos/paint-palette.jpg', title: "Acrylic paint and brush", original: "Haltern am See, Lavesum, K\u00fcnstlerhof, Acrylfarbe -- 2021 -- 5727.jpg",
    credit: "Dietmar Rabich", license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Haltern_am_See,_Lavesum,_K%C3%BCnstlerhof,_Acrylfarbe_--_2021_--_5727.jpg' },
  { id: 'clay-pots', src: 'photos/clay-pots.jpg', title: "Clay pots", original: "Clay Pot from Liloan 1.jpg",
    credit: "Bim24", license: 'CC0', licenseUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Clay_Pot_from_Liloan_1.jpg' },
  { id: 'lego', src: 'photos/lego.jpg', title: "Building bricks", original: "Lego Color Bricks.jpg",
    credit: "Alan Chia", license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lego_Color_Bricks.jpg' },
  { id: 'cookies', src: 'photos/cookies.jpg', title: "Iced snowflake cookies", original: "Snowflake Christmas sugar cookies (2), December 2008.jpg",
    credit: "Kristin Ausk", license: 'CC BY-SA 2.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Snowflake_Christmas_sugar_cookies_(2),_December_2008.jpg' },
  { id: 'cooking', src: 'photos/cooking.jpg', title: "Cutting carrots", original: "Preparing fresh carrots for a healthy meal in a rustic kitchen setting.jpg",
    credit: "Shixart1985", license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Preparing_fresh_carrots_for_a_healthy_meal_in_a_rustic_kitchen_setting.jpg' },
  { id: 'bookshelves', src: 'photos/bookshelves.jpg', title: "Bookshelves", original: "Books in Bookshelves at Mummy Foundation Community Library, Katwe.jpg",
    credit: "Micheal Kaluba", license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Books_in_Bookshelves_at_Mummy_Foundation_Community_Library,_Katwe.jpg' },
]

export const photoById = Object.fromEntries(photoLibrary.map((p) => [p.id, p])) as Record<string, LibraryPhoto>
