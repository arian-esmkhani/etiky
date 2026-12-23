const coachNames = [
  "Moon Knight", "Lunar Guardian", "Stellar Warrior", 
  "Cosmic Rider", "Orion Sentinel", "Nova Explorer",
  "Moon Knight", "Lunar Guardian", "Stellar Warrior",
  "Galaxy Hunter", "Solar Defender"
];

export const markImg = [
  { img: "/versace.webp", link: "/mark//products/ورساچه" },
  { img: "/hablot.webp", link: "/mark//products/هابلوت" },
  { img: "/rolex.webp", link: "/mark//products/رولکس" },
  { img: "/omega.webp", link: "/mark//products/اومگا" },
  { img: "/versace.webp", link: "/mark/ورساچه" },
  { img: "/hablot.webp", link: "/mark/هابلوت" },
  { img: "/rolex.webp", link: "/mark/رولکس" },
  { img: "/omega.webp", link: "/mark/اومگا" },
  { img: "/versace.webp", link: "/mark//products/ورساچه" },
  { img: "/hablot.webp", link: "/mark//products/هابلوت" },
  { img: "/rolex.webp", link: "/mark//products/رولکس" },
  { img: "/omega.webp", link: "/mark//products/اومگا" },
  { img: "/versace.webp", link: "/mark/ورساچه" },
  { img: "/hablot.webp", link: "/mark/هابلوت" },
  { img: "/rolex.webp", link: "/mark/رولکس" },
  { img: "/omega.webp", link: "/mark/اومگا" },
];

export const heroImg = [
  { img: "/chekbaner.webp", link: "/products/suggested" },
  { img: "/setbanner.webp", link: "/products/sets" },
  { img: "/watchbanner.webp", link: "/products/ساعت" },
  { img: "/summerybanner.webp", link: "/products/discount" },
];
export const markCardItems = markImg.map(item => ({
  imgSrc: item.img,
  size: "sm" as const,
  link: item.link,
}));

export const heroCardItems = heroImg.map(item => ({
  imgSrc: item.img,
  size: "xl" as const,
  link: item.link,
}));

export const discountCardItems = coachNames.map(name => ({
  imgSrc: "/das.jpg",
  imgAlt: name,
  title: "ساعت بسیار زیبای برند خوب",
  variant:"magical" as const,
  price:250000,
  oldPrice:350000,
  discountPercent:50,
  size: "md" as const,
}));

export const lgCardItems = coachNames.map(name => ({
  imgSrc: "/das.jpg",
  imgAlt: name,
  title: "ساعت بسیار زیبای برند خوب",
  variant:"magical" as const,
  price:250000,
  oldPrice:350000,
  discountPercent:50,
  size: "lg" as const,
}));