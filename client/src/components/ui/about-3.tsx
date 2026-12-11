import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface About3Props {
  title?: string;
  description?: string;
  mainImage?: {
    src: string;
    alt: string;
  };
  secondaryImage?: {
    src: string;
    alt: string;
  };
  breakout?: {
    src: string;
    alt: string;
    title?: string;
    description?: string;
    buttonText?: string;
    buttonUrl?: string;
  };
  companiesTitle?: string;
  companies?: Array<{
    src: string;
    alt: string;
  }>;
  achievementsTitle?: string;
  achievementsDescription?: string;
  achievements?: Array<{
    label: string;
    value: string;
  }>;
}

const defaultCompanies = [
  {
    src: "https://shadcnblocks.com/images/block/logos/company/fictional-company-logo-1.svg",
    alt: "Arc",
  },
  {
    src: "https://shadcnblocks.com/images/block/logos/company/fictional-company-logo-2.svg",
    alt: "Descript",
  },
  {
    src: "https://shadcnblocks.com/images/block/logos/company/fictional-company-logo-3.svg",
    alt: "Mercury",
  },
  {
    src: "https://shadcnblocks.com/images/block/logos/company/fictional-company-logo-4.svg",
    alt: "Ramp",
  },
  {
    src: "https://shadcnblocks.com/images/block/logos/company/fictional-company-logo-5.svg",
    alt: "Retool",
  },
  {
    src: "https://shadcnblocks.com/images/block/logos/company/fictional-company-logo-6.svg",
    alt: "Watershed",
  },
];

const defaultAchievements = [
  { label: "Corretores Atendidos", value: "500+" },
  { label: "Imóveis Vendidos", value: "2000+" },
  { label: "Clientes Satisfeitos", value: "98%" },
  { label: "Prêmios Recebidos", value: "15+" },
];

export const About3 = ({
  title = "O que fazemos",
  description = "PropScale é uma plataforma de IA especializada em ajudar corretores, imobiliárias e construtores a aumentar suas vendas através de conteúdo viral, análise de conversas e propostas profissionais.",
  mainImage = {
    src: "https://shadcnblocks.com/images/block/placeholder-1.svg",
    alt: "placeholder",
  },
  secondaryImage = {
    src: "https://shadcnblocks.com/images/block/placeholder-2.svg",
    alt: "placeholder",
  },
  breakout = {
    src: "https://d2xsxph8kpxj0f.cloudfront.net/310519663386264761/4RuVu6ipngqV6PcpwK86Jh/ChatGPT_Image_18_de_mar._de_2026__22_14_31-removebg-preview_3ee708d5.png",
    alt: "PropScale",
    title: "Transformando corretores em especialistas",
    description:
      "Com PropScale, você tem acesso a ferramentas de IA que analisam suas conversas, criam conteúdo viral e geram propostas profissionais que fecham negócios.",
    buttonText: "Comece agora",
    buttonUrl: "/chat",
  },
  companiesTitle = "Confiado por profissionais do mercado imobiliário",
  companies = defaultCompanies,
  achievementsTitle = "Nossos Resultados em Números",
  achievementsDescription = "PropScale ajuda profissionais do mercado imobiliário a vender mais com menos esforço através de inteligência artificial.",
  achievements = defaultAchievements,
}: About3Props = {}) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8 },
    },
  };

  return (
    <section className="py-32 bg-black">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-14 grid gap-5 text-center md:grid-cols-2 md:text-left"
        >
          <motion.h1 variants={itemVariants} className="text-5xl font-semibold text-white">
            {title}
          </motion.h1>
          <motion.p variants={itemVariants} className="text-white/70 text-lg">
            {description}
          </motion.p>
        </motion.div>

        {/* Main Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid gap-7 lg:grid-cols-3"
        >
          {/* Main Image */}
          <motion.img
            variants={itemVariants}
            src={mainImage.src}
            alt={mainImage.alt}
            className="size-full max-h-[620px] rounded-xl object-cover lg:col-span-2"
          />

          {/* Right Column */}
          <div className="flex flex-col gap-7 md:flex-row lg:flex-col">
            {/* Breakout Box */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col justify-between gap-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 p-7 md:w-1/2 lg:w-auto hover:bg-white/15 transition-all duration-300"
            >
              <img
                src={breakout.src}
                alt={breakout.alt}
                className="mr-auto h-12"
              />
              <div>
                <p className="mb-2 text-lg font-semibold text-white">{breakout.title}</p>
                <p className="text-white/70">{breakout.description}</p>
              </div>
              <Button
                variant="outline"
                className="mr-auto bg-white text-black hover:bg-white/90 border-white"
                asChild
              >
                <a href={breakout.buttonUrl}>
                  {breakout.buttonText}
                </a>
              </Button>
            </motion.div>

            {/* Secondary Image */}
            <motion.img
              variants={itemVariants}
              src={secondaryImage.src}
              alt={secondaryImage.alt}
              className="grow basis-0 rounded-xl object-cover md:w-1/2 lg:min-h-0 lg:w-auto"
            />
          </div>
        </motion.div>

        {/* Companies Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="py-32"
        >
          <motion.p variants={itemVariants} className="text-center text-white/70">
            {companiesTitle}
          </motion.p>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-8 flex flex-wrap justify-center gap-8"
          >
            {companies.map((company, idx) => (
              <motion.div
                key={company.src + idx}
                variants={itemVariants}
                className="flex items-center gap-3 opacity-70 hover:opacity-100 transition-opacity"
              >
                <img
                  src={company.src}
                  alt={company.alt}
                  className="h-6 w-auto md:h-8"
                />
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Achievements Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/20 p-10 md:p-16"
        >
          <div className="flex flex-col gap-4 text-center md:text-left">
            <motion.h2 variants={itemVariants} className="text-4xl font-semibold text-white">
              {achievementsTitle}
            </motion.h2>
            <motion.p variants={itemVariants} className="max-w-screen-sm text-white/70">
              {achievementsDescription}
            </motion.p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-10 flex flex-wrap justify-between gap-10 text-center"
          >
            {achievements.map((item, idx) => (
              <motion.div key={item.label + idx} variants={itemVariants} className="flex flex-col gap-4">
                <p className="text-white/70">{item.label}</p>
                <span className="text-4xl font-semibold md:text-5xl text-white">
                  {item.value}
                </span>
              </motion.div>
            ))}
          </motion.div>

          {/* Grid Background */}
          <div className="pointer-events-none absolute -top-1 right-1 z-10 hidden h-full w-full bg-[linear-gradient(to_right,hsl(0_0%_100%_/_0.1)_1px,transparent_1px),linear-gradient(to_bottom,hsl(0_0%_100%_/_0.1)_1px,transparent_1px)] bg-[size:80px_80px] opacity-20 [mask-image:linear-gradient(to_bottom_right,#000,transparent,transparent)] md:block"></div>
        </motion.div>
      </div>
    </section>
  );
};
