"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

type WelcomePageProps = {
  nextStep: (step: number) => void;
};

const WelcomePage = ({ nextStep }: WelcomePageProps) => {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="mb-4 font-semibold tracking-[0.25em] text-gray-600">
          GrosDoor | Grocery door to door
        </p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-4xl font-bold leading-tight text-[#1F2937] sm:text-6xl"
        >
          Fresh Groceries,
          <span className="block text-orange-600">Delivered to Your Door.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mx-auto mt-6 max-w-lg text-base leading-7 text-gray-600 sm:text-lg"
        >
          Get fresh fruits, vegetables, and everyday essentials delivered
          straight to your doorstep. Shopping for groceries has never been
          easier.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mt-8"
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <motion.button
              onClick={() => nextStep(2)}
              className="group inline-flex items-center gap-3 rounded-full bg-orange-600 px-8 py-3.5 font-semibold text-white shadow-lg shadow-green-900/20 transition-colors hover:bg-orange-700 cursor-pointer"
            >
              Get Started
              <ArrowRight
                size={20}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </motion.button>
          </motion.div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="mt-6 text-sm text-gray-500"
        >
          Freshness delivered, happiness guaranteed.
        </motion.p>
      </motion.div>
    </main>
  );
};

export default WelcomePage;
