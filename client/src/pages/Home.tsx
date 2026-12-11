import { Header3 } from "@/components/ui/header-3-exact";
import { BentoGridProfessional, type BentoItem } from "@/components/ui/bento-grid-professional";
import { TestimonialsColumn, type Testimonial } from "@/components/ui/testimonials-column";
import { BackgroundPaths } from "@/components/ui/background-paths";
import { About3 } from "@/components/ui/about-3";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  FileText,
  MessageSquare,
  Handshake,
  Zap,
} from "lucide-react";

export default function Home() {
  const [, navigate] = useLocation();

  const handleStartChat = () => {
    navigate("/chat");
  };

  // Features for Bento Grid - PropScale specific
  const features: BentoItem[] = [
    {
      title: "Criação de Conteúdo",
      description: "Gere conteúdo viral e irresistível para atrair o público certo que realmente compra seus imóveis.",
      icon: <FileText className="w-4 h-4 text-white" />,
      status: "Ativo",
      tags: ["IA", "Redes Sociais"],
      cta: "Explorar →",
      colSpan: 1,
    },
    {
      title: "Análise de Conversa",
      description: "Analise suas conversas no WhatsApp e receba insights práticos para melhorar suas vendas.",
      icon: <MessageSquare className="w-4 h-4 text-white" />,
      status: "Ativo",
      tags: ["WhatsApp", "Análise"],
      cta: "Explorar →",
      colSpan: 1,
    },
    {
      title: "Killer Offer",
      description: "Crie ofertas comerciais profissionais e persuasivas que fecham negócios.",
      icon: <Handshake className="w-4 h-4 text-white" />,
      status: "Ativo",
      tags: ["Vendas", "Propostas"],
      cta: "Explorar →",
      colSpan: 1,
    },
    {
      title: "Processo Comercial",
      description: "Estruture um processo de vendas roteirizado e inteligente que alavanque seus resultados 10x.",
      icon: <Zap className="w-4 h-4 text-white" />,
      status: "Ativo",
      tags: ["Estratégia", "Vendas"],
      cta: "Explorar →",
      colSpan: 1,
    },
  ];

  // Testimonials
  const testimonials: Testimonial[] = [
    {
      text: "PropScale transformou meu processo de vendas. Agora consigo vender 10 vezes mais casas com conteúdo que realmente converte.",
      image: "https://randomuser.me/api/portraits/men/1.jpg",
      name: "Carlos Silva",
      role: "Corretor de Imóveis",
    },
    {
      text: "Melhor IA que já testei na vida. Me ajudou demais a criar conteúdo que realmente atrai clientes qualificados.",
      image: "https://randomuser.me/api/portraits/women/2.jpg",
      name: "Marina Costa",
      role: "Corretora",
    },
    {
      text: "Essa ferramenta revolucionou meu negócio. Agora tenho propostas profissionais em segundos.",
      image: "https://randomuser.me/api/portraits/men/3.jpg",
      name: "Roberto Oliveira",
      role: "Construtor",
    },
    {
      text: "Finalmente uma solução que entende o mercado imobiliário brasileiro. Recomendo para todo corretor!",
      image: "https://randomuser.me/api/portraits/women/4.jpg",
      name: "Fernanda Santos",
      role: "Diretora de Imobiliária",
    },
    {
      text: "O retorno sobre investimento foi imediato. Mais clientes, mais vendas, menos tempo gasto em tarefas repetitivas.",
      image: "https://randomuser.me/api/portraits/men/5.jpg",
      name: "Paulo Mendes",
      role: "Corretor Premium",
    },
    {
      text: "Não consigo imaginar meu negócio sem PropScale agora. É como ter um especialista em marketing 24/7.",
      image: "https://randomuser.me/api/portraits/women/6.jpg",
      name: "Juliana Pereira",
      role: "Gerente de Vendas",
    },
  ];

  const firstColumn = testimonials.slice(0, 2);
  const secondColumn = testimonials.slice(2, 4);
  const thirdColumn = testimonials.slice(4, 6);

  // Animation variants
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
      transition: {
        duration: 0.8,

      },
    },
  };

  const floatingVariants = {
    animate: {
      y: [0, -20, 0],
      transition: {
        duration: 4,
        repeat: Infinity,

      },
    },
  };

  const pulseVariants = {
    animate: {
      scale: [1, 1.05, 1],
      opacity: [0.8, 1, 0.8],
      transition: {
        duration: 3,
        repeat: Infinity,

      },
    },
  };

  return (
    <div className="min-h-screen bg-white text-foreground overflow-hidden">
      {/* Header */}
      <Header3 />

      {/* Hero Section with BackgroundPaths */}
      <BackgroundPaths
        title="Vire referência entre os corretores"
        subtitle="Chega de ficar produzindo conteúdo e fazendo anúncio sem resultado. Seu Reels, Stories e carrossel serão analisados por um especialista que gera interesse de verdade."
        buttonText="Iniciar Agora"
        onButtonClick={handleStartChat}
      />


      {/* Testimonials Section with Animations */}
      <section className="py-20 px-4 bg-white relative overflow-hidden">
        {/* Animated background shapes */}
        <motion.div
          className="absolute top-1/2 left-0 w-96 h-96 bg-black/3 rounded-full blur-3xl"
          animate={{
            y: [0, 100, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,

          }}
        />
        <motion.div
          className="absolute bottom-0 right-0 w-96 h-96 bg-black/3 rounded-full blur-3xl"
          animate={{
            y: [0, -100, 0],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,

            delay: 2,
          }}
        />

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <motion.h2
              className="text-4xl font-bold text-black mb-4"
              variants={itemVariants}
            >
              O que os corretores dizem de nós
            </motion.h2>
            <motion.p
              className="text-lg text-gray-600"
              variants={itemVariants}
            >
              Veja como PropScale transformou a vida de corretores e construtores
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="flex justify-center gap-6 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)] max-h-[740px] overflow-hidden"
          >
            <TestimonialsColumn testimonials={firstColumn} duration={15} />
            <TestimonialsColumn
              testimonials={secondColumn}
              className="hidden md:block"
              duration={19}
            />
            <TestimonialsColumn
              testimonials={thirdColumn}
              className="hidden lg:block"
              duration={17}
            />
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <About3 />

      {/* CTA Section with Animations */}
      <section className="relative py-20 px-4 bg-black text-white overflow-hidden">
        {/* Animated background elements */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,

          }}
        />

        <motion.div
          className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,

          }}
        />

        <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <motion.h2
              className="text-4xl font-bold mb-4"
              variants={itemVariants}
            >
              Veja do que eu sou capaz
            </motion.h2>
            <motion.p
              className="text-lg text-gray-300 max-w-2xl mx-auto"
              variants={itemVariants}
            >
              Comece gratuitamente e veja como a IA pode revolucionar seu processo de vendas imobiliárias.
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
          >
            <motion.button
              onClick={handleStartChat}
              className="px-8 py-3 bg-white text-black rounded-full font-semibold transition-all duration-300 shadow-lg"
              whileHover={{
                scale: 1.05,
                backgroundColor: "#f0f0f0",
                boxShadow: "0 20px 40px rgba(255,255,255,0.2)",
              }}
              whileTap={{ scale: 0.95 }}
            >
              Teste Gratuito
            </motion.button>
            <motion.button
              onClick={handleStartChat}
              className="px-8 py-3 border-2 border-white text-white rounded-full font-semibold transition-all duration-300"
              whileHover={{
                scale: 1.05,
                backgroundColor: "rgba(255,255,255,0.1)",
              }}
              whileTap={{ scale: 0.95 }}
            >
              Agendar Demo
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Footer with Animations */}
      <footer className="bg-gray-900 text-white py-12 px-4 relative overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"
          animate={{
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,

          }}
        />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h3 className="font-bold text-lg mb-4">PropScale</h3>
              <p className="text-gray-400">
                IA para corretores que vendem mais.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <h4 className="font-semibold text-white mb-4">Produto</h4>
              <ul className="space-y-2 text-gray-400">
                <li><motion.a href="#" className="hover:text-white transition-colors" whileHover={{ x: 5 }}>Funcionalidades</motion.a></li>
                <li><motion.a href="#" className="hover:text-white transition-colors" whileHover={{ x: 5 }}>Preços</motion.a></li>
                <li><motion.a href="#" className="hover:text-white transition-colors" whileHover={{ x: 5 }}>Documentação</motion.a></li>
              </ul>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <h4 className="font-semibold text-white mb-4">Empresa</h4>
              <ul className="space-y-2 text-gray-400">
                <li><motion.a href="#" className="hover:text-white transition-colors" whileHover={{ x: 5 }}>Sobre</motion.a></li>
                <li><motion.a href="#" className="hover:text-white transition-colors" whileHover={{ x: 5 }}>Blog</motion.a></li>
                <li><motion.a href="#" className="hover:text-white transition-colors" whileHover={{ x: 5 }}>Contato</motion.a></li>
              </ul>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><motion.a href="#" className="hover:text-white transition-colors" whileHover={{ x: 5 }}>Privacidade</motion.a></li>
                <li><motion.a href="#" className="hover:text-white transition-colors" whileHover={{ x: 5 }}>Termos</motion.a></li>
              </ul>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between"
          >
            <p className="text-gray-400">
              © 2026 PropScale. Todos os direitos reservados.
            </p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <motion.a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                Twitter
              </motion.a>
              <motion.a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                LinkedIn
              </motion.a>
              <motion.a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                Instagram
              </motion.a>
            </div>
          </motion.div>
        </div>
      </footer>
    </div>
  );
}
