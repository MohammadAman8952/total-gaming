
import { useEffect, useState } from "react";
import { Link } from "react-router";

const slides = [
  {
    eyebrow: "ONE TEAM • ONE DREAM",
    title: "WELCOME TO",
    highlight: "TOTAL GAMING",
    description:
      "A gaming community built on teamwork, competition and passion.",
    buttons: [
      { text: "Explore Our Team", path: "/members", primary: true },
      { text: "Explore TGL", path: "/tgl", primary: false },
    ],
    background: "/images/hero-welcome.png",
    mobileBackground: "/images/image1.png",
  },
  {
    eyebrow: "COMPETE • IMPROVE • WIN",
    title: "WELCOME TO",
    highlight: "TGL TOURNAMENT",
    description:
      "Follow our TGL tournaments, match results and championship journey.",
    buttons: [
      { text: "View Tournaments", path: "/tgl", primary: true },
    ],
    background: "/images/hero-tgl.png",
    mobileBackground: "/images/image.png",
  },
  {
    eyebrow: "MEET THE PLAYERS",
    title: "THIS IS",
    highlight: "OUR TEAM",
    description:
      "Meet the players behind Total Gaming and discover their stories.",
    buttons: [
      { text: "Meet Our Team", path: "/members", primary: true },
    ],
    background: "/images/hero-team.png",
    mobileBackground: "/images/image1.png",
  },
];

const HeroSlider = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveSlide(
      (current) => (current - 1 + slides.length) % slides.length
    );
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const slide = slides[activeSlide];

  return (
    <section className="relative flex min-h-[620px] items-center overflow-hidden bg-black py-24 text-white sm:min-h-[680px] md:min-h-[650px] md:py-20">

      {/* Desktop Background */}
      <div
        className="absolute inset-0 hidden bg-cover bg-center bg-no-repeat md:block"
        style={{
          backgroundImage: `url("${slide.background}")`,
        }}
      />

      {/* Mobile Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat md:hidden"
        style={{
          backgroundImage: `url("${slide.mobileBackground}")`,
        }}
      />

      {/* Responsive Background Overlay */}
      <div className="absolute inset-0 bg-black/10 md:bg-gradient-to-r md:from-black/20 md:via-black/10 md:to-transparent" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-12 text-center sm:px-16 md:px-16 md:text-left">

        <p className="mb-4 text-[10px] font-bold tracking-[0.2em] text-red-500 sm:text-sm sm:tracking-[0.3em]">
          {slide.eyebrow}
        </p>

        <h1 className="text-4xl font-black leading-tight sm:text-6xl lg:text-7xl">
          {slide.title}

          <span className="mt-1 block break-words text-red-500">
            {slide.highlight}
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-gray-200 sm:text-base md:mx-0 md:mt-6 md:text-xl">
          {slide.description}
        </p>

        {/* Buttons */}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap md:justify-start">
          {slide.buttons.map((button) => (
            <Link
              key={button.text}
              to={button.path}
              className={`rounded-lg px-5 py-3.5 text-center text-sm font-bold transition duration-300 hover:scale-105 sm:px-7 sm:py-4 sm:text-base ${
                button.primary
                  ? "bg-red-600 hover:bg-red-700"
                  : "border border-white hover:bg-white hover:text-black"
              }`}
            >
              {button.text} →
            </Link>
          ))}
        </div>
      </div>

      {/* Previous Button */}
      <button
        type="button"
        onClick={previousSlide}
        aria-label="Previous slide"
        className="absolute left-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/70 text-lg transition hover:bg-red-600 sm:left-4 sm:h-12 sm:w-12 md:left-6"
      >
        ←
      </button>

      {/* Next Button */}
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/70 text-lg transition hover:bg-red-600 sm:right-4 sm:h-12 sm:w-12 md:right-6"
      >
        →
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 gap-3">
        {slides.map((item, index) => (
          <button
            key={item.highlight}
            type="button"
            onClick={() => setActiveSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={activeSlide === index ? "true" : undefined}
            className={`h-3 rounded-full transition-all duration-300 ${
              activeSlide === index
                ? "w-9 bg-red-500"
                : "w-3 bg-white/50 hover:bg-white"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSlider;
