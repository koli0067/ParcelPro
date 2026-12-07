
"use client";

import {
  ArrowRight,
  Package,
  Zap,
  Wallet,
  MapPin,
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const services = [
  {
    icon: Package,
    title: "Standard Delivery",
    description:
      "Affordable and reliable parcel delivery for your everyday shipping needs across Bangladesh.",
    tag: "Everyday Shipping",
    color: "bg-blue-50 text-blue-700",
  },
  {
    icon: Zap,
    title: "Express Delivery",
    description:
      "Need it delivered faster? Choose express delivery for your urgent parcels.",
    tag: "Fast Delivery",
    color: "bg-amber-50 text-amber-700",
  },
  {
    icon: Wallet,
    title: "Cash on Delivery",
    description:
      "Let your customers pay upon receiving their parcels with our convenient COD service.",
    tag: "Easy Payment",
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    icon: MapPin,
    title: "Parcel Tracking",
    description:
      "Stay informed with parcel status updates and track your delivery journey easily.",
    tag: "Live Updates",
    color: "bg-violet-50 text-violet-700",
  },
];

const Services = () => {
  const shouldReduceMotion = useReducedMotion();

  const headingVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 25,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.7,
        ease: "easeOut" as const,
      },
    },
  };

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.15,
      },
    },
  };

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 35,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.6,
        ease: "easeOut" as const,
      },
    },
  };

  return (
    <section
      id="services"
      className="relative isolate scroll-mt-24 overflow-hidden bg-slate-50 py-20 lg:py-24"
    >
      {/* Animated Background Effects */}
      <motion.div
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: [0, 25, 0],
                y: [0, 20, 0],
              }
        }
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-teal-100/60 blur-3xl"
      />

      <motion.div
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: [0, -20, 0],
                y: [0, -25, 0],
              }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-100/40 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">

        {/* Section Heading */}
        <motion.div
          variants={headingVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <Badge
            variant="outline"
            className="mb-4 border-teal-200 bg-teal-50 px-4 py-1.5 text-teal-800"
          >
            Our Services
          </Badge>

          <h2 className="text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
            Delivery Solutions for
            <span className="text-teal-700"> Every Need</span>
          </h2>

          <p className="mt-5 text-base leading-8 text-slate-600">
            From everyday parcels to urgent deliveries, ParcelPro
            provides reliable courier solutions to make shipping
            simple and convenient.
          </p>
        </motion.div>

        {/* Service Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <motion.div
                key={service.title}
                variants={cardVariants}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: -8,
                        transition: {
                          duration: 0.25,
                          ease: "easeOut",
                        },
                      }
                }
                className="h-full"
              >
                <Card className="group h-full rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-teal-200 hover:bg-white hover:shadow-xl hover:shadow-slate-200/60">
                  <CardContent className="flex h-full flex-col p-7">

                    {/* Icon */}
                    <motion.div
                      whileHover={
                        shouldReduceMotion
                          ? undefined
                          : {
                              rotate: 8,
                              scale: 1.08,
                            }
                      }
                      transition={{ duration: 0.25 }}
                      className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${service.color}`}
                    >
                      <Icon className="h-7 w-7" />
                    </motion.div>

                    {/* Tag */}
                    <Badge
                      variant="secondary"
                      className="mb-4 w-fit bg-slate-100 text-slate-600"
                    >
                      {service.tag}
                    </Badge>

                    {/* Content */}
                    <h3 className="text-xl font-bold text-[#172B4D]">
                      {service.title}
                    </h3>

                    <p className="mt-3 min-h-24 flex-1 text-sm leading-7 text-slate-500">
                      {service.description}
                    </p>

                    {/* Action */}
                    <Button
                      type="button"
                      variant="ghost"
                      className="group/button mt-5 h-auto w-fit p-0 font-semibold text-teal-700 hover:bg-transparent hover:text-teal-900"
                    >
                      Learn More

                      <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover/button:translate-x-1" />
                    </Button>

                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </section>
  );
};

export default Services;
