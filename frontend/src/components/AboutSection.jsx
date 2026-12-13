
const AboutSection = () => {
  return (
    <section
      id="about"
      className="overflow-hidden bg-[#080808] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-16 lg:py-24"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2 md:gap-12 lg:gap-16">

        {/* About Content */}
        <div className="text-center md:text-left">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-red-500 sm:text-sm">
            Who We Are
          </p>

          <h2 className="text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
            About <span className="text-red-500">Total Gaming</span>
          </h2>

          <p className="mt-5 text-sm leading-7 text-gray-300 sm:mt-7 sm:text-base sm:leading-8">
            Total Gaming is a gaming team built on passion,
            teamwork and competition. We bring players together
            to enjoy the game, challenge themselves and create
            memorable gaming experiences.
          </p>

          <p className="mt-4 text-sm leading-7 text-gray-400 sm:text-base sm:leading-8">
            Through our TGL tournaments, we create opportunities
            for players to compete, improve and showcase their skills.
          </p>
        </div>

        {/* Team Photograph */}
        <div className="relative mx-auto w-full max-w-xl md:max-w-none">
          <div className="absolute -inset-3 rounded-2xl bg-red-600/20 blur-2xl" />

          <div className="relative overflow-hidden rounded-2xl border border-red-900/60 shadow-2xl shadow-red-950/20">

            <img
              src="/images/total-gaming-team.png"
              alt="Total Gaming team members"
              loading="lazy"
              className="h-auto max-h-[280px] w-full object-contain sm:max-h-[380px] md:h-[400px] md:max-h-none md:object-cover lg:h-[460px]"
            />

          </div>
        </div>

      </div>
    </section>
  );
};

export default AboutSection;
