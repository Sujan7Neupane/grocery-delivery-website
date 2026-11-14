"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./ui/Button";
import { getSocket } from "../../../lib/socket";
import { useSelector } from "react-redux";
import { RootState } from "../../../redux/store";

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1732155512296-58a6d9d96bcd?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=2000",
    title: "Fresh Groceries, Delivered to You",
    description:
      "Get fresh fruits and vegetables delivered straight to your doorstep.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1719427129712-6dd7b5f101f8?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=2000",
    title: "Everything Fresh, Everything You Need",
    description:
      "Shop your everyday essentials and enjoy freshness in every bite.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1784039490576-fc35b7626fba?auto=format&fit=crop&fm=jpg&ixlib=rb-4.1.0&q=80&w=2000",
    title: "Eat Fresh, Live Healthy",
    description: "Discover quality produce and make healthy choices every day.",
  },
];

const HeroSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const { userData } = useSelector((state: RootState) => state.user);

  console.log(userData);

  useEffect(() => {
    let socket = getSocket();
    // console.log(socket);
    socket.emit("identity", userData?._id);
  }, [userData?._id]);

  const slide = slides[currentSlide];
  const lastIndex = slides.length - 1;

  const nextSlide = () => {
    setCurrentSlide(currentSlide === lastIndex ? 0 : currentSlide + 1);
  };

  const prevSlide = () => {
    setCurrentSlide(currentSlide === 0 ? lastIndex : currentSlide - 1);
  };

  // next slide every 10 seconds
  useEffect(() => {
    const timer = setInterval(nextSlide, 10000);
    return () => clearInterval(timer);
  }, [currentSlide]);

  return (
    <section className="mx-auto mt-6 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="relative h-100 overflow-hidden rounded-2xl sm:h-112 lg:h-125">
        <Image
          src={slide.image}
          alt={slide.title}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 1200px"
          className="object-cover"
        />

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white lg:items-start lg:px-20 lg:text-left">
          <h1 className="max-w-2xl text-3xl font-bold sm:text-4xl lg:text-6xl">
            {slide.title}
          </h1>

          <p className="mt-4 max-w-lg text-sm sm:text-base lg:text-lg">
            {slide.description}
          </p>

          <Link
            href="/products"
            className="mt-7 rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold hover:bg-orange-600"
          >
            Shop Now
          </Link>
        </div>

        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/80 hover:bg-white sm:left-5"
        >
          <ChevronLeft size={22} />
        </button>

        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/80 hover:bg-white sm:right-5"
        >
          <ChevronRight size={22} />
        </button>

        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {slides.map((item, index) => (
            <Button
              key={item.title}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2.5 cursor-pointer rounded-full ${
                index === currentSlide
                  ? "w-8 bg-orange-500"
                  : "w-2.5 bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
